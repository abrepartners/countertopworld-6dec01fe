// TEMPORARY, preview only. Answers one question: can the site's CRM key read
// and book the two showroom calendars? Creates nothing (the booking probe sends
// an empty body) and is removed before this branch is reviewed.
export const config = { runtime: "edge" };
const BASE = "https://services.leadconnectorhq.com";
const CALS = {
  bryant: ["7ITzPxNAzfzVzHoYDm5G", "GgimCQvN8hF2AjqInhOP"],
  rogers: ["nr2uPqa8ofKqFcSXjhsN", "QMmfjAQmoa3e4Mkh40Ax"],
} as const;
export default async function handler(): Promise<Response> {
  if (process.env.VERCEL_ENV === "production") return new Response("not found", { status: 404 });
  const h = {
    Authorization: `Bearer ${process.env.GHL_TOKEN}`,
    "Content-Type": "application/json",
    Accept: "application/json",
    Version: "2021-07-28",
  };
  const out: Record<string, unknown> = { hasKey: Boolean(process.env.GHL_TOKEN) };
  const start = Date.now();
  const end = start + 7 * 864e5;
  for (const [name, [id, user]] of Object.entries(CALS)) {
    for (const u of ["", `&userId=${user}`]) {
      const r = await fetch(`${BASE}/calendars/${id}/free-slots?startDate=${start}&endDate=${end}&timezone=America/Chicago${u}`, { headers: h });
      const t = await r.text();
      out[`${name}${u ? "_oneRep" : ""}`] = r.ok ? { status: r.status, body: JSON.parse(t) } : { status: r.status, body: t.slice(0, 300) };
    }
  }
  const b = await fetch(`${BASE}/calendars/events/appointments`, { method: "POST", headers: h, body: "{}" });
  out.bookingProbe = { status: b.status, body: (await b.text()).slice(0, 400) };
  return new Response(JSON.stringify(out, null, 1), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
