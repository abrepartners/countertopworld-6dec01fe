// GET /api/slots?showroom=Bryant  or  /api/slots?t=<pick link token>
// The open showroom times shown after a form is sent and from the emails.
import { crm_from_env, json, open_slots, read_pick } from "./_calendar";
import type { ShowroomKey } from "../src/lib/visit";

export const config = { runtime: "edge" };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "GET") return json(405, { ok: false });
  const crm = crm_from_env();
  if (!crm) return json(500, { ok: false });
  const q = new URL(req.url).searchParams;
  let showroom: ShowroomKey | undefined;
  let dry_run = false;
  if (q.has("t")) {
    const pick = await read_pick(crm, q.get("t"));
    if (!pick) return json(401, { ok: false, reason: "link" });
    ({ showroom, dry: dry_run } = pick);
  } else if (q.get("showroom") === "Bryant" || q.get("showroom") === "Rogers") {
    showroom = q.get("showroom") as ShowroomKey;
  }
  if (!showroom) return json(400, { ok: false });
  try {
    return json(200, { ok: true, showroom, dry_run, ...(await open_slots(crm, showroom)) });
  } catch (err) {
    console.error("[slots]", String(err));
    return json(502, { ok: false, showroom });
  }
}
