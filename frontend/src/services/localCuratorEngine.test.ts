import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeCuratorQuery, queryLocalCuratorEngine } from './localCuratorEngine';

test('normalizes common phonetic and punctuation variations', () => {
  assert.equal(normalizeCuratorQuery('Kalam Kari!'), 'kalamkari');
  assert.equal(normalizeCuratorQuery('  Warly  '), 'warli');
  assert.equal(normalizeCuratorQuery('Path'), 'phad');
});

test('escalates external knowledge and commercial requests', async () => {
  const result = await queryLocalCuratorEngine('What is the price of a Picasso painting?');

  assert.equal(result.handledLocally, false);
  assert.equal(result.escalationReason, 'external_or_extended_query');
});
