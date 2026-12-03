import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { ptoDays } from '../composer/estimate-scorecard.mjs';

const require = createRequire(import.meta.url);
const rounds = require('../../src/_data/familyRounds.js')();
const slugs = new Set(rounds.slice(0, 2).flatMap(round => round.trips.map(trip => trip.slug)));
const id = 'what-would-make-this-trip-easier';
const optionsBySlug = require('../../src/_data/tripEase.json');
const logisticsBySlug = require('../../src/_data/tripLogistics.json');
const schengenAirports = require('../../src/_data/schengenAirports.json');
const extensions = require('../../src/_data/stayExtensions.json');
const { tripWindows } = require('../../src/_data/decisionProfile.json');
const planStatusLabels = {
  included: 'In the itinerary',
  backup: 'Backup in the itinerary',
  optional: 'Optional change',
};

test('shortlist pages lead with the trip and group decisions, risks and booking', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const ids = selector => $(selector).map((_, el) => el.attribs.id).get();
    assert.deepEqual(ids('main > section[id], main > details[id]'), [
      'overview','kids-favorites','why-this-trip','calendar','itinerary','unique-experience-guide',
      'stays','getting-around','decision-zone','risks','booking','appendix',
    ], slug);
    assert.equal($('#overview #map').length, 1, slug);
    assert.equal($('#overview .trip-route-bases li').length, logisticsBySlug[slug].stays.length, slug);
    assert.equal($('#overview .trip-route-bases span').filter((_, el) => !/\d+ nights?/.test($(el).text())).length, 0, slug);
    assert.deepEqual(ids('#booking > section'), ['air-travel','budget','entry','todo','packing'], slug);
    assert.equal($('#budget table').length, 1, slug);
    assert.match($('#budget tr').last().text(), /Grand total/i, slug);
    assert.equal($('#appendix[open]').length, 0, slug);
    assert.equal($('#appendix #instagram').length, 1, slug);
    assert.equal($('#risks .trip-score-bars meter').length, 11, slug);
    const photos = $('.pvcar img[src], #itinerary .carousel img[src], #stays img[src], #unique-experience-guide img[src], #photo-guide img[src]')
      .map((_, el) => $(el).attr('src')).get().filter(Boolean);
    assert.equal(new Set(photos).size, photos.length, slug + ' photos');
    for (const link of $('nav.site-nav a[href^="#"]').toArray()) {
      assert.equal($(link.attribs.href).length, 1, slug + ' ' + link.attribs.href);
    }
  }
});

test('optional stay extensions match the added nights and PTO on the shortlist calendar', () => {
  for (const [slug, option] of Object.entries(extensions)) {
    assert.ok(slugs.has(slug), slug);
    const [baseDepart, baseReturn] = tripWindows[slug];
    const nights = (Date.parse(option.return) - Date.parse(option.depart)) / 86_400_000 - 1;
    const baseNights = (Date.parse(baseReturn) - Date.parse(baseDepart)) / 86_400_000 - 1;
    const addedPto = ptoDays(option.depart, option.return) - ptoDays(baseDepart, baseReturn);
    assert.equal(nights - baseNights, option.extraNights, slug);
    assert.equal(addedPto, option.extraPto, slug);
    assert.ok(option.return <= '2027-06-23', slug);
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    assert.equal($('#decision-zone #extend-stay time').first().attr('datetime'), option.depart, slug);
    assert.equal($('#decision-zone #extend-stay time').last().attr('datetime'), option.return, slug);
    assert.match($('#extend-stay-title').text(), new RegExp(`^${nights} nights for ${addedPto} more PTO`), slug);
  }
  assert.equal(extensions['sicily-west'].return, '2027-06-22');
});

test('each shortlist itinerary explains the family border checks for its air route', () => {
  assert.deepEqual(new Set(Object.keys(schengenAirports)), slugs);
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const {arrival, departure} = schengenAirports[slug];
    const note = $('#air-travel .schengen-airports');
    assert.equal(note.length, 1, slug);
    assert.ok(note.text().includes(`Entry at ${arrival}. Exit at ${departure}.`), slug);
    assert.equal(note.find('a').attr('href'), '#schengen-entry', slug);
    const documents = $('#entry #schengen-entry');
    assert.match(documents.text(), /13-year-old is fingerprinted.*8-year-old is registered with a face image/s, slug);
    assert.match(documents.text(), /Q2 2027.*optional for at least the first six months/s, slug);
    assert.doesNotMatch($('#entry').text(), /ETIAS.*late 2026/s, slug);
  }
});

test('each shortlist itinerary renders one transport panel with matching route details', () => {
  const transportLegs = require('../../src/_data/transportLegs.json');
  assert.deepEqual(new Set(Object.keys(transportLegs)), slugs);
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const panel = $('#getting-around > .transport-panel');
    assert.equal(panel.length, 1, slug);
    assert.equal($('#getting-around > .plan-grid, #getting-around > style').length, 0, slug);
    assert.deepEqual(panel.find('.tt-route li > strong').map((_, element) => $(element).text()).get(),
      transportLegs[slug].map(([, label]) => label), slug);
    assert.deepEqual(panel.find('.tt-bar .seg').map((_, element) =>
      Number($(element).attr('data-minutes')) || 0).get(),
    transportLegs[slug].map(([, , minutes]) => minutes ?? 0), slug);
    assert.equal(panel.find('.plan-grid > .pcard').first().find('a').attr('href'), '#air-travel', slug);
  }
});

test('Instagram links in rendered trip pages open hashtag searches', () => {
  let checked = 0;
  for (const file of readdirSync('locations', { recursive: true }).filter(path => path.endsWith('.html'))) {
    const $ = load(readFileSync(`locations/${file}`, 'utf8'));
    $('a[href*="instagram.com"]').each((_, link) => {
      assert.match(link.attribs.href, /^https:\/\/www\.instagram\.com\/explore\/tags\/[^/?#]+\/$/, file);
      checked += 1;
    });
  }
  assert.ok(checked > 0);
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
    assert.equal($(`#risks #${id}`).length, 1, slug);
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
    const cards = $('#why-this-trip .beach-local-tip, #why-this-trip #social .pcard').filter((_, el) => /For this trip\./.test($(el).text()));
    assert.ok(cards.length >= 3, slug);
    for (const card of cards.toArray()) {
      assert.match($(card).find('p').eq(1).text(), /^For this trip\. .+/);
      assert.match($(card).find('a').first().attr('href'), /^https:\/\//);
    }
  }
});
