import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { load } from 'cheerio';

const root = path.resolve(import.meta.dirname, '../..');
const require = createRequire(import.meta.url);

test('short escapes stay compact, budget-first, and outside the long-trip ranking', () => {
  const shortTrips = require('../../src/_data/shortTrips.js')();
  const summary = JSON.parse(fs.readFileSync(path.join(root, 'assets/trips-summary.json'), 'utf8'));

  assert.deepEqual(shortTrips.map((trip) => trip.slug), [
    'short-puerto-rico',
    'short-azores',
    'short-algarve',
    'short-iceland',
    'short-madeira',
    'short-joshua-tree',
    'short-acadia',
    'short-portugal',
    'short-sicily',
    'short-ischia',
    'short-alaska',
  ]);
  assert.deepEqual(shortTrips.map((trip) => trip.shortScore), [47, 45, 44, 44, 44, 43, 42, 42, 42, 41, 34]);
  assert.deepEqual(shortTrips.map((trip) => trip.shortRank), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  for (const trip of shortTrips) {
    const main = JSON.parse(fs.readFileSync(path.join(root, 'src/_data', trip.slug, 'main.json'), 'utf8'));
    assert.equal(main.tripCategory, 'short');
    assert.equal(main.recommended, true);
    assert.ok(main.scorecard.pto.nights <= 7, `${trip.slug} exceeds seven hotel nights`);
    // Current exact-date airfare can push a short escape above the old $13k planning guard.
    // Keep it visible through the shared $15k preferred maximum and let Budget scoring
    // communicate the loss of value rather than hiding a researched option.
    assert.ok(main.scorecard.budget.ceilUsd <= 15000, `${trip.slug} exceeds the preferred maximum`);
    assert.equal(summary.trips.some((ranked) => ranked.slug === trip.slug), false);
  }
});

test('home page leads with trip rounds, including the full and short trips in All', () => {
  const $ = load(fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
  const sections = $('main > section').map((_, el) => $(el).attr('id')).get();
  assert.deepEqual(sections.slice(0, 2), ['upcoming-trip', 'trip-rounds']);
  assert.equal($('#upcoming-trip a').attr('href'), 'locations/short-joshua-tree/index.html');
  assert.match($('#upcoming-trip').text(), /travel booked/i);
  assert.deepEqual($('#all-trips > section').map((_, el) => $(el).attr('id')).get(), ['trips', 'short-trips']);
  assert.equal(new Set(sections).size, sections.length);
  const comparison = $('main > details#comparison-tools');
  assert.equal(comparison.length, 1);
  assert.equal(comparison.is('[open]'), false);
  assert.equal(comparison.prevAll('section').first().attr('id'), 'trip-rounds');
  assert.equal($('main > #compare-bar[hidden]').length, 1);
  for (const id of ['overview', 'trip-length', 'fire-risk', 'decision', 'scoreboard']) {
    assert.equal(comparison.find('#' + id).length, 1, `${id} must be inside the comparison disclosure`);
  }
  assert.equal($('.site-nav-links a').first().attr('href'), '#upcoming-trip');
});

test('every short escape uses one continuous hourly calendar', () => {
  for (const { slug } of require('../../src/_data/shortTrips.js')()) {
    const main = JSON.parse(fs.readFileSync(path.join(root, 'src/_data', slug, 'main.json'), 'utf8'));
    const calendar = main.parts[0].html.match(/<section id="calendar"[\s\S]*?<\/section>/)?.[0] || '';
    assert.equal((calendar.match(/class="cal-week"/g) || []).length, 1, `${slug} must have one strip`);
    assert.equal((calendar.match(/class="dh trip"/g) || []).length, main.itinerary.days.length, `${slug} must show every travel day`);
    assert.equal((calendar.match(/class="tl"/g) || []).length, 9, `${slug} must show the 6a–10p hour gutter`);
    assert.doesNotMatch(calendar, /short-cal-|cc-/, `${slug} still contains a legacy short calendar`);
    const page = load(fs.readFileSync(path.join(root, 'locations', slug, 'index.html'), 'utf8'));
    const blocks = page('#calendar .calendar-agenda .ev');
    assert.equal(blocks.length, load(calendar)('.cal-bd .ev').length, slug);
    assert.equal(blocks.find('.calendar-event-time').length, blocks.length, slug);
    assert.equal(page('#calendar-time-grid:not([hidden]) .cal-bd .ev').length, blocks.length, slug);
    assert.equal(page('#calendar-day-cards[hidden]').length, 1, slug);
    assert.equal(page('button[aria-controls="calendar-time-grid"][aria-pressed="true"]').length, 1, slug);
    assert.equal(page('#calendar .calendar-times').length, 0, slug);
  }
});

test('every short escape carousel contains exactly ten photos', () => {
  for (const { slug } of require('../../src/_data/shortTrips.js')()) {
    const main = JSON.parse(fs.readFileSync(path.join(root, 'src/_data', slug, 'main.json'), 'utf8'));
    const hero = main.parts[0].html.match(/<div class="carousel pvcar"[\s\S]*?<\/section>/)?.[0] || '';
    assert.equal((hero.match(/<figure>/g) || []).length, 10, `${slug} hero must have ten photos`);
    assert.match(hero, /data-n="10"/, `${slug} hero count metadata must be ten`);
    const heroSources = [...hero.matchAll(/<img src="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(heroSources).size, 10, `${slug} hero contains duplicate photos`);
    for (const day of main.itinerary.days) {
      for (const spot of day.spots || []) {
        if (!spot.carouselId) continue;
        assert.equal(spot.images?.length, 10, `${slug} ${spot.carouselId} must have ten photos`);
        assert.equal(new Set(spot.images.map((image) => image.src)).size, 10, `${slug} ${spot.carouselId} contains duplicate photos`);
      }
    }
  }
});
