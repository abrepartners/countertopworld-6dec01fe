// node --test "tests/*.test.mjs"   (offline: every CRM call is mocked)
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { build } from 'esbuild';

process.env.GHL_TOKEN = 'offline-test-token';
process.env.GHL_LOCATION_ID = 'offline-loc';
const load = async (entry) => {
  const b = await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false });
  return import(`data:text/javascript;base64,${Buffer.from(b.outputFiles[0].text).toString('base64')}`);
};
const visit = await load('src/lib/visit.ts');
const cal = await load('api/_calendar.ts');
const [lead, book, slots, offer] = await Promise.all(['lead', 'book', 'slots', 'offer-times'].map((n) => load(`api/${n}.ts`)));
const crm = cal.crm_from_env();
beforeEach(() => { delete process.env.VERCEL_ENV; });

const BRYANT = '7ITzPxNAzfzVzHoYDm5G';
const ROGERS = 'nr2uPqa8ofKqFcSXjhsN';
const HUNTER = 'GgimCQvN8hF2AjqInhOP';
const NICK = '2x4b5yQIISWRglffYzgC';

// Next Tuesday, so tests never depend on today's date.
const d = new Date(Date.now() + 864e5);
while (d.getUTCDay() !== 2) d.setUTCDate(d.getUTCDate() + 1);
const day = d.toISOString().slice(0, 10);
const off = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', timeZoneName: 'longOffset' })
  .formatToParts(d).find((p) => p.type === 'timeZoneName').value.replace('GMT', '');
const at = (t) => `${day}T${t}:00${off}`;

function mockCrm(t, o = {}) {
  const calls = [];
  const notes = [...(o.notes ?? [])];
  t.mock.method(globalThis, 'fetch', async (input, init = {}) => {
    const url = new URL(input);
    const payload = init.body ? JSON.parse(init.body) : undefined;
    const method = init.method || 'GET';
    calls.push({ path: url.pathname, method, payload, user: url.searchParams.get('userId') });
    assert.equal(url.host, 'services.leadconnectorhq.com');
    if (url.pathname.endsWith('/free-slots')) {
      const user = url.searchParams.get('userId');
      const open = user ? (o.repSlots?.[user] ?? []) : (o.slots ?? ['09:00', '10:30', '13:00', '16:30']);
      return Response.json({ [day]: { slots: open.map(at) }, traceId: 'x' });
    }
    if (url.pathname.endsWith('/appointments') && method === 'GET') {
      if (o.throwAppointments) throw Error('offline read failure');
      return Response.json({ events: o.events ?? [] }, { status: o.failAppointments ? 500 : 200 });
    }
    if (url.pathname === '/calendars/events/appointments') return Response.json(o.refuse ? { message: 'no' } : o.noAppointmentId ? {} : { id: 'appt' }, { status: o.refuse ? 400 : 201 });
    if (url.pathname === '/contacts/') return Response.json({ contact: { id: 'c1' } });
    if (url.pathname === '/contacts/c1' && method === 'GET') return Response.json({ contact: { assignedTo: o.owner, firstName: 'Sarah', lastName: 'Test' } });
    if (url.pathname === '/contacts/c1/notes' && method === 'POST') {
      if (o.throwNote) throw Error('offline note failure');
      if (o.failNote) return Response.json({}, { status: 500 });
      if (o.noNoteId) return Response.json({});
      const note = { id: `n${notes.length + 1}`, body: payload.body };
      notes.push(note);
      return Response.json({ note });
    }
    if (url.pathname === '/contacts/c1/notes' && method === 'GET') return Response.json({ notes });
    if (url.pathname.startsWith('/contacts/c1/notes/')) return Response.json({ note: notes.find(n => n.id === url.pathname.split('/').pop()) });
    if (url.pathname === '/calendars/appointments/appt/notes') {
      if (o.throwVisitNote) throw Error('offline visit note failure');
      return Response.json({}, { status: o.failVisitNote ? 500 : 200 });
    }
    if (url.pathname === '/contacts/c1/tags' && o.throwTags) throw Error('offline tag failure');
    return Response.json({ ok: true });
  });
  return calls;
}
const post = (path, body) => new Request(`https://x.invalid${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const pick = (over = {}) => cal.make_pick(crm, { contactId: 'c1', showroom: 'Bryant', dry: false, ...over });
const booked = (calls) => calls.filter((c) => c.path === '/calendars/events/appointments');

test('call promise follows showroom hours, weekends and closed days', () => {
  const p = (iso) => visit.callPromise(new Date(iso));
  assert.equal(p('2026-12-22T08:00:00-06:00'), 'within 15 minutes');
  assert.equal(p('2026-12-22T16:44:00-06:00'), 'within 15 minutes');
  assert.equal(p('2026-12-22T16:45:00-06:00'), 'when we open, Wednesday at 8:00 AM');
  assert.equal(p('2026-12-22T06:30:00-06:00'), 'when we open, today at 8:00 AM');
  assert.equal(p('2026-12-24T18:00:00-06:00'), 'when we open, Monday at 8:00 AM'); // Dec 25 closed
  assert.equal(p('2026-12-26T10:00:00-06:00'), 'when we open, Monday at 8:00 AM');
  assert.equal(p('2027-07-06T08:30:00-05:00'), 'within 15 minutes'); // daylight time
});

test('three offers: soonest, other half of the day, and one apart from both', () => {
  const half = (h) => [`${h}:00`, `${h}:30`];
  const all = ['09', '10', '11', '12', '13', '14', '15'].flatMap(half).map(at);
  assert.deepEqual(visit.pickThree(all), ['09:00', '10:30', '12:00'].map(at));
  assert.deepEqual(visit.pickThree(all.slice(0, 2)), all.slice(0, 2));
  assert.equal(new Set(visit.pickThree(['09:00', '09:30', '10:00', '10:15'].map(at))).size, 3);
});

test('Rogers never offers a start after 4:00; Bryant is not cut', async (t) => {
  mockCrm(t, { slots: ['15:30', '16:00', '16:30'] });
  const get = async (r) => (await (await slots.default(new Request(`https://x.invalid/api/slots?showroom=${r}`))).json()).all;
  assert.deepEqual(await get('Rogers'), [at('15:30'), at('16:00')]);
  assert.equal((await get('Bryant')).length, 3);
});

