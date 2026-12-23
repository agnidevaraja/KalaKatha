import assert from 'node:assert/strict';
import test from 'node:test';
import { isSafeExternalImageUrl, sanitizeImageSrc } from './urlSafety';

test('accepts public HTTPS image URLs and safe local assets', () => {
  assert.equal(isSafeExternalImageUrl('https://images.example.org/artwork.jpg'), true);
  assert.equal(sanitizeImageSrc('/images/artwork.webp'), '/images/artwork.webp');
  assert.equal(
    sanitizeImageSrc('data:image/png;base64,iVBORw0KGgo='),
    'data:image/png;base64,iVBORw0KGgo='
  );
});

test('rejects unsafe schemes, private hosts, and traversal paths', () => {
  for (const unsafeUrl of [
    'javascript:alert(1)',
    'http://images.example.org/artwork.jpg',
    'https://localhost/artwork.jpg',
    'https://127.0.0.1/artwork.jpg',
    'https://169.254.169.254/latest/meta-data',
  ]) {
    assert.equal(isSafeExternalImageUrl(unsafeUrl), false);
  }

  assert.equal(sanitizeImageSrc('data:image/svg+xml;base64,PHN2Zy8+'), '');
  assert.equal(sanitizeImageSrc('/images/../private.png'), '');
});
