import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { build, transform } from 'esbuild';

process.env.GHL_TOKEN = 'offline-test-token';
process.env.GHL_LOCATION_ID = 'offline-test-location';
process.env.META_CAPI_TOKEN = 'offline-test-meta-token';
const bundle = await build({ entryPoints: ['api/lead.ts'], bundle: true, platform: 'node', format: 'esm', write: false });
const { default: handler, tags_for, form_key } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);

const applicant = {
  form_name: 'careers', first_name: 'Test', last_name: 'Applicant',
  email: 'applicant@example.invalid', phone: '5015550100',
  role: 'sales-consultant-rogers', shop: 'rogers', heard: 'employee',
  employee_name: 'Test Employee', adult: 'Yes', built_answer: 'Built a table.',
  sales_answer: 'Learned a scheduling app.', sms_consent: 'on',
  landing_path: '/careers/sales-consultant-rogers',
  utm_source: 'School Fair', utm_medium: 'flyer', utm_campaign: 'winter',
  utm_term: 'shop', utm_content: 'poster',
  clientType: 'Builder', preferredLocation: 'Rogers', source_city: 'rogers',
  gclid: 'test-click', fbclid: 'test-click', referral_code: 'test-ref',
};

test('careers tags are exact for a Rogers sales applicant, even with sales attribution', () => {
  assert.deepEqual(tags_for(applicant), [
    'applicant', 'form:careers', 'role:sales-consultant-rogers', 'shop:rogers', 'heard:employee', 'utm:school-fair',
  ]);
  assert.deepEqual(tags_for({ ...applicant, test_event_code: 'TEST' }).slice(-1), ['test-delete']);
});

test('general either applicant has exact tags without attribution', () => {
  const tags = tags_for({ form_name: 'careers', role: 'general', shop: 'either', heard: 'friend-family' });
  assert.deepEqual(tags, ['applicant', 'form:careers', 'role:general', 'shop:either', 'heard:friend-family']);
  for (const payload of [applicant, { form_name: 'careers', role: 'general', shop: 'either', heard: 'other' }]) {
    assert.ok(!tags_for(payload).includes('source:website'));
    assert.ok(!tags_for(payload).includes('rogers-nwa'));
  }
});

test('form key recognizes explicit careers and careers paths', () => {
  assert.equal(form_key({ form_name: 'careers', landing_path: '/' }), 'careers');
  for (const landing_path of ['/careers', '/careers?utm_source=school', '/careers/sales-consultant-rogers']) {
    assert.equal(form_key({ landing_path }), 'careers');
  }
});

test('existing homepage Rogers sales tags stay unchanged', () => {
  assert.deepEqual(tags_for({ form_name: 'homepage', preferredLocation: 'Rogers', gclid: 'click', utm_source: 'Google', utm_campaign: 'Winter' }),
    ['source:website', 'form:homepage', 'rogers-nwa', 'retail', 'source:google-ads', 'utm:google', 'campaign:winter']);
});

test('existing Bryant builder tags stay unchanged', () => {
  assert.deepEqual(tags_for({ form_name: 'builders', preferredLocation: 'Bryant', clientType: 'Builder / Contractor', test_event_code: 'TEST' }),
    ['source:website', 'form:builders', 'bryant-central-ar', 'builder', 'test-delete']);
});

function request(payload) {
  return new Request('https://offline.invalid/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

function mockCrm(t, options = {}) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    const path = new URL(url).pathname;
    const payload = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ path, method: init.method || 'GET', payload });
    assert.equal(new URL(url).host, 'services.leadconnectorhq.com', 'no advertising requests');
    if (path === '/contacts/') {
      if (options.duplicate) return Response.json({ message: 'duplicate', meta: { contactId: 'test-contact' } }, { status: 400 });
      return Response.json(options.missingId ? {} : { contact: { id: 'test-contact' } });
    }
    if (path === '/contacts/test-contact' && !init.method) return Response.json({ contact: { tags: options.tags || ['applicant', 'form:careers'] } });
    if (path === '/contacts/test-contact' || path === '/contacts/test-contact/notes' || path === '/opportunities/') {
      return Response.json({}, { status: options.failPath === path ? 500 : 200 });
    }
    assert.fail(`Unexpected request: ${path}`);
  });
  return calls;
}

test('careers handler saves recruiting details and never sales fields or conversions', async t => {
  const calls = mockCrm(t);
  const response = await handler(request(applicant));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, duplicate: false, opportunity: true });
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[0].payload.tags, tags_for(applicant));
  assert.equal(calls[0].payload.firstName, 'Test');
  assert.equal(calls[0].payload.lastName, 'Applicant');
  assert.ok(!('customFields' in calls[0].payload));
  const note = calls[1].payload.body;
  for (const value of ['Sales Consultant', 'Rogers', 'Test Employee', 'Yes', 'Built a table.', 'Learned a scheduling app.', 'checked', ...['landing_path', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].map(key => `${key}: ${applicant[key]}`)]) {
    assert.ok(note.includes(value), value);
  }
  assert.ok(!note.includes('gclid'));
  assert.deepEqual(calls[2].payload, {
    pipelineId: 'le0ocdiAqmnoeo8oj8o1', pipelineStageId: '7ce900a9-b15a-4717-81b0-518515837a71',
    locationId: 'offline-test-location', contactId: 'test-contact',
    name: 'Careers application: Sales Consultant (Rogers) Test Applicant', status: 'open', source: 'countertopworldar.com/careers',
  });
});