test('a pick link cannot be edited, reused after it expires, or made up', async () => {
  const tok = await pick();
  assert.deepEqual(await cal.read_pick(crm, tok), { contactId: 'c1', showroom: 'Bryant', dry: false });
  const [b, s] = tok.split('.');
  const other = Buffer.from(JSON.stringify({ c: 'someone-else', s: 'Bryant', d: 0, e: Date.now() + 1e9 })).toString('base64url');
  for (const bad of [`${other}.${s}`, `${b}.AAAA`, `${tok}.x`, '', 'abc', undefined, 7]) assert.equal(await cal.read_pick(crm, bad), undefined);
  assert.equal(await cal.read_pick(crm, tok, Date.now() + 15 * 864e5), undefined);
});

test('one tap books with the rep who already owns the lead', async (t) => {
  const calls = mockCrm(t, { owner: NICK, repSlots: { [HUNTER]: ['10:30'], [NICK]: ['10:30'] } });
  const r = await book.default(post('/api/book', { token: await pick(), start: at('10:30') }));
  const j = await r.json();
  assert.equal(r.status, 200); assert.equal(j.status, 'booked'); assert.equal(j.rep, 'Nick');
  const [b] = booked(calls);
  assert.equal(b.payload.calendarId, BRYANT); assert.equal(b.payload.assignedUserId, NICK);
  assert.equal(b.payload.contactId, 'c1'); assert.equal(b.payload.startTime, at('10:30'));
  assert.equal(Date.parse(b.payload.endTime) - Date.parse(b.payload.startTime), 30 * 6e4);
  assert.ok(!('ignoreFreeSlotValidation' in b.payload));
  assert.equal(b.payload.title, 'Sarah Test | Bryant showroom visit');
});

test('the rep gets the lead, the answers and a booked mark; the follow-up can stop', async (t) => {
  const calls = mockCrm(t, {
    owner: NICK, repSlots: { [HUNTER]: ['10:30'] },
    notes: [
      { body: 'Website form: Homepage\nUpdating: old answer', dateAdded: '2026-01-01T00:00:00Z' },
      { id: 'chosen', body: 'Website form: Booking page\nUpdating: Kitchen\nMeasurements: Not yet\n\nMarketing attribution\n  gclid: x', dateAdded: '2026-12-01T00:00:00Z' },
      { body: 'A rep wrote this', dateAdded: '2026-12-05T00:00:00Z' },
    ],
  });
  await book.default(post('/api/book', { token: await pick({ noteId: 'chosen' }), start: at('10:30') }));
  const put = calls.find((c) => c.method === 'PUT').payload;
  assert.equal(put.assignedTo, HUNTER);
  assert.deepEqual(put.customFields, [{ key: 'cw_visit_step', field_value: 'Visit booked' }]);
  const note = calls.find((c) => c.path === '/calendars/appointments/appt/notes');
  assert.equal(note.payload.body, 'Website form: Booking page\nUpdating: Kitchen\nMeasurements: Not yet');
});

