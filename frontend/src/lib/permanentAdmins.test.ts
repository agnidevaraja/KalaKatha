import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { isPermanentAdminEmail } from './permanentAdmins';

test('the permanent admins are the same people as in firestore.rules', () => {
  const rules = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8');
  const list = rules.match(/function permanentAdminEmails\(\) \{\s*return \[([^\]]+)\]/)?.[1] ?? '';
  const emails = [...list.matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.equal(emails.length, 3);
  emails.forEach((email) => assert.equal(isPermanentAdminEmail(email.toUpperCase()), true));
});

test('nobody else is a permanent admin', () => {
  ['', 'someone@example.test', 'agnidevaraja@gmail.com', 'efacilitator@gmail.com'].forEach((email) =>
    assert.equal(isPermanentAdminEmail(email), false)
  );
});
