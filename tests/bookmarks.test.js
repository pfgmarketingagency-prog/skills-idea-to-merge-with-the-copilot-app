import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  normalizeUrl,
  parseStoredBookmarks,
} from '../src/lib/bookmarks.js';

test('normalizes the same HTTP URL with or without https://', () => {
  assert.equal(normalizeUrl('example.com/path?q=one'), 'https://example.com/path?q=one');
  assert.equal(
    normalizeUrl('https://example.com/path?q=one'),
    normalizeUrl('example.com/path?q=one'),
  );
  assert.equal(normalizeUrl('http://example.com'), 'http://example.com/');
});

test('recovers from empty, corrupt, legacy, and non-array storage values', () => {
  for (const value of ['', '{broken', 'null', '42', '"legacy value"', '{"url":"example.com"}']) {
    assert.deepEqual(parseStoredBookmarks(value), []);
  }
  assert.deepEqual(parseStoredBookmarks(null), []);
});

test('keeps only safe, well-formed bookmarks and removes duplicate slugs', () => {
  const stored = JSON.stringify([
    { url: 'example.com', slug: 'mona-a1' },
    { url: 'javascript:alert(1)', slug: 'mona-b2' },
    { url: 'https://safe.example', slug: 'mona-unsafe!' },
    { url: 'https://duplicate.example', slug: 'mona-a1' },
    null,
    { url: 'https://valid.example', slug: 'mona-C3', extra: 'ignored' },
  ]);

  assert.deepEqual(parseStoredBookmarks(stored), [
    { url: 'https://example.com/', slug: 'mona-a1' },
    { url: 'https://valid.example/', slug: 'mona-C3' },
  ]);
});

test('formats each visible URL and slug with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://example.com/', slug: 'mona-a1' }),
    'https://example.com/ :: mona-a1',
  );
});
