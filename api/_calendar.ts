// Everything that talks to the scheduling system lives here (the leading
// underscore keeps it from becoming a public endpoint). Moving to another
// scheduler means rewriting this file only.

import { pickThree, withinHours, SHOWROOMS, type ShowroomKey } from "../src/lib/visit";

const BASE = "https://services.leadconnectorhq.com";
const VERSION = "2021-07-28";
const VISIT_MINUTES = 30;
const DAYS_AHEAD = 7;

const CALENDARS: Record<ShowroomKey, { id: string; reps: Record<string, string> }> = {
  Bryant: {
    id: "7ITzPxNAzfzVzHoYDm5G",
    reps: {
      GgimCQvN8hF2AjqInhOP: "Hunter",
      MnSTHuRz21DTQyClOiUm: "Jana",
      ZWsvSUeByMfzofHqsvlK: "Cortney",
      "2x4b5yQIISWRglffYzgC": "Nick",
    },
  },
  Rogers: {
    id: "nr2uPqa8ofKqFcSXjhsN",
    reps: {
      QMmfjAQmoa3e4Mkh40Ax: "Taryn",
      kpN8qhBOxvPUBYh7p5jb: "Renay",
      ePhDLfYYTtx8aafMCTet: "Karen",
    },
  },
};

export type Crm = { token: string; locationId: string };

export function crm_from_env(): Crm | undefined {
  const token = process.env.GHL_TOKEN;
  const locationId = process.env.GHL_LOCATION_ID;
  return token && locationId ? { token, locationId } : undefined;
}

// Preview deployments share the live CRM key, so they never write unless the
// visitor asks for a real test with ?test_event_code=.
export const is_preview = () =>
  process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

const headers = (crm: Crm) => ({
  Authorization: `Bearer ${crm.token}`,
  "Content-Type": "application/json",
  Accept: "application/json",
  Version: VERSION,
});

/* ── Pick link: a signed note that says which contact and showroom ── */

export type Pick = { contactId: string; showroom: ShowroomKey; dry: boolean };

