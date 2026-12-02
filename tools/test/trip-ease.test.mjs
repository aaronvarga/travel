import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';

const require = createRequire(import.meta.url);
const rounds = require('../../src/_data/familyRounds.js')();
const slugs = new Set(rounds.slice(0, 2).flatMap(round => round.trips.map(trip => trip.slug)));
const id = 'what-would-make-this-trip-easier';
const optionsBySlug = require('../../src/_data/tripEase.json');
const logisticsBySlug = require('../../src/_data/tripLogistics.json');
const planStatusLabels = {
  included: 'In the itinerary',
  backup: 'Backup in the itinerary',
  optional: 'Optional change',
};

test('shortlist trip pages put decisions and Instagram before the daily plan', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const sections = $('main > section[id]').map((_, section) => section.attribs.id).get();
    const expected = ['family-case', 'overview', 'tradeoffs', 'air-travel', 'budget', 'totals',
      'stays', 'getting-around', id, 'instagram', 'why-this-trip', 'kids-favorites', 'calendar',
      'itinerary', 'map'].filter(section => !['family-case', 'tradeoffs'].includes(section) || $(`#${section}`).length);
    assert.deepEqual(sections.slice(0, expected.length), expected, slug);
    const nav = $('nav.site-nav .site-nav-links a[href^="#"]').map((_, link) => link.attribs.href.slice(1)).get();
    const priorityLinks = expected.filter(section => section !== 'totals');
    assert.deepEqual(nav.slice(0, priorityLinks.length), priorityLinks, slug);
  }
});

test('each shortlist day and base has a specific logistics note', () => {
  assert.deepEqual(new Set(Object.keys(logisticsBySlug)), slugs);
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const { stays, transport } = logisticsBySlug[slug];
    const dayCards = $('#itinerary .day');
    assert.deepEqual(dayCards.map((_, day) => day.attribs.id).get(), Object.keys(transport), slug);
    dayCards.each((_, element) => {
      const day = $(element);
      const note = day.children('.day-head + .day-transport');
      assert.equal(note.length, 1, slug);
      assert.equal(note.children('strong').text(), 'Transport', slug);
      assert.equal(note.children('span').text(), transport[day.attr('id')], slug);
    });
    const stayCards = $('#stays .plan-grid > .pcard, #stays .bases > .base');
    assert.equal(stayCards.length, stays.length, slug);
    stayCards.each((index, element) => {
      const blurb = $(element).find('.stay-area');
      const map = blurb.find('a');
      assert.equal(blurb.length, 1, slug);
      assert.equal(blurb.children('p').last().text(), stays[index].why, slug);
      assert.equal(new URL(map.attr('href')).searchParams.get('query'), stays[index].area, slug);
    });
  }
  const other = load(readFileSync('locations/albania/index.html', 'utf8'));
  assert.equal(other('.day-transport, .stay-area').length, 0);
});

test('each Round 1 and Round 2 itinerary labels plan choices and trade-offs', () => {
  assert.ok(slugs.size > 0);
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const section = $(`#${id}`);
    assert.equal(section.length, 1, slug);
    assert.equal(section.find('h2').text(), 'What’s planned and what could change?', slug);
    assert.ok(section.find('article.pcard').length >= 2, slug);
    section.find('article.pcard').each((index, card) => {
      const { status } = optionsBySlug[slug][index];
      assert.ok(Object.hasOwn(planStatusLabels, status), slug);
      assert.equal($(card).attr('data-plan-status'), status, slug);
      assert.equal($(card).find('.eyebrow').text(), planStatusLabels[status], slug);
      assert.ok($(card).find('h3').text().trim(), slug);
      assert.ok($(card).find('p').first().text().trim(), slug);
      assert.ok($(card).find('p').eq(1).text().trim().length > 'Trade-off.'.length, slug);
    });
    assert.equal($(`.site-nav a[href="#${id}"]`).text(), 'Plan & Options', slug);
    assert.doesNotMatch(section.text(), /12\/1\/2027/, slug);
  }
  assert.deepEqual(optionsBySlug['sicily-malta'].map(option => option.status), ['included', 'backup']);
  assert.deepEqual(optionsBySlug['sicily-west'].map(option => option.status), ['backup', 'optional']);
});

test('each researched itinerary explains its ranking review and links the firsthand findings', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const review = $(`#${id} #firsthand-review`);
    assert.equal(review.length, 1, slug);
    assert.match(review.find('p').first().text(), /^What travelers reported\. .+/, slug);
    assert.match(review.find('p').last().text(), /^Ranking review on 12\/1\/2026\. .*(?:#\d+|S\d+)/, slug);
    const reports = $(`#${id} details#firsthand-travel-reports`);
    assert.equal(reports.length, 1, slug);
    assert.ok(reports.find('.pcard').length >= 2, slug);
    for (const card of reports.find('.pcard').toArray()) {
      assert.match($(card).find('p').eq(1).text(), /^For this trip\. .+/);
      assert.match($(card).find('a').first().attr('href'), /^https:\/\//);
    }
  }
});
