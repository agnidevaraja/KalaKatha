import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-expect-error A plain JavaScript file without types
import handler from '../api/ai.js';

// No key is set, so nothing here ever reaches Google.
delete process.env.GEMINI_API_KEY;
delete process.env.GEMINI_LINEAGE_API_KEY;
delete process.env.GEMINI_INTRO_SUPPORT_API_KEY;

const SITE = { host: 'kalaa-kathaa.vercel.app', origin: 'https://kalaa-kathaa.vercel.app' };

async function ask(
  headers: Record<string, string>,
  body: unknown = { action: 'chat', message: 'TEST' },
  method = 'POST'
) {
  const result = { status: 200, data: null as unknown };
  const res = {
    setHeader() {},
    status(code: number) {
      result.status = code;
      return res;
    },
    json(data: unknown) {
      result.data = data;
      return res;
    },
  };
  await handler({ method, headers, body, socket: {} }, res);
  return result;
}

test('only the site itself may use the AI', async () => {
  assert.equal((await ask({ host: SITE.host })).status, 403, 'a script without an origin');
  assert.equal((await ask({ ...SITE, origin: 'https://kalakatha-copy.vercel.app' })).status, 403, 'a lookalike address');
  assert.equal((await ask({ ...SITE, origin: 'https://evil.example' })).status, 403, 'another website');
  assert.equal((await ask({ ...SITE, origin: 'null' })).status, 403, 'a sandboxed page');
  assert.equal((await ask({ ...SITE, 'sec-fetch-site': 'cross-site' })).status, 403, 'a cross-site request');
  assert.equal((await ask(SITE, {}, 'GET')).status, 405, 'just opening the address');
  assert.equal((await ask({ ...SITE, 'x-forwarded-for': '1.1.1.1' })).status, 503, 'the site: allowed, but no key here');
});

test('the answer never contains a key or an error from inside', async () => {
  const { data } = await ask({ ...SITE, 'x-forwarded-for': '1.1.1.2' });
  assert.deepEqual(Object.keys(data as object), ['error']);
});

test('one address can only ask 40 questions a minute', async () => {
  const statuses: number[] = [];
  for (let i = 0; i < 45; i += 1) {
    statuses.push((await ask({ ...SITE, 'x-forwarded-for': '2.2.2.2' })).status);
  }
  assert.equal(statuses.filter((status) => status === 429).length, 5);
  assert.equal((await ask({ ...SITE, 'x-forwarded-for': '3.3.3.3' })).status, 503, 'other visitors are not affected');
});
