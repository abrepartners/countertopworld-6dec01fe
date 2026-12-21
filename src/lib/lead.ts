// Shared submit for every website lead form.
//
// Before Dec 2026 each form showed "success" and fired the Lead pixel even when
// /api/lead failed, so a dead CRM key went unnoticed for four months. Now the
// caller only shows success (and only counts a Lead) when the CRM accepted it.

import { getAttribution } from './attribution';

export type LeadResult = {
  ok: boolean;
  eventId?: string;
  /** Lets this person book an open showroom time without typing their details again. */
  pickToken?: string;
  /** Preview site: nothing was saved, so nothing should be counted either. */
  dryRun?: boolean;
};

export async function submitLead(formData: FormData, formName: string): Promise<LeadResult> {
  formData.append('form_name', formName);
  // How long the page was open before it was sent. Bots post in under 3 seconds.
  formData.append('form_ms', String(Math.round(performance.now())));
  const attr = getAttribution();
  for (const [k, v] of Object.entries(attr)) {
    if (v) formData.append(k, v);
  }
  formData.append('landing_path', window.location.pathname + window.location.search);
  // Smoke tests only: ?test_event_code=... routes the Meta event to Test Events
  // and tags the CRM contact test-delete.
  const testCode = new URLSearchParams(window.location.search).get('test_event_code');
  if (testCode) formData.append('test_event_code', testCode);
  try {
    const r = await fetch('/api/lead', { method: 'POST', body: formData });
    const d = await r.json().catch(() => ({}) as Record<string, unknown>);
    const text = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
    return { ok: r.ok && d?.ok === true, eventId: text(d?.event_id), pickToken: text(d?.pick_token), dryRun: d?.dry_run === true };
  } catch {
    return { ok: false };
  }
}
