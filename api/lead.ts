// Vercel serverless function: /api/lead
//
// Takes the contact form submission from the CW website and creates a
// tagged contact in GoHighLevel. From there, the Retail pipeline picks
// them up and the Moraware↔GHL bridge sees them on the next cycle.
//
// Env vars (set in Vercel project settings):
//   GHL_TOKEN          — CW's Private Integration Token (starts with "pit-")
//   GHL_LOCATION_ID    — CW's GHL sub-account ID

import { heardOptions, listedRoles } from "../src/data/careers.ts";

export const config = { runtime: "edge" };

const GHL_BASE = "https://services.leadconnectorhq.com";
const GHL_VERSION = "2021-07-28";

// Trade leads (builders + designers) get an opportunity created directly in the
// Builder/Developer (B2B) pipeline at the "Application Submitted" stage, so they
// land in the pipeline the moment they submit — no CRM workflow dependency.
const B2B_PIPELINE_ID = "qAut5nAhTBoUgssaG9Oa";
const B2B_APPLICATION_STAGE_ID = "2ab67d94-219f-40e6-92f6-d5d928b56f21";

// Retail (homeowner) leads open an opportunity in "Retail (First-Time Client)"
// at "New Lead", so every website lead is visible in a pipeline and the CRM's
// "Opportunity Created" trigger can alert the right person.
const RETAIL_PIPELINE_ID = "dhBPYDa4RYyZy5gBeUm5";
const RETAIL_NEW_LEAD_STAGE_ID = "18f8206a-7d74-4df3-9b07-adebb7c2cf3b";

// Team water / sponsorship requests from /teams are not countertop buyers yet;
// they land in the Marketing Pipeline at "New Lead".
const MARKETING_PIPELINE_ID = "Mb6dugd4FXfxAYznw53u";
const MARKETING_NEW_LEAD_STAGE_ID = "7691dba2-aa85-4219-b5f3-f5f3672d22dd";

const RECRUITING_PIPELINE_ID = "le0ocdiAqmnoeo8oj8o1";
const RECRUITING_INQUIRY_STAGE_ID = "7ce900a9-b15a-4717-81b0-518515837a71";

// Which website form sent the lead. The label goes into the opportunity name,
// so the CRM's lead alert email can use {{opportunity.name}} as its subject and
// keep the original form visible to whoever reads it.
const FORM_LABELS: Record<string, string> = {
  homepage: "Homepage estimate form",
  builders: "Builders page form",
  designers: "Designers page form",
  city: "City page estimate form",
  "teams-consult": "Teams page design consult",
  "teams-water": "Teams page water request",
  referral: "Referral card form",
  careers: "Careers application",
};

// Meta Conversions API (server-side Pixel). The pixel ID defaults to the CW
// pixel; the access token is read from env and the whole thing no-ops without
// it, so this ships dormant until META_CAPI_TOKEN is set in Vercel.
const META_PIXEL_ID = process.env.META_PIXEL_ID || "792842851522941";
const META_API_VERSION = "v21.0";

type LeadPayload = {
  first_name?: string;
  last_name?: string;
  shop?: string;
  heard?: string;
  employee_name?: string;
  adult?: string;
  built_answer?: string;
  sales_answer?: string;
  name?: string;
  email?: string;
  phone?: string;
  clientType?: string;
  preferredLocation?: string;
  scope?: string;
  details?: string;
  // City landing page the lead came from (set by CityPageLayout forms).
  source_city?: string;
  // Which website form sent it: homepage | builders | designers | city |
  // teams-consult | teams-water. Older clients omit it; landing_path decides.
  form_name?: string;
  // /teams water request extras.
  organization?: string;
  team_type?: string;
  players?: string;
  role?: string;
  season?: string;
  // /refer (Christmas card referral program). The contact is the new customer.
  new_city?: string;
  new_address?: string;
  new_zip?: string;
  // Set by the handler from new_zip, never by the browser.
  route_basis?: string;
  submitted_by?: string;
  referrer_name?: string;
  referrer_phone?: string;
  referrer_email?: string;
  referral_code?: string;
  gift_card?: string;
  // SMS opt-in checkbox ("on" when ticked; absent when not).
  sms_consent?: string;
  // Marketing attribution — forwarded from the website's attribution capture.
  // These feed GHL's native Google Ads integration for offline conversions.
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  ttclid?: string;
  msclkid?: string;
  li_fat_id?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_path?: string;
  // Meta test_event_code — when present, routes the CAPI event to the Test
  // Events tab tagged as a test (not counted as a real conversion). Used only
  // by the lead-pipeline smoke test; real leads never send this.
  test_event_code?: string;
};