test('an owner who is busy, or not on that calendar, is passed over for an open rep', async (t) => {
  const calls = mockCrm(t, { owner: NICK, repSlots: { [HUNTER]: ['10:30'], [NICK]: ['09:00'] } });
  assert.equal((await (await book.default(post('/api/book', { token: await pick(), start: at('10:30') }))).json()).rep, 'Hunter');
  assert.equal(booked(calls).length, 1);
});

test('a taken time books nothing and offers what is open', async (t) => {
  const calls = mockCrm(t);
  const r = await book.default(post('/api/book', { token: await pick(), start: at('14:00') }));
  const j = await r.json();
  assert.equal(r.status, 409); assert.equal(j.status, 'taken'); assert.ok(j.offers.length);
  assert.equal(booked(calls).length, 0);
});

test('Rogers 4:30 cannot be booked even if someone asks for it directly', async (t) => {
  const calls = mockCrm(t);
  const r = await book.default(post('/api/book', { token: await pick({ showroom: 'Rogers' }), start: at('16:30') }));
  assert.equal(r.status, 409); assert.equal(booked(calls).length, 0);
});

test('a second visit is refused while one is coming up; cancelled ones do not count', async (t) => {
  const ev = (appointmentStatus) => [{ calendarId: ROGERS, startTime: `${day} 11:00:00`, appointmentStatus }];
  const o = { repSlots: { [HUNTER]: ['10:30'] }, events: ev('confirmed') };
  const calls = mockCrm(t, o);
  const go = async () => (await (await book.default(post('/api/book', { token: await pick(), start: at('10:30') }))).json()).status;
  assert.equal(await go(), 'already'); assert.equal(booked(calls).length, 0);
  o.events = ev('cancelled'); assert.equal(await go(), 'booked');
});

test('a refused booking says so instead of claiming success', async (t) => {
  mockCrm(t, { refuse: true, repSlots: { [HUNTER]: ['10:30'] } });
  const r = await book.default(post('/api/book', { token: await pick(), start: at('10:30') }));
  assert.equal(r.status, 502); assert.equal((await r.json()).ok, false);
});

const form = { form_name: 'homepage', name: 'Sample Homeowner', email: 'sample@example.invalid', phone: '2025550148', clientType: 'Homeowner', preferredLocation: 'Bryant', intent: 'visit', form_ms: '20000' };

test('a live lead gets its pick link saved before the deal that starts the follow-up', async (t) => {
  const calls = mockCrm(t);
  const j = await (await lead.default(post('/api/lead', form))).json();
  assert.equal(j.ok, true); assert.ok(await cal.read_pick(crm, j.pick_token));
  const put = calls.findIndex((c) => c.method === 'PUT');
  const deal = calls.findIndex((c) => c.path === '/opportunities/');
  assert.ok(put > 0 && deal > put);
  const f = Object.fromEntries(calls[put].payload.customFields.map((x) => [x.key, x.field_value]));
  assert.equal(f.cw_intent, 'visit'); assert.equal(f.cw_pick_token, j.pick_token); assert.equal(f.cw_showroom_phone, '(501) 481-8117');
  assert.ok(calls.find((c) => c.path === '/contacts/').payload.tags.includes('intent:visit'));
});

test('the booking page saves the lead and its answers before any time is picked', async (t) => {
  const calls = mockCrm(t);
  const j = await (await lead.default(post('/api/lead', {
    ...form, form_name: 'book', preferredLocation: 'Rogers', clientType: 'Builder / Contractor', companyName: 'Test Homes',
    project_type: 'New home', timeline: '1 to 3 months', measurements: 'I have plans or drawings',
  }))).json();
  assert.ok(j.pick_token);
  const made = calls.find((c) => c.path === '/contacts/').payload;
  assert.equal(made.companyName, 'Test Homes');
  for (const tag of ['source:website', 'form:book', 'rogers-nwa', 'builder', 'intent:visit']) assert.ok(made.tags.includes(tag), tag);
  const f = Object.fromEntries(calls.find((c) => c.method === 'PUT').payload.customFields.map((x) => [x.key, x.field_value]));
  assert.equal(f.cw_visit_step, 'Sent the form, no time picked');
  assert.equal(f.cw_project_type, 'New home'); assert.equal(f.cw_timeline, '1 to 3 months'); assert.equal(f.cw_measurements, 'I have plans or drawings');
  assert.match(calls.find((c) => c.path === '/contacts/c1/notes').payload.body, /Company: Test Homes[\s\S]*Updating: New home/);
  assert.match(calls.find((c) => c.path === '/opportunities/').payload.name, /^Booking page \| Sample Homeowner \| Rogers$/);
  assert.equal(booked(calls).length, 0);
});

