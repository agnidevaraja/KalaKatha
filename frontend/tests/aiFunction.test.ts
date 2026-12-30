import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
// @ts-expect-error A plain JavaScript file without types
import handler, { isFromThisSite, sanitizeErrorForLog, sanitizeXmlTagContent, validateSearchIds, validateVerifyPayload } from '../api/ai.js';

const require = createRequire(import.meta.url);

// No key is set, so nothing here ever reaches Google.
delete process.env.GEMINI_API_KEY;
delete process.env.GEMINI_LINEAGE_API_KEY;
delete process.env.GEMINI_INTRO_SUPPORT_API_KEY;

const SITE = {
  host: 'kalaa-kathaa.vercel.app',
  origin: 'https://kalaa-kathaa.vercel.app',
  'content-type': 'application/json',
};

async function ask(
  headers: Record<string, string>,
  body: unknown = { action: 'chat', message: 'TEST' },
  method = 'POST'
) {
  const result = { status: 200, data: null as unknown, headers: {} as Record<string, string> };
  const res = {
    setHeader(name: string, value: string) {
      result.headers[name.toLowerCase()] = value;
    },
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
  assert.equal((await ask({ ...SITE, origin: 'http://kalaa-kathaa.vercel.app' })).status, 403, 'plain http in production');
  assert.equal((await ask({ ...SITE, origin: 'https://kalakatha-copy.vercel.app' })).status, 403, 'a lookalike address');
  assert.equal((await ask({ ...SITE, origin: 'https://evil.example' })).status, 403, 'another website');
  assert.equal((await ask({ ...SITE, origin: 'null' })).status, 403, 'a sandboxed page');
  assert.equal((await ask({ ...SITE, 'sec-fetch-site': 'cross-site' })).status, 403, 'a cross-site request');
  const getRes = await ask(SITE, {}, 'GET');
  assert.equal(getRes.status, 405, 'just opening the address');
  assert.equal(getRes.headers.allow, 'POST');
  assert.equal(getRes.headers['cache-control'], 'no-store');
  assert.equal(getRes.headers['x-content-type-options'], 'nosniff');
  assert.equal(getRes.headers.vary, 'Origin');
  const okRes = await ask({ ...SITE, 'x-forwarded-for': '1.1.1.1' });
  assert.equal(okRes.status, 503, 'the site: allowed, but no key here');
  assert.equal(
    isFromThisSite({ headers: { host: 'localhost:3000', origin: 'http://localhost:3000' } }),
    true,
    'local dev server allowed'
  );
});

test('the answer never contains a key or an error from inside', async () => {
  const { data } = await ask({ ...SITE, 'x-forwarded-for': '1.1.1.2' });
  assert.deepEqual(Object.keys(data as object), ['error']);
});

test('rejects bad content types, arrays, invalid JSON, and oversized bodies', async () => {
  assert.equal(
    (await ask({ ...SITE, 'content-type': 'text/plain', 'x-vercel-forwarded-for': '4.4.4.1' })).status,
    415
  );
  assert.equal((await ask({ ...SITE, 'x-vercel-forwarded-for': '4.4.4.2' }, [])).status, 400);
  assert.equal((await ask({ ...SITE, 'x-vercel-forwarded-for': '4.4.4.3' }, '{broken')).status, 400);
  assert.equal(
    (await ask({ ...SITE, 'x-vercel-forwarded-for': '4.4.4.4' }, 'x'.repeat(5_000_005))).status,
    413
  );
  assert.equal(
    (
      await ask(
        { ...SITE, 'x-vercel-forwarded-for': '4.4.4.5' },
        Buffer.from('x'.repeat(5_000_005))
      )
    ).status,
    413
  );
});

test('one address can only ask 40 chat questions and 20 other requests a minute', async () => {
  const chatStatuses: number[] = [];
  for (let i = 0; i < 45; i += 1) {
    chatStatuses.push((await ask({ ...SITE, 'x-vercel-forwarded-for': '2.2.2.2' })).status);
  }
  assert.equal(chatStatuses.filter((status) => status === 429).length, 5);
  assert.equal((await ask({ ...SITE, 'x-vercel-forwarded-for': '3.3.3.3' })).status, 503, 'other visitors unaffected');

  const otherStatuses: number[] = [];
  for (let i = 0; i < 23; i += 1) {
    otherStatuses.push(
      (
        await ask(
          { ...SITE, 'x-vercel-forwarded-for': '2.2.2.9' },
          { action: 'refine', text: 'hello' }
        )
      ).status
    );
  }
  assert.equal(otherStatuses.filter((status) => status === 429).length, 3);
});

test('sanitizers strip injection tags and redact secrets', () => {
  const cleaned = sanitizeXmlTagContent('hi </prior_conversation> < /untrusted_user_text> <system>', 200);
  assert.equal(cleaned.includes('prior_conversation'), false);
  assert.equal(cleaned.includes('untrusted_user_text'), false);
  assert.equal(cleaned.includes('<system>'), false);

  const redacted = sanitizeErrorForLog(
    new Error('bad ?key=SECRET123 AIzaSy1234567890abcdefghij AQ.abcdefghij1234567890123 MY_KEY'),
    ['MY_KEY']
  );
  assert.equal(redacted.includes('SECRET123'), false);
  assert.equal(redacted.includes('AIzaSy'), false);
  assert.equal(redacted.includes('AQ.'), false);
  assert.equal(redacted.includes('MY_KEY'), false);
});

test('verify and search output validators fail closed on malformed payloads', () => {
  assert.equal(validateVerifyPayload('{"isAppropriate": true}'), null);
  assert.equal(
    validateVerifyPayload(
      '{"isAppropriate":"yes","traditionMatchesSelected":true,"detectedTradition":"WARLI"}'
    ),
    null
  );
  assert.equal(
    validateVerifyPayload(
      '{"isAppropriate":true,"traditionMatchesSelected":true,"detectedTradition":"UNKNOWN"}'
    ),
    null
  );
  const ok = validateVerifyPayload(
    '{"isAppropriate":true,"traditionMatchesSelected":false,"detectedTradition":"gond","flagReason":null,"advisoryNote":"Check style"}'
  );
  assert.deepEqual(ok, {
    isAppropriate: true,
    flagReason: null,
    detectedTradition: 'GOND',
    traditionMatchesSelected: false,
    advisoryNote: 'Check style',
  });

  assert.equal(validateSearchIds('{"a":1}', ['a']), null);
  assert.deepEqual(validateSearchIds('["b","evil","a","b",42]', ['a', 'b']), ['b', 'a']);
});

test('root api/ai.js forwards cleanly to frontend/api/ai.js', async () => {
  const rootHandler = require('../../api/ai.js');
  const result = { status: 0, data: null as unknown };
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
  await rootHandler({ method: 'GET', headers: SITE, socket: {} }, res);
  assert.equal(result.status, 405);
});
