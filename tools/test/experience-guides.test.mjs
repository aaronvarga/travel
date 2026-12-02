import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import familyRounds from '../../src/_data/familyRounds.js';
import trips from '../../src/_data/trips.js';

test('every Round 1 and 2 itinerary has a sourced, illustrated Unique Experience Guide', () => {
  const selected = new Set(familyRounds.roundSlugs.slice(0, 2).flat());
  for (const trip of trips()) {
    assert.equal(Boolean(trip.experienceGuide), selected.has(trip.slug), trip.slug);
    if (!trip.experienceGuide) continue;
    const $ = load(readFileSync(`locations/${trip.slug}/index.html`, 'utf8'));
    const guide = $('main > #unique-experience-guide');
    assert.equal(guide.length, 1, trip.slug);
    const guideLink = $('nav.site-nav a[href="#unique-experience-guide"]');
    assert.equal(guideLink.length, 1, trip.slug);
    if ($('main > #photo-guide').length) {
      assert.equal(guide.next().attr('id'), 'photo-guide', trip.slug);
      assert.equal(guideLink.next().attr('href'), '#photo-guide', trip.slug);
    } else {
      assert.equal(guide.prev().attr('id'), 'map', trip.slug);
    }

    const cards = guide.find('article');
    assert.equal(cards.length, trip.experienceGuide.experiences.length, trip.slug);
    assert.ok(cards.length >= 4, trip.slug);
    cards.each((index, card) => {
      const { dayId, traveler } = trip.experienceGuide.experiences[index];
      assert.equal($(card).find('a[href^="#"]').attr('href'), `#${dayId}`, trip.slug);
      assert.equal($(`#itinerary #${dayId}`).length, 1, trip.slug);
      assert.equal($(card).find('.sources a').first().attr('href'), traveler.url, trip.slug);
      assert.equal(new URL(traveler.url).protocol, 'https:', trip.slug);
    });

    const images = guide.find('figure picture img');
    assert.ok(images.length >= 2, trip.slug);
    images.each((_, image) => {
      assert.ok($(image).attr('alt'), trip.slug);
      assert.match($(image).attr('srcset'), /assets\/generated\/images\//, trip.slug);
      assert.ok($(image).closest('figure').find('figcaption').text().trim(), trip.slug);
    });
  }
});