test('general application supports FormData and records no consent or sales answer', async t => {
  const calls = mockCrm(t);
  const form = new FormData();
  for (const [key, value] of Object.entries({ ...applicant, role: 'general', shop: 'either', heard: 'other', sms_consent: '', adult: 'No' })) form.set(key, value);
  const response = await handler(new Request('https://offline.invalid/api/lead', { method: 'POST', body: form }));
  assert.equal(response.status, 200);
  assert.match(calls[1].payload.body, /SMS opt-in checkbox: not checked/);
  assert.doesNotMatch(calls[1].payload.body, /New app or system|Employee's name/);
  assert.equal(calls[2].payload.name, 'Careers application: General application (Either) Test Applicant');
});

test('apprentice applicant has exact recruiting tags and routes to recruiting without a sales answer', async t => {
  const calls = mockCrm(t);
  const payload = { ...applicant, role: 'apprentice-fabricator', heard: 'school', utm_source: '' };
  const tags = ['applicant', 'form:careers', 'role:apprentice-fabricator', 'shop:rogers', 'heard:school'];
  assert.deepEqual(tags_for(payload), tags);
  const response = await handler(request(payload));
  assert.equal(response.status, 200);
  assert.deepEqual(calls[0].payload.tags, tags);
  assert.doesNotMatch(calls[1].payload.body, /New app or system/);
  assert.equal(calls[2].payload.pipelineId, 'le0ocdiAqmnoeo8oj8o1');
  assert.equal(calls[2].payload.pipelineStageId, '7ce900a9-b15a-4717-81b0-518515837a71');
  assert.equal(calls[2].payload.name, 'Careers application: Apprentice Fabricator (Rogers) Test Applicant');
  assert.equal(calls.length, 3);
});

test('apprenticeship flag off rejects the role before any CRM request', async t => {
  const calls = mockCrm(t);
  const disabledBundle = await build({
    entryPoints: ['api/lead.ts'], bundle: true, platform: 'node', format: 'esm', write: false,
    plugins: [{
      name: 'disable-apprenticeship-fixture',
      setup(builder) {
        builder.onLoad({ filter: /src\/data\/careers\.ts$/ }, args => {
          const source = readFileSync(args.path, 'utf8');
          assert.ok(source.includes('export const apprenticeship = true;'));
          return { contents: source.replace('export const apprenticeship = true;', 'export const apprenticeship = false;'), loader: 'ts' };
        });
      },
    }],
  });
  const { default: disabledHandler } = await import(`data:text/javascript;base64,${Buffer.from(disabledBundle.outputFiles[0].text).toString('base64')}`);
  const response = await disabledHandler(request({ ...applicant, role: 'apprentice-fabricator' }));
  assert.equal(response.status, 400);
  assert.equal((await response.json()).ok, false);
  assert.equal(calls.length, 0);
});

test('returning applicant updates contact without sales fields', async t => {
  const calls = mockCrm(t, { duplicate: true });
  const response = await handler(request(applicant));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).duplicate, true);
  assert.deepEqual(calls[2].payload.tags, tags_for(applicant));
  assert.ok(!('customFields' in calls[2].payload));
});

test('existing sales contact cannot trigger a sales workflow through recruiting', async t => {
  const calls = mockCrm(t, { duplicate: true, tags: ['source:website', 'rogers-nwa', 'retail'] });
  const response = await handler(request(applicant));
  assert.equal(response.status, 409);
  assert.equal((await response.json()).ok, false);
  assert.equal(calls.length, 2);
});

test('invalid role, shop, source, required fields and oversized answer never reach CRM', async t => {
  const calls = mockCrm(t);
  for (const patch of [{ role: 'closed-role' }, { shop: 'unknown' }, { heard: 'unknown' }, { first_name: '' }, { adult: '' }, { built_answer: 'a'.repeat(501) }]) {
    assert.equal((await handler(request({ ...applicant, ...patch }))).status, 400);
  }
  assert.equal(calls.length, 0);
});

for (const failPath of ['/contacts/test-contact/notes', '/opportunities/']) {
  test(`failed ${failPath} does not report application success`, async t => {
    mockCrm(t, { failPath });
    const response = await handler(request(applicant));
    assert.equal(response.status, 502);
    assert.equal((await response.json()).ok, false);
  });
}

test('missing contact id does not report success', async t => {
  const calls = mockCrm(t, { missingId: true });
  assert.equal((await handler(request(applicant))).status, 502);
  assert.equal(calls.length, 1);
});

test('job application tracking emits only the GA4 job event', async t => {
  const { code } = await transform(readFileSync('src/lib/tracking.ts', 'utf8'), { loader: 'ts', format: 'esm' });
  const tracking = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
  const calls = [];
  globalThis.window = { gtag: (...args) => calls.push(args), fbq: () => assert.fail('Meta Pixel called') };
  t.after(() => { delete globalThis.window; });
  tracking.trackJobApplication('sales-consultant-rogers');
  assert.deepEqual(calls, [['event', 'job_application', { job_role: 'sales-consultant-rogers' }]]);
});
