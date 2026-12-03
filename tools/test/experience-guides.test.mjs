import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import familyRounds from '../../src/_data/familyRounds.js';
import experienceDetails from '../../src/_data/experienceDetails.js';
import experiencePhotos from '../../src/_data/experiencePhotos.js';
import trips from '../../src/_data/trips.js';

test('every Round 1 and 2 itinerary has a sourced, illustrated Unique Experience Guide', () => {
  const selected = new Set(familyRounds.roundSlugs.slice(0, 2).flat());
  for (const trip of trips()) {
    assert.equal(Boolean(trip.experienceGuide), selected.has(trip.slug), trip.slug);
    if (!trip.experienceGuide) continue;
    const $ = load(readFileSync(`locations/${trip.slug}/index.html`, 'utf8'));
    const guide = $('#field-guide > #unique-experience-guide');
    assert.equal(guide.length, 1, trip.slug);
    const guideLink = $('nav.site-nav a[href="#unique-experience-guide"]');
    assert.equal(guideLink.length, 1, trip.slug);
    assert.equal(guide.prev().attr('id'), 'photo-guide', trip.slug);
    assert.equal(guide.children('.guide-panel-body').length, 1, trip.slug);

    const cards = guide.find('.experience-list > article');
    assert.equal(cards.length, trip.experienceGuide.experiences.length, trip.slug);
    assert.ok(cards.length >= 4, trip.slug);
    cards.each((index, card) => {
      const { dayId, traveler, visit } = trip.experienceGuide.experiences[index];
      assert.equal($(card).find('a[href^="#"]').attr('href'), `#${dayId}`, trip.slug);
      assert.equal($(`#itinerary #${dayId}`).length, 1, trip.slug);
      assert.equal($(card).find('.sources a').first().attr('href'), traveler.url, trip.slug);
      assert.equal(new URL(traveler.url).protocol, 'https:', trip.slug);
      const facts = $(card).find('.experience-facts dd');
      assert.equal(facts.length, 4, trip.slug);
      assert.deepEqual($(card).find('.experience-facts > div > dt').map((_, term) => $(term).text()).get(),
        ['Best time', 'Cost', 'Location', 'Get there'], trip.slug);
      assert.ok(facts.toArray().every(element => $(element).text().trim()), trip.slug);
      assert.match($(card).find('a[href*="maps/search"]').attr('href'), /query=.+/, trip.slug);
      assert.match($(card).find('a[href*="maps/dir"]').attr('href'), /destination=.+/, trip.slug);
      assert.match($(card).find('.sources a').last().attr('href'), /^https:\/\//, trip.slug);
      const media = $(card).find('.experience-media');
      const images = media.find('img');
      const frames = media.find('iframe');
      assert.equal(images.length, 1, visit);
      assert.equal(frames.length, 1, visit);
      assert.equal(images.attr('alt'), experiencePhotos[visit].alt, visit);
      assert.match(images.attr('srcset'), /assets\/generated\/images\//, visit);
      assert.equal(frames.attr('loading'), 'lazy', visit);
      assert.equal(frames.attr('title'), 'Map of ' + experienceDetails[visit].location, visit);
      assert.equal(new URL(frames.attr('src')).searchParams.get('pb'),
        '!1m3!2m1!1s' + experienceDetails[visit].map + '!6i14', visit);
    });
  }
});

test('day-sourced experience cards pair a day photo with a map', () => {
  const $ = load(readFileSync('locations/combo--switzerland--sicily/index.html', 'utf8'));
  const cards = $('#unique-experience-guide .guide-card');
  assert.ok(cards.length > 0);
  for (const card of cards.toArray()) {
    assert.equal($(card).find('.experience-media img[alt][srcset]').length, 1);
    assert.equal($(card).find('.experience-media iframe[loading="lazy"][title]').length, 1);
  }
});
