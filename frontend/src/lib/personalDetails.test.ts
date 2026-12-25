import assert from 'node:assert/strict';
import test from 'node:test';
import { withoutPersonalDetails } from './personalDetails';

test('personal details are taken out of a question before it is kept', () => {
  assert.equal(withoutPersonalDetails('Write to me at asha.k@school.test please'), 'Write to me at [email] please');
  assert.equal(withoutPersonalDetails('My number is +91 98765 43210, call me'), 'My number is [number], call me');
  assert.equal(withoutPersonalDetails('See https://example.test/a?b=1 now'), 'See [link] now');
});

test('a normal question stays as it is', () => {
  assert.equal(withoutPersonalDetails(' Why do Warli figures have 2 triangles? '), 'Why do Warli figures have 2 triangles?');
  assert.equal(withoutPersonalDetails('x'.repeat(900)).length, 500);
});
