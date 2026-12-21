// POST /api/book { token, start }
// Books a showroom visit for the person the pick link belongs to.
import { book_visit, crm_from_env, json, read_pick } from "./_calendar";

export const config = { runtime: "edge" };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return json(405, { ok: false });
  const crm = crm_from_env();
  if (!crm) return json(500, { ok: false });
  let body: { token?: unknown; start?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { ok: false });
  }
  const pick = await read_pick(crm, body?.token);
  if (!pick) return json(401, { ok: false, status: "link" });
  if (typeof body.start !== "string" || Number.isNaN(Date.parse(body.start))) return json(400, { ok: false });
  try {
    const result = await book_visit(crm, pick, body.start);
    const code = { booked: 200, taken: 409, already: 409, failed: 502 }[result.status];
    return json(code, { ok: result.status === "booked", showroom: pick.showroom, dry_run: pick.dry, ...result });
  } catch (err) {
    console.error("[book]", String(err));
    return json(502, { ok: false, status: "failed" });
  }
}
