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

export type Pick = { contactId: string; showroom: ShowroomKey; dry: boolean; noteId?: string };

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
      JSON.stringify({ c: p.contactId, s: p.showroom, d: p.dry ? 1 : 0, n: p.noteId, e: now + PICK_DAYS * 864e5 }),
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
    return { contactId: p.c, showroom: p.s, dry: p.d === 1,
      ...(typeof p.n === "string" && p.n.length <= 64 ? { noteId: p.n } : {}),
    };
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

// How far each lead got, on the contact, so a person who stops can be found and followed up.
export const VISIT_STEPS = { sent: "Sent the form, no time picked", booked: "Visit booked" };


// Both calendars list a visit's day and time in Central, without an offset.
// Only used to answer "is one coming up?", so a few hours of slack is safe.
async function has_upcoming_visit(crm: Crm, contactId: string): Promise<boolean | undefined> {
  try {
    const r = await fetch(`${BASE}/contacts/${contactId}/appointments`, { headers: headers(crm) });
    if (!r.ok) return undefined;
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
  } catch {
    return undefined;
  }
}

type Person = { owner?: string; name?: string };

async function read_person(crm: Crm, contactId: string): Promise<Person> {
  const r = await fetch(`${BASE}/contacts/${contactId}`, { headers: headers(crm) });
  if (!r.ok) return {};
  const c = ((await r.json()) as { contact?: { assignedTo?: string; firstName?: string; lastName?: string } }).contact;
  return { owner: c?.assignedTo, name: [c?.firstName, c?.lastName].filter(Boolean).join(" ") };
}

// What they told us on the form, so the rep sees it on the visit itself.
async function form_answers(crm: Crm, contactId: string, noteId?: string): Promise<string | undefined> {
  if (!noteId) return undefined;
  const r = await fetch(`${BASE}/contacts/${contactId}/notes/${encodeURIComponent(noteId)}`, { headers: headers(crm) });
  if (!r.ok) return undefined;
  const { note } = (await r.json()) as { note?: { body?: string } };
  return typeof note?.body === "string" && note.body.startsWith("Website form:")
    ? note.body.split(/\n\s*\n/)[0] : undefined;
}

// The visit already stands, so a missing note alerts staff without undoing it.
async function hand_to_rep(crm: Crm, contactId: string, appointmentId: string | undefined, repId: string, person: Person, noteId?: string): Promise<boolean> {
  await fetch(`${BASE}/contacts/${contactId}`, {
    method: "PUT", headers: headers(crm),
    body: JSON.stringify({
      ...(person.owner !== repId ? { assignedTo: repId } : {}),
      customFields: [{ key: "cw_visit_step", field_value: VISIT_STEPS.booked }],
    }),
  }).then((r) => {
    if (!r.ok) console.error(`[visit] PUT contacts status=${r.status}`);
  }).catch(() => undefined);

  let reason = "no appointment id";
  if (appointmentId) {
    const about = await form_answers(crm, contactId, noteId).catch(() => undefined);
    reason = "form note unavailable";
    if (about) {
      try {
        const r = await fetch(`${BASE}/calendars/appointments/${appointmentId}/notes`, {
          method: "POST", headers: headers(crm), body: JSON.stringify({ body: about }),
        });
        if (r.ok) return true;
        reason = `note refused status=${r.status}`;
      } catch {
        reason = "note write failed";
      }
    }
  }
  console.error(`[visit] ${reason}`);
  await fetch(`${BASE}/contacts/${contactId}/tags`, {
    method: "POST", headers: headers(crm), body: JSON.stringify({ tags: ["visit-note-missing"] }),
  }).catch(() => undefined);
  return false;
}

// The rep who already owns the lead keeps it when they're open at that time.
// Otherwise any rep who is open, chosen at random so visits stay spread out.
async function choose_rep(crm: Crm, pick: Pick, start: string, owner?: string): Promise<string | undefined> {
  const at = Date.parse(start);
  const reps = Object.keys(CALENDARS[pick.showroom].reps);
  const open = await Promise.all(
    reps.map((id) =>
      open_slots_raw(crm, pick.showroom, id)
        .then((s) => s.some((x) => Date.parse(x) === at))
        .catch(() => false),
    ),
  );
  const ready = reps.filter((_, i) => open[i]);
  if (owner && ready.includes(owner)) return owner;
  return ready[Math.floor(Math.random() * ready.length)];
}

export type BookResult =
  | { status: "booked"; start: string; rep: string; note_attached?: boolean }
  | { status: "taken"; offers: string[]; all: string[] }
  | { status: "already" }
  | { status: "failed" };

export async function book_visit(crm: Crm, pick: Pick, wanted: string): Promise<BookResult> {
  const at = Date.parse(wanted);
  const open = await open_slots(crm, pick.showroom);
  const start = open.all.find((s) => Date.parse(s) === at);
  if (!start) return { status: "taken", ...open };
  if (!pick.dry) {
    const upcoming = await has_upcoming_visit(crm, pick.contactId);
    if (upcoming === undefined) {
      console.error("[visit] could not read existing visits");
      return { status: "failed" };
    }
    if (upcoming) {
      await save_fields(crm, pick.contactId, { cw_visit_step: VISIT_STEPS.booked }).catch(() => false);
      return { status: "already" };
    }
  }
  const person = pick.dry ? {} : await read_person(crm, pick.contactId).catch((): Person => ({}));
  const repId = await choose_rep(crm, pick, start, person.owner);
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
      title: [person.name, `${pick.showroom} showroom visit`].filter(Boolean).join(" | "),
      appointmentStatus: "confirmed",
      address: `${room.street}, ${room.city}`,
    }),
  });
  if (!r.ok) {
    console.error(`[visit] booking refused status=${r.status} showroom=${pick.showroom} body=${(await r.text()).slice(0, 200)}`);
    return { status: "failed" };
  }
  const made = (await r.json().catch(() => ({}))) as { id?: string };
  const note_attached = await hand_to_rep(crm, pick.contactId, made.id, repId, person, pick.noteId);
  return { status: "booked", start, rep, note_attached };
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