test('likely bots are saved but get no pick link and no email path', async (t) => {
  const calls = mockCrm(t);
  for (const over of [{ form_ms: '900' }, { form_ms: undefined }, { reference_note: 'buy now' }]) {
    calls.length = 0;
    const j = await (await lead.default(post('/api/lead', { ...form, ...over }))).json();
    assert.equal(j.ok, true); assert.equal(j.pick_token, undefined);
    const tags = calls.find((c) => c.path === '/contacts/').payload.tags;
    assert.ok(tags.includes('bot-check')); assert.ok(!tags.includes('intent:visit'));
    assert.ok(calls.some((c) => c.path === '/opportunities/'));
  }
});

test('forms without the question behave exactly as before', async (t) => {
  const calls = mockCrm(t);
  assert.deepEqual(lead.tags_for({ form_name: 'homepage', preferredLocation: 'Rogers' }), ['source:website', 'form:homepage', 'rogers-nwa', 'retail']);
  await lead.default(post('/api/lead', { ...form, form_name: 'teams-water' }));
  await lead.default(post('/api/lead', { ...form, form_name: 'referral', new_zip: '72756' }));
  assert.ok(!calls.some((c) => c.payload?.customFields?.some((f) => f.key.startsWith('cw_'))));
});

test('the preview site writes nothing to the CRM, from form to booking', async (t) => {
  process.env.VERCEL_ENV = 'preview';
  const calls = mockCrm(t, { repSlots: { [HUNTER]: ['10:30'] } });
  const j = await (await lead.default(post('/api/lead', form))).json();
  assert.equal(j.dry_run, true);
  assert.equal((await (await slots.default(new Request(`https://x.invalid/api/slots?t=${j.pick_token}`))).json()).dry_run, true);
  const b = await (await book.default(post('/api/book', { token: j.pick_token, start: at('10:30') }))).json();
  assert.equal(b.status, 'booked'); assert.equal(b.dry_run, true);
  await offer.default(post(`/api/offer-times?t=${j.pick_token}`, {}));
  assert.ok(calls.length && calls.every((c) => c.method === 'GET'));
});

test('email times are refreshed for the token holder only', async (t) => {
  const calls = mockCrm(t);
  const tok = await pick();
  for (const req of [post(`/api/offer-times?t=${tok}`, {}), post('/api/offer-times', { 'CW Pick Token': tok }), post('/api/offer-times', { customData: { t: tok } })]) {
    calls.length = 0;
    assert.equal((await offer.default(req)).status, 200);
    const put = calls.find((c) => c.method === 'PUT');
    assert.equal(put.path, '/contacts/c1');
    const f = Object.fromEntries(put.payload.customFields.map((x) => [x.key, x.field_value]));
    assert.match(f.cw_time_1, / at 9:00 AM$/); assert.equal(Number(f.cw_slot_1) * 1000, Date.parse(at('09:00')));
  }
  calls.length = 0;
  assert.equal((await offer.default(post('/api/offer-times', { contact_id: 'c1' }))).status, 401);
  assert.ok(!calls.some((c) => c.method === 'PUT'));
});


test('a ticket retains only a string note id of at most 64 characters', async () => {
  for (const noteId of ['n1', 'n'.repeat(64), 'n'.repeat(65), 7, null]) {
    const decoded = await cal.read_pick(crm, await pick({ noteId }));
    assert.equal(decoded.noteId, typeof noteId === 'string' && noteId.length <= 64 ? noteId : undefined);
  }
});

test('each of two tickets carries only its own design, even after a later inquiry', async (t) => {
  const calls = mockCrm(t, { repSlots: { [HUNTER]: ['10:30'] } });
  const tickets = [];
  for (const details of ['DESIGN-A', 'DESIGN-B']) {
    const l = await (await lead.default(post('/api/lead', { ...form, details }))).json();
    assert.equal(l.note_saved, true);
    tickets.push(l.pick_token);
  }
  for (const [i, token] of tickets.entries()) {
    const b = await (await book.default(post('/api/book', { token, start: at('10:30') }))).json();
    assert.equal(b.note_attached, true);
    const body = calls.filter(c => c.path === '/calendars/appointments/appt/notes').at(-1).payload.body;
    assert.ok(body.includes(i === 0 ? 'DESIGN-A' : 'DESIGN-B'));
    assert.ok(!body.includes(i === 0 ? 'DESIGN-B' : 'DESIGN-A'));
  }
  assert.ok(!calls.some(c => c.path === '/contacts/c1/notes' && c.method === 'GET'));
});

