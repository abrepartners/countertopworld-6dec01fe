// Shared submit for every website lead form.
//
// Before Dec 2026 each form showed "success" and fired the Lead pixel even when
// /api/lead failed, so a dead CRM key went unnoticed for four months. Now the
// caller only shows success (and only counts a Lead) when the CRM accepted it.

import { getAttribution } from './attribution';

export type LeadResult = { ok: boolean; eventId?: string };

export async function submitLead(formData: FormData, formName: string): Promise<LeadResult> {
  formData.append('form_name', formName);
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
    return { ok: r.ok && d?.ok === true, eventId: typeof d?.event_id === 'string' ? d.event_id : undefined };
  } catch {
    return { ok: false };
  }
}
