// POST /api/offer-times
// The CRM's follow-up workflow calls this right before each email, so the times
// in the email are the ones open at that moment. It writes them to the contact.
// The pick token (?t=, or any field in the posted contact) is the only key.
import { crm_from_env, json, open_slots, read_pick, save_fields, type Pick } from "./_calendar";
import { slotLabel } from "../src/lib/visit";

export const config = { runtime: "edge" };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return json(405, { ok: false });
  const crm = crm_from_env();
  if (!crm) return json(500, { ok: false });

  let pick: Pick | undefined = await read_pick(crm, new URL(req.url).searchParams.get("t"));
  if (!pick) {
    const body = await req.json().catch(() => ({}));
    const values = [body, body?.customData].flatMap((o) => (o && typeof o === "object" ? Object.values(o) : []));
    for (const v of values) if (!pick) pick = await read_pick(crm, v);
  }
  if (!pick) return json(401, { ok: false });

  try {
    const { offers } = await open_slots(crm, pick.showroom);
    const fields: Record<string, string> = {};
    for (const n of [1, 2, 3]) {
      const s = offers[n - 1];
      fields[`cw_time_${n}`] = s ? slotLabel(s).replace(" · ", " at ") : "";
      fields[`cw_slot_${n}`] = s ? String(Date.parse(s) / 1000) : "";
    }
    const saved = pick.dry ? false : await save_fields(crm, pick.contactId, fields);
    return json(saved || pick.dry ? 200 : 502, { ok: saved || pick.dry, dry_run: pick.dry, fields });
  } catch (err) {
    console.error("[offer-times]", String(err));
    return json(502, { ok: false });
  }
}