for (const failure of ['failNote', 'noNoteId', 'throwNote']) {
  test(`contact note failure ${failure} keeps the lead and ticket, logs and tags`, async (t) => {
    const errors = [];
    t.mock.method(console, 'error', msg => errors.push(msg));
    const calls = mockCrm(t, { [failure]: true });
    const l = await (await lead.default(post('/api/lead', form))).json();
    assert.equal(l.ok, true);
    assert.equal(l.note_saved, false);
    assert.equal((await cal.read_pick(crm, l.pick_token)).noteId, undefined);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /^\[lead\] note refused status=\d+ form=homepage$/);
    assert.ok(calls.some(c => c.payload?.tags?.includes('website-note-missing')));
  });
}

for (const failure of ['failVisitNote', 'throwVisitNote', 'noAppointmentId', 'noNoteId', 'missingNote', 'wrongNote']) {
  test(`visit note failure ${failure} leaves exactly one booked visit, logs and tags`, async (t) => {
    const errors = [];
    t.mock.method(console, 'error', msg => errors.push(msg));
    const calls = mockCrm(t, { [failure]: true, repSlots: { [HUNTER]: ['10:30'] },
      notes: [{ id: 'n1', body: failure === 'wrongNote' ? 'Rep note' : 'Website form: Booking\nDESIGN-A' }] });
    const token = await pick({ noteId: failure === 'noNoteId' ? undefined : failure === 'missingNote' ? 'absent' : 'n1' });
    const r = await book.default(post('/api/book', { token, start: at('10:30') }));
    const b = await r.json();
    assert.equal(r.status, 200); assert.equal(b.ok, true); assert.equal(b.status, 'booked');
    assert.equal(b.note_attached, false); assert.equal(booked(calls).length, 1);
    assert.equal(errors.length, 1);
    if (failure === 'noAppointmentId') assert.equal(errors[0], '[visit] no appointment id');
    assert.ok(calls.some(c => c.payload?.tags?.includes('visit-note-missing')));
    assert.ok(!calls.some(c => c.path === '/contacts/c1/notes' && c.method === 'GET'));
    if (['noAppointmentId', 'noNoteId', 'missingNote', 'wrongNote'].includes(failure)) {
      assert.ok(!calls.some(c => c.path === '/calendars/appointments/appt/notes'));
    }
  });
}

test('failed warning tag writes cannot fail a lead or a booked visit', async (t) => {
  t.mock.method(console, 'error', () => {});
  const calls = mockCrm(t, { failNote: true, throwTags: true, repSlots: { [HUNTER]: ['10:30'] } });
  const l = await (await lead.default(post('/api/lead', form))).json();
  assert.equal(l.ok, true); assert.equal(l.note_saved, false);
  const b = await (await book.default(post('/api/book', { token: l.pick_token, start: at('10:30') }))).json();
  assert.equal(b.ok, true); assert.equal(b.note_attached, false); assert.equal(booked(calls).length, 1);
});

for (const failure of ['failAppointments', 'throwAppointments']) {
  test(`unreadable appointments ${failure} fail closed before any write`, async (t) => {
    const errors = [];
    t.mock.method(console, 'error', msg => errors.push(msg));
    const calls = mockCrm(t, { [failure]: true, repSlots: { [HUNTER]: ['10:30'] } });
    const r = await book.default(post('/api/book', { token: await pick(), start: at('10:30') }));
    const b = await r.json();
    assert.equal(r.status, 502); assert.equal(b.ok, false); assert.equal(b.status, 'failed');
    assert.ok(calls.every(c => c.method === 'GET'));
    assert.deepEqual(errors, ['[visit] could not read existing visits']);
  });
}

test('confirmed booking tracking sends only Schedule and showroom_schedule for either showroom', async (t) => {
  const tracking = await load('src/lib/tracking.ts');
  const events = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  globalThis.window = { fbq: (...args) => events.push(args), gtag: (...args) => events.push(args) };
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else delete globalThis.window;
  });
  for (const showroom of ['bryant', 'rogers']) {
    events.length = 0;
    tracking.trackVisitBooked(showroom);
    assert.deepEqual(events, [['track', 'Schedule'], ['event', 'showroom_schedule', { showroom }]]);
  }
});
