import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';

test('Sicily Coast to Coast delivers 13 nights and distinct photos on every day', () => {
  const main = JSON.parse(readFileSync('src/_data/sicily-coast-to-coast/main.json', 'utf8'));
  const page = load(readFileSync('locations/sicily-coast-to-coast/index.html', 'utf8'));
  assert.deepEqual(main.scorecard.pto, {days:10,nights:13});
  const days = main.itinerary.days;
  assert.equal(days.length, 15);
  const photoHashes = days.flatMap(day => {
    const images = day.spots.flatMap(spot => spot.images);
    assert.ok(images.length >= 4, day.id);
    return images.map(image => {
      assert.ok(image.alt, day.id);
      return createHash('sha256').update(readFileSync(image.src.slice(6))).digest('hex');
    });
  });
  assert.ok(photoHashes.length >= 50 && photoHashes.length <= 75);
  assert.equal(new Set(photoHashes).size, photoHashes.length);
  const photos = page('#itinerary .carousel img[srcset], .pvcar img[srcset], #photo-guide img[srcset]');
  assert.ok(photos.length >= photoHashes.length && photos.length <= 75);
  assert.equal(new Set(photos.map((_, image) => page(image).attr('src')).get()).size, photos.length);
  page('#itinerary .day').each((_, day) => {
    assert.ok(page(day).find('.carousel img[srcset]').length >= 3, page(day).attr('id'));
  });
  assert.match(page('#itinerary #day1').text(), /35–45 min/);
  assert.match(page('#itinerary #day7').text(), /4h45/);
  assert.match(page('#air-travel').text(), /\$6,299.*\$7,083/s);
});
