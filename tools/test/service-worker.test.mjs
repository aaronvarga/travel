import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

test('online photos still load when service worker cache storage is full', async () => {
  const response = new Response('photo', { headers: {'Content-Type': 'image/jpeg'} });
  const storageFailure = new DOMException('Cache is full', 'QuotaExceededError');
  const cacheFirst = runInNewContext(readFileSync('sw.js', 'utf8') + '\ncacheFirst;', {
    self: {addEventListener() {}},
    caches: {
      match: async () => undefined,
      open: async () => ({put: async () => { throw storageFailure; }}),
    },
    fetch: async () => response,
  });

  const result = await cacheFirst(new Request('https://localhost/assets/generated/images/photo.jpg'), 'photos', 250);
  assert.equal(result, response);
  assert.equal(await result.text(), 'photo');
});