const PICK_DAYS = 14; // outlives the last follow-up email (day 4) by over a week
const b64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function signing_key(crm: Crm) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`visit-pick:${crm.token}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function make_pick(crm: Crm, p: Pick, now = Date.now()): Promise<string> {
  const body = b64(
    new TextEncoder().encode(
      JSON.stringify({ c: p.contactId, s: p.showroom, d: p.dry ? 1 : 0, e: now + PICK_DAYS * 864e5 }),
    ),
  );
  const sig = await crypto.subtle.sign("HMAC", await signing_key(crm), new TextEncoder().encode(body));
  return `${body}.${b64(new Uint8Array(sig))}`;
}

export async function read_pick(crm: Crm, token: unknown, now = Date.now()): Promise<Pick | undefined> {
  if (typeof token !== "string" || token.length > 600) return undefined;
  const [body, sig, extra] = token.split(".");
  if (!body || !sig || extra !== undefined) return undefined;
  try {
    const good = await crypto.subtle.verify(
      "HMAC", await signing_key(crm), unb64(sig), new TextEncoder().encode(body),
    );
    if (!good) return undefined;
    const p = JSON.parse(new TextDecoder().decode(unb64(body)));
    if (typeof p.c !== "string" || !(p.s in SHOWROOMS) || !(p.e > now)) return undefined;
    return { contactId: p.c, showroom: p.s, dry: p.d === 1 };
  } catch {
    return undefined;
  }
}

/* ── Open times ── */

async function open_slots_raw(crm: Crm, showroom: ShowroomKey, userId?: string): Promise<string[]> {
  const start = Date.now();
  const q = new URLSearchParams({
    startDate: String(start),
    endDate: String(start + DAYS_AHEAD * 864e5),
    timezone: "America/Chicago",
  });
  if (userId) q.set("userId", userId);
  const r = await fetch(`${BASE}/calendars/${CALENDARS[showroom].id}/free-slots?${q}`, { headers: headers(crm) });
  if (!r.ok) throw new Error(`open times status=${r.status}`);
  const d = (await r.json()) as Record<string, { slots?: string[] }>;
  return Object.entries(d)
    .filter(([k]) => /^\d{4}-\d{2}-\d{2}$/.test(k))
    .flatMap(([, v]) => v?.slots ?? [])
    .filter((s) => Date.parse(s) > start);
}

export async function open_slots(crm: Crm, showroom: ShowroomKey): Promise<{ offers: string[]; all: string[] }> {
  const all = withinHours(showroom, await open_slots_raw(crm, showroom));
  return { offers: pickThree(all), all };
}

/* ── Booking ── */

// Both calendars list a visit's day and time in Central, without an offset.
// Only used to answer "is one coming up?", so a few hours of slack is safe.
async function has_upcoming_visit(crm: Crm, contactId: string): Promise<boolean> {
  const r = await fetch(`${BASE}/contacts/${contactId}/appointments`, { headers: headers(crm) });
  if (!r.ok) return false;
  const ids = Object.values(CALENDARS).map((c) => c.id);
  const d = (await r.json()) as {
    events?: Array<{ calendarId?: string; startTime?: string; appointmentStatus?: string; deleted?: boolean }>;
  };
  return (d.events ?? []).some(
    (e) =>
      ids.includes(e.calendarId ?? "") &&
      !e.deleted &&
      !["cancelled", "noshow", "invalid", "showed", "completed"].includes((e.appointmentStatus ?? "").toLowerCase()) &&
      Date.parse(`${(e.startTime ?? "").slice(0, 19).replace(" ", "T")}Z`) + 6 * 36e5 > Date.now(),
  );
}

async function contact_owner(crm: Crm, contactId: string): Promise<string | undefined> {
  const r = await fetch(`${BASE}/contacts/${contactId}`, { headers: headers(crm) });
  if (!r.ok) return undefined;
  return ((await r.json()) as { contact?: { assignedTo?: string } })?.contact?.assignedTo;
}

// The rep who already owns the lead keeps it when they're open at that time.
// Otherwise any rep who is open, chosen at random so visits stay spread out.
async function choose_rep(crm: Crm, pick: Pick, start: string): Promise<string | undefined> {
  const at = Date.parse(start);
  const reps = Object.keys(CALENDARS[pick.showroom].reps);
  const [owner, ...open] = await Promise.all([
    pick.dry ? undefined : contact_owner(crm, pick.contactId).catch(() => undefined),
    ...reps.map((id) =>
      open_slots_raw(crm, pick.showroom, id)
        .then((s) => s.some((x) => Date.parse(x) === at))
        .catch(() => false),
    ),
  ]);
  const ready = reps.filter((_, i) => open[i]);
  if (owner && ready.includes(owner as string)) return owner as string;
  return ready[Math.floor(Math.random() * ready.length)];
}

export type BookResult =
  | { status: "booked"; start: string; rep: string }
  | { status: "taken"; offers: string[]; all: string[] }
  | { status: "already" }
  | { status: "failed" };

export async function book_visit(crm: Crm, pick: Pick, wanted: string): Promise<BookResult> {
  const at = Date.parse(wanted);
  const open = await open_slots(crm, pick.showroom);
  const start = open.all.find((s) => Date.parse(s) === at);
  if (!start) return { status: "taken", ...open };
  if (!pick.dry && (await has_upcoming_visit(crm, pick.contactId))) return { status: "already" };
  const repId = await choose_rep(crm, pick, start);
  if (!repId) return { status: "taken", ...open, offers: open.offers.filter((s) => s !== start) };
  const rep = CALENDARS[pick.showroom].reps[repId]!;
  if (pick.dry) return { status: "booked", start, rep };

  const room = SHOWROOMS[pick.showroom];
  const r = await fetch(`${BASE}/calendars/events/appointments`, {
    method: "POST",
    headers: headers(crm),
    body: JSON.stringify({
      calendarId: CALENDARS[pick.showroom].id,
      locationId: crm.locationId,
      contactId: pick.contactId,
      assignedUserId: repId,
      startTime: start,
      endTime: new Date(at + VISIT_MINUTES * 6e4).toISOString(),
      title: `Showroom visit | ${pick.showroom}`,
      appointmentStatus: "confirmed",
      address: `${room.street}, ${room.city}`,
    }),
  });
  if (!r.ok) {
    console.error(`[visit] booking refused status=${r.status} showroom=${pick.showroom} body=${(await r.text()).slice(0, 200)}`);
    return { status: "failed" };
  }
  return { status: "booked", start, rep };
}

/* ── Contact fields the follow-up emails read ── */

export async function save_fields(crm: Crm, contactId: string, fields: Record<string, string>): Promise<boolean> {
  const r = await fetch(`${BASE}/contacts/${contactId}`, {
    method: "PUT",
    headers: headers(crm),
    body: JSON.stringify({
      customFields: Object.entries(fields).map(([key, field_value]) => ({ key, field_value })),
    }),
  });
  return r.ok;
}