const ATTRIBUTION_KEYS = [
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "ttclid",
  "msclkid",
  "li_fat_id",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "landing_path",
] as const;

function bad(status: number, error: string) {
  return new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function ok(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

// Split a "First Last" string safely.
function split_name(full: string | undefined) {
  const s = (full ?? "").trim();
  if (!s)
    return {
      firstName: "Website Lead",
      lastName: undefined as string | undefined,
    };
  const parts = s.split(/\s+/);
  return {
    firstName: parts[0]!,
    lastName: parts.length > 1 ? parts.slice(1).join(" ") : undefined,
  };
}

// Work out which form sent the lead: the explicit form_name first, then the
// page path for older cached clients.
// Referral routing (/refer): the new customer's ZIP decides the showroom, not a
// customer pick. County ZIP lists are from GeoNames county pages (Dec 10 2026).
// The counties are the ones the site's own city pages assign to each showroom:
// Rogers serves Benton and Washington County (Rogers, Bentonville, Springdale,
// Fayetteville and towns around them); Bryant serves Pulaski, Saline, Faulkner
// and Garland County (Little Rock, Bryant, Conway, Hot Springs).
const ROGERS_ZIPS = new Set(
  [
  // Benton County
  "72711 72712 72713 72714 72715 72716 72718 72719 72722 72732 72733 72734 72736 72739 72745 72747 72751 72756 72757 72758 72761 72768",
  // Washington County
  "72701 72702 72703 72704 72717 72727 72728 72729 72730 72735 72737 72741 72744 72749 72753 72762 72764 72765 72766 72769 72770 72774 72959",
  ].join(" ").split(" "),
);
const BRYANT_ZIPS = new Set(
  [
  // Pulaski County
  "72002 72053 72065 72076 72078 72099 72103 72113 72114 72115 72116 72117 72118 72119 72120 72124 72135 72142 72164 72180 72183 72190 72199 72201 72202 72203 72204 72205 72206 72207 72209 72210 72211 72212 72214 72215 72216 72217 72219 72221 72222 72223 72225 72227 72231 72255 72295",
  // Saline County
  "72011 72015 72018 72022 72089 72122 72158 72167",
  // Faulkner County
  "72032 72033 72034 72035 72039 72047 72058 72061 72106 72111 72173 72181",
  // Garland County
  "71901 71902 71903 71909 71910 71913 71914 71949 71956 71964 71968 72087",
  ].join(" ").split(" "),
);
// ZIPs outside those six counties: 726, 727 and 729 (the north and west of the
// state, nearer Rogers) go to Rogers; every other ZIP, including out of state
// or missing, goes to Bryant. Both get a "route-check" tag so a person confirms.
const ROGERS_FALLBACK_PREFIXES = ["726", "727", "729"];

export type ReferralRoute = {
  showroom: "Bryant" | "Rogers";
  basis: "county" | "fallback";
  zip: string;
};

export function route_referral(zipInput: string | undefined): ReferralRoute {
  const zip = (zipInput ?? "").replace(/\D/g, "").slice(0, 5);
  if (ROGERS_ZIPS.has(zip)) return { showroom: "Rogers", basis: "county", zip };
  if (BRYANT_ZIPS.has(zip)) return { showroom: "Bryant", basis: "county", zip };
  const rogers = zip.length === 5 && ROGERS_FALLBACK_PREFIXES.includes(zip.slice(0, 3));
  return { showroom: rogers ? "Rogers" : "Bryant", basis: "fallback", zip };
}

export function form_key(p: LeadPayload): string {
  const explicit = (p.form_name ?? "").trim().toLowerCase();
  if (explicit && FORM_LABELS[explicit]) return explicit;
  const path = (p.landing_path ?? "").toLowerCase();
  if (path === "/careers" || path.startsWith("/careers/") || path.startsWith("/careers?")) return "careers";
  if (path.startsWith("/builders")) return "builders";
  if (path.startsWith("/designers")) return "designers";
  if (path.startsWith("/areas/") || p.source_city) return "city";
  if (path.startsWith("/teams")) return "teams-consult";
  if (path.startsWith("/refer")) return "referral";
  return "homepage";
}

export function form_label(p: LeadPayload): string {
  const key = form_key(p);
  const base = FORM_LABELS[key] ?? "Website form";
  return key === "city" && p.source_city ? `${base} (${p.source_city})` : base;
}

function showroom_label(p: LeadPayload): string | undefined {
  const loc = (p.preferredLocation ?? "").toLowerCase();
  if (loc.includes("roger") || loc.includes("nwa")) return "Rogers";
  if (loc.includes("bryant") || loc.includes("little rock") || loc.includes("central"))
    return "Bryant";
  return undefined;
}

// Derive tags from the form selections so GHL routing + the review workflow
// target the right pipeline / location.
export function tags_for(p: LeadPayload): string[] {
  if (form_key(p) === "careers") {
    const slugify = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const tags = ["applicant", "form:careers", `role:${p.role || "general"}`, `shop:${p.shop}`, `heard:${p.heard}`];
    if (p.utm_source) tags.push(`utm:${slugify(p.utm_source)}`);
    if (p.test_event_code) tags.push("test-delete");
    return tags;
  }
  const out = new Set<string>(["source:website", `form:${form_key(p)}`]);
  const loc = (p.preferredLocation ?? "").toLowerCase();
  if (loc.includes("roger") || loc.includes("nwa")) out.add("rogers-nwa");
  else if (
    loc.includes("bryant") ||
    loc.includes("little rock") ||
    loc.includes("central")
  ) {
    out.add("bryant-central-ar");
  }
  const ct = (p.clientType ?? "").toLowerCase();
  if (form_key(p) === "teams-water") out.add("teams-sponsor");
  else if (ct.includes("builder") || ct.includes("contractor")) out.add("builder");
  else if (ct.includes("designer") || ct.includes("architect"))
    out.add("designer");
  else out.add("retail");

  // Attribution-derived tags — makes it easy to filter GHL contact lists by paid
  // source for Customer Match audience sync + reporting.
  if (p.gclid || p.gbraid || p.wbraid) out.add("source:google-ads");
  if (p.fbclid) out.add("source:meta-ads");
  if (p.ttclid) out.add("source:tiktok-ads");
  if (p.msclkid) out.add("source:bing-ads");
  if (p.utm_source) out.add(`utm:${p.utm_source.toLowerCase()}`);
  if (p.utm_campaign) out.add(`campaign:${p.utm_campaign.toLowerCase()}`);
  // City landing page — lets GHL contact lists filter leads by service area.
  if (p.source_city) out.add(`city:${p.source_city.toLowerCase()}`);
  if (form_key(p) === "referral") {
    out.add("referral-2026");
    if (p.referral_code) out.add(`ref:${p.referral_code.toLowerCase()}`);
    if (p.route_basis === "fallback") out.add("route-check");
  }
  // Smoke tests carry a Meta test_event_code; tag them so they are easy to
  // find and delete, and never mistaken for a real lead.
  if (p.test_event_code) out.add("test-delete");

  return [...out];
}

export function referral_fields(
  p: LeadPayload,
): Array<{ key: string; field_value: string }> {
  const fields: Array<{ key: string; field_value: string }> = [];
  for (const key of [
    "referrer_name",
    "referrer_phone",
    "referrer_email",
    "referral_code",
  ] as const) {
    const value = (p[key] ?? "").trim();
    if (value) fields.push({ key, field_value: value });
  }
  const giftCard = ["Texas Roadhouse", "Darden Restaurants", "Amazon"].find(
    (option) => option.toLowerCase() === (p.gift_card ?? "").trim().toLowerCase(),
  );
  if (giftCard)
    fields.push({ key: "referral_gift_card_pick", field_value: giftCard });
  const showroom = ["Bryant", "Rogers", "Not sure"].find(
    (option) =>
      option.toLowerCase() === (p.preferredLocation ?? "").trim().toLowerCase(),
  );
  fields.push({
    key: "referral_showroom",
    field_value: showroom ?? showroom_label(p) ?? "Not sure",
  });
  return fields;
}

// SHA-256 hex digest — Meta requires email/phone hashed before they leave the
// server. crypto.subtle is available in the Vercel edge runtime.
async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Normalize to digits with a country code (CW is US) for Meta phone hashing.
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 10 ? "1" + digits : digits;
}

function getCookie(
  cookieHeader: string | null,
  name: string,
): string | undefined {
  if (!cookieHeader) return undefined;
  const m = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]!) : undefined;
}

// Best-effort server-side Meta Conversions API "Lead". Firing this from the
// server means every lead is captured regardless of browser tag timing or ad
// blockers (the old client-only Pixel "rarely fired" the Lead event). The
// client Pixel sends the SAME event_id so Meta dedupes the pair. No-op without
// META_CAPI_TOKEN, and never throws — the lead submission must not depend on it.
async function fireMetaLead(
  req: Request,
  body: LeadPayload,
  eventId: string,
): Promise<void> {
  const capiToken = process.env.META_CAPI_TOKEN;
  if (!capiToken) return; // dormant until the token is added in Vercel
  try {
    const cookieHeader = req.headers.get("cookie");
    const nowMs = Date.now();
    const user_data: Record<string, unknown> = {};
    if (body.email)
      user_data.em = [await sha256Hex(body.email.trim().toLowerCase())];
    if (body.phone)
      user_data.ph = [await sha256Hex(normalizePhone(body.phone))];
    const fbp = getCookie(cookieHeader, "_fbp");
    if (fbp) user_data.fbp = fbp;
    const fbc =
      getCookie(cookieHeader, "_fbc") ||
      (body.fbclid ? `fb.1.${nowMs}.${body.fbclid}` : undefined);
    if (fbc) user_data.fbc = fbc;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) user_data.client_ip_address = ip;
    const ua = req.headers.get("user-agent");
    if (ua) user_data.client_user_agent = ua;
    const sourceUrl =
      req.headers.get("referer") ||
      `https://countertopworldar.com${body.landing_path || "/"}`;

    await fetch(
      `https://graph.facebook.com/${META_API_VERSION}/${META_PIXEL_ID}/events?access_token=${capiToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [
            {
              event_name: "Lead",
              event_time: Math.floor(nowMs / 1000),
              event_id: eventId,
              action_source: "website",
              event_source_url: sourceUrl,
              user_data,
            },
          ],
          // Only set when the smoke test passes it — tags the event as a test
          // in Meta's Test Events tool so it isn't counted as a real conversion.
          ...(body.test_event_code
            ? { test_event_code: body.test_event_code }
            : {}),
        }),
      },
    );
  } catch {
    /* swallow — CAPI is best-effort, never blocks the lead */
  }
}

function ghl_headers(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
    Version: GHL_VERSION,
  };
}

// When the CRM refuses a create because the person already exists, find that
// contact so the new inquiry still gets its tags, note and opportunity. The
// duplicate error usually carries meta.contactId; the documented duplicate
// search is the fallback.
async function existing_contact_id(
  errorText: string,
  token: string,
  locationId: string,
  body: LeadPayload,
): Promise<string | undefined> {
  try {
    const parsed = JSON.parse(errorText);
    const id = parsed?.meta?.contactId ?? parsed?.meta?.contact_id;
    if (typeof id === "string" && id) return id;
  } catch {
    /* not JSON — fall through to the search */
  }
  const params = new URLSearchParams({ locationId });
  if (body.email) params.set("email", body.email);
  else if (body.phone) params.set("number", body.phone);
  else return undefined;
  try {
    const r = await fetch(`${GHL_BASE}/contacts/search/duplicate?${params}`, {
      headers: ghl_headers(token),
    });
    if (!r.ok) return undefined;
    const d = await r.json();
    const id = d?.contact?.id ?? d?.id;
    return typeof id === "string" && id ? id : undefined;
  } catch {
    return undefined;
  }
}

async function careers_application(body: LeadPayload, token: string, locationId: string): Promise<Response> {
  const role = listedRoles.find(item => item.slug === body.role);
  const shop = ["Bryant", "Rogers", "Either"].find(value => value.toLowerCase() === body.shop);
  const heard = heardOptions.find(item => item.value === body.heard);
  const firstName = body.first_name?.trim();
  const lastName = body.last_name?.trim();
  if (!firstName || !lastName || !body.email?.trim() || !body.phone?.trim() ||
      (!role && body.role !== "general") || !shop || !heard ||
      !["Yes", "No"].includes(body.adult ?? "") || (body.built_answer?.length ?? 0) > 500) {
    return bad(400, "invalid application");
  }
  const roleTitle = role?.title ?? "General application";
  const tags = tags_for(body);
  const notes = [
    "Website form: Careers application",
    `Role: ${roleTitle} (${body.role})`,
    `Shop: ${shop}`,
    `How did you hear about us: ${heard.label}`,
    ...(body.heard === "employee" ? [`Employee's name: ${body.employee_name || "(not given)"}`] : []),
    `Are you 18 or older: ${body.adult}`,
    `Built, fixed or learned: ${body.built_answer || "(not given)"}`,
    ...(role?.salesRole ? [`New app or system: ${body.sales_answer || "(not given)"}`] : []),
    `SMS opt-in checkbox: ${body.sms_consent === "on" ? "checked" : "not checked"}`,
    ...["landing_path", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].flatMap(key => {
      const value = body[key as keyof LeadPayload];
      return value ? [`${key}: ${value}`] : [];
    }),
  ];
  const contact = { firstName, lastName, email: body.email.trim(), phone: body.phone.trim(), tags };
  const headers = ghl_headers(token);
  let contactId: string | undefined;
  let duplicate = false;
  try {
    const response = await fetch(`${GHL_BASE}/contacts/`, {
      method: "POST", headers,
      body: JSON.stringify({ ...contact, locationId, source: "countertopworldar.com/careers" }),
    });
    const text = await response.text();
    if (response.ok) {
      contactId = JSON.parse(text)?.contact?.id;
    } else if (response.status === 400 && text.toLowerCase().includes("duplicate")) {
      duplicate = true;
      contactId = await existing_contact_id(text, token, locationId, body);
      if (!contactId) return bad(502, "application contact not found");
      const existing = await fetch(`${GHL_BASE}/contacts/${contactId}`, { headers });
      if (!existing.ok) return bad(502, "application contact unavailable");
      const data = await existing.json();
      const existingTags: unknown = data?.contact?.tags;
      // A returning sales contact would trigger sales workflows on a recruiting opportunity.
      // Preserve that record and fail closed instead of removing its sales history.
      if (!Array.isArray(existingTags) || existingTags.some(tag =>
        typeof tag !== "string" || !/^(applicant|form:careers|role:[a-z0-9-]+|shop:(bryant|rogers|either)|heard:[a-z0-9-]+|utm:[a-z0-9-]*|test-delete)$/.test(tag))) {
        return bad(409, "application needs shop assistance");
      }
      const updated = await fetch(`${GHL_BASE}/contacts/${contactId}`, {
        method: "PUT", headers, body: JSON.stringify(contact),
      });
      if (!updated.ok) return bad(502, "application contact update failed");
    } else return bad(502, "application contact failed");
    if (!contactId) return bad(502, "application contact not confirmed");

    const note = await fetch(`${GHL_BASE}/contacts/${contactId}/notes`, {
      method: "POST", headers, body: JSON.stringify({ body: notes.join("\n") }),
    });
    if (!note.ok) return bad(502, "application details not saved");
    const opportunity = await fetch(`${GHL_BASE}/opportunities/`, {
      method: "POST", headers,
      body: JSON.stringify({
        pipelineId: RECRUITING_PIPELINE_ID, pipelineStageId: RECRUITING_INQUIRY_STAGE_ID,
        locationId, contactId, name: `Careers application: ${roleTitle} (${shop}) ${firstName} ${lastName}`,
        status: "open", source: "countertopworldar.com/careers",
      }),
    });
    if (!opportunity.ok) return bad(502, "application opportunity not saved");
    return ok({ ok: true, duplicate, opportunity: true });
  } catch {
    return bad(502, "application could not be saved");
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return bad(405, "method not allowed");

  const token = process.env.GHL_TOKEN;
  const locationId = process.env.GHL_LOCATION_ID;
  if (!token || !locationId) {
    console.error("[lead] server missing GHL_TOKEN or GHL_LOCATION_ID");
    return bad(500, "server missing GHL_TOKEN or GHL_LOCATION_ID");
  }

  let body: LeadPayload;
  try {
    // Accept JSON or FormData transparently — the form posts as FormData today
    // but we may switch to JSON from other surfaces later.
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) {
      body = (await req.json()) as LeadPayload;
    } else {
      const fd = await req.formData();
      body = Object.fromEntries(fd.entries()) as LeadPayload;
    }
  } catch {
    return bad(400, "invalid request body");
  }

  if (form_key(body) === "careers") return careers_application(body, token, locationId);

  // Referrals route by the new customer's ZIP. This overrides anything the
  // browser sent as preferredLocation, so the routing rule lives in one place.
  let route: ReferralRoute | undefined;
  if (form_key(body) === "referral") {
    route = route_referral(body.new_zip);
    body.preferredLocation = route.showroom;
    body.route_basis = route.basis;
  }

  const { firstName, lastName } = split_name(body.name);
  // Shared id for client Pixel <-> server CAPI dedupe; returned to the client.
  const eventId = crypto.randomUUID();
  const tags = tags_for(body);
  const formKey = form_key(body);
  const formLabel = form_label(body);
  const showroom = showroom_label(body);

  // Accumulate non-structured answers into the contact's notes field so they
  // surface alongside the contact in the CRM.
  const noteLines: string[] = [`Website form: ${formLabel}`];
  if (body.clientType) noteLines.push(`Client type: ${body.clientType}`);
  if (body.preferredLocation)
    noteLines.push(`Preferred showroom: ${body.preferredLocation}`);
  if (body.source_city) noteLines.push(`Source city: ${body.source_city}`);
  if (body.organization) noteLines.push(`Team / organization: ${body.organization}`);
  if (body.team_type) noteLines.push(`Team type: ${body.team_type}`);
  if (body.players) noteLines.push(`Approx. players: ${body.players}`);
  if (body.role) noteLines.push(`Role: ${body.role}`);
  if (body.season) noteLines.push(`Season / event date: ${body.season}`);
  if (formKey === "referral") {
    noteLines.push(`Referred by: ${body.referrer_name || "(not given)"}`);
    if (body.referrer_phone) noteLines.push(`Referrer phone: ${body.referrer_phone}`);
    if (body.referrer_email) noteLines.push(`Referrer email: ${body.referrer_email}`);
    if (body.referral_code) noteLines.push(`Referral code: ${body.referral_code}`);
    if (body.gift_card) noteLines.push(`Referrer gift card pick: ${body.gift_card}`);
    if (body.submitted_by) noteLines.push(`Form filled out by: ${body.submitted_by}`);
    if (body.new_address) noteLines.push(`Street address: ${body.new_address}`);
    if (body.new_city) noteLines.push(`City: ${body.new_city}`);
    if (body.new_zip) noteLines.push(`ZIP: ${body.new_zip}`);
    if (route)
      noteLines.push(
        route.basis === "county"
          ? `Routed to: ${route.showroom} (ZIP ${route.zip} is in its service area)`
          : `Routed to: ${route.showroom} (ZIP ${route.zip || "missing"} is outside the mapped counties; please confirm the showroom)`,
      );
  }
  if (body.scope) noteLines.push(`Project scope: ${body.scope}`);
  if (body.details) noteLines.push(`Details: ${body.details}`);
  noteLines.push(
    `SMS opt-in checkbox: ${body.sms_consent ? "checked" : "not checked"}`,
  );

  // Attribution section in notes — always human-readable, never lost even if
  // a custom field mapping drifts.
  const attrLines: string[] = [];
  for (const key of ATTRIBUTION_KEYS) {
    const val = body[key];
    if (val) attrLines.push(`  ${key}: ${val}`);
  }
  if (attrLines.length) {
    noteLines.push("");
    noteLines.push("— Marketing attribution —");
    noteLines.push(...attrLines);
  }

  // customFields payload uses the CRM's field-key format. If fields with these
  // keys exist in the CW location (gclid, utm_source, etc.), they auto-map; if
  // not, this array is silently ignored and the attribution still lives in
  // notes + tags above.
  const customFields: Array<{ key: string; field_value: string }> = [];
  for (const key of ATTRIBUTION_KEYS) {
    const val = body[key];
    if (val) customFields.push({ key, field_value: val });
  }
  if (formKey === "referral") customFields.push(...referral_fields(body));

  const contactPayload: Record<string, unknown> = {
    locationId,
    firstName,
    source: "countertopworldar.com",
    tags,
  };
  if (lastName) contactPayload.lastName = lastName;
  if (body.email) contactPayload.email = body.email;
  if (body.phone) contactPayload.phone = body.phone;
  if (formKey === "referral") {
    if (body.new_address) contactPayload.address1 = body.new_address.trim();
    if (body.new_city) contactPayload.city = body.new_city.trim();
    if (route?.zip) contactPayload.postalCode = route.zip;
  }
  if (customFields.length) contactPayload.customFields = customFields;

  let resp: Response;
  try {
    resp = await fetch(`${GHL_BASE}/contacts/`, {
      method: "POST",
      headers: ghl_headers(token),
      body: JSON.stringify(contactPayload),
    });
  } catch (err) {
    console.error(`[lead] CRM unreachable form=${formKey}`, String(err));
    return bad(502, "crm unreachable");
  }

  const text = await resp.text();
  let contactId: string | undefined;
  let duplicate = false;
  if (resp.ok) {
    try {
      contactId = JSON.parse(text)?.contact?.id;
    } catch {
      /* contact created but body unparseable — skip the follow-up calls */
    }
  } else if (resp.status === 400 && text.toLowerCase().includes("duplicate")) {
    // Returning person. Before this fix the inquiry was dropped silently (no
    // tags, no note, no opportunity). Now it attaches to the existing contact.
    duplicate = true;
    contactId = await existing_contact_id(text, token, locationId, body);
    if (contactId) {
      if (formKey === "referral") {
        try {
          await fetch(`${GHL_BASE}/contacts/${contactId}`, {
            method: "PUT",
            headers: ghl_headers(token),
            body: JSON.stringify({ customFields }),
          });
        } catch {
          /* best-effort */
        }
      }
      try {
        await fetch(`${GHL_BASE}/contacts/${contactId}/tags`, {
          method: "POST",
          headers: ghl_headers(token),
          body: JSON.stringify({ tags }),
        });
      } catch {
        /* best-effort */
      }
    } else {
      console.error(`[lead] duplicate contact not found form=${formKey}`);
    }
  } else {
    // Loud on purpose: from Aug 5 to Dec 4 2026 an invalid CRM key failed here
    // and the page still said "success", so every site lead was lost unseen.
    console.error(
      `[lead] CRM rejected contact status=${resp.status} form=${formKey} body=${text.slice(0, 200)}`,
    );
    return bad(502, "crm error");
  }

  // Note with the answers, form and attribution.
  if (contactId && noteLines.length) {
    try {
      await fetch(`${GHL_BASE}/contacts/${contactId}/notes`, {
        method: "POST",
        headers: ghl_headers(token),
        body: JSON.stringify({ body: noteLines.join("\n") }),
      });
    } catch {
      /* swallow — contact is created; note is bonus */
    }
  }

  // Every website lead opens an opportunity so it shows in a pipeline:
  //   builders / designers -> Builder/Developer (B2B) at "Application Submitted"
  //   team water requests  -> Marketing Pipeline at "New Lead"
  //   everyone else        -> Retail (First-Time Client) at "New Lead"
  //   (referrals too, tagged referral-2026, until a referral pipeline exists)
  // The name carries the form, so the lead alert email subject shows it.
  const ctLower = (body.clientType ?? "").toLowerCase();
  const isTrade =
    ctLower.includes("builder") ||
    ctLower.includes("contractor") ||
    ctLower.includes("designer") ||
    ctLower.includes("architect");
  const [pipelineId, stageId] =
    formKey === "teams-water"
      ? [MARKETING_PIPELINE_ID, MARKETING_NEW_LEAD_STAGE_ID]
      : isTrade
        ? [B2B_PIPELINE_ID, B2B_APPLICATION_STAGE_ID]
        : [RETAIL_PIPELINE_ID, RETAIL_NEW_LEAD_STAGE_ID];
  const who =
    [firstName, lastName].filter(Boolean).join(" ") +
    (body.organization ? ` (${body.organization})` : "");
  const referredBy =
    formKey === "referral" && body.referrer_name
      ? `referred by ${body.referrer_name}`
      : undefined;
  const oppName = [formLabel, who, showroom, referredBy]
    .filter(Boolean)
    .join(" | ");
  let opportunity = false;
  if (contactId) {
    try {
      const o = await fetch(`${GHL_BASE}/opportunities/`, {
        method: "POST",
        headers: ghl_headers(token),
        body: JSON.stringify({
          pipelineId,
          pipelineStageId: stageId,
          locationId,
          contactId,
          name: oppName,
          status: "open",
          source: "countertopworldar.com",
        }),
      });
      opportunity = o.ok;
      if (!o.ok)
        console.error(
          `[lead] opportunity not created status=${o.status} form=${formKey}`,
        );
    } catch {
      /* swallow — contact + tags exist; opportunity is best-effort */
    }
  }

  await fireMetaLead(req, body, eventId);
  return ok({ ok: true, duplicate, opportunity, event_id: eventId });
}
