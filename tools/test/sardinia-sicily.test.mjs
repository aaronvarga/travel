import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';

const slug = 'sardinia-sicily';
const read = file => JSON.parse(readFileSync(file, 'utf8'));

test('the Sardinia and Sicily plan separates the outbound red-eye from eleven Italy nights', () => {
  const main = read('src/_data/' + slug + '/main.json');
  const profile = read('src/_data/decisionProfile.json');
  const route = read('src/_data/' + slug + '/evidence.json').facts.find(fact => fact.id === 'route-readiness');
  assert.deepEqual(profile.tripWindows[slug], ['2027-06-09', '2027-06-21']);
  assert.deepEqual(main.scorecard.pto, { days: 8, nights: 11 });
  assert.equal(route.value.listedFamilyFareUsd, 2448 + 179 + 2629);
  const days = main.itinerary.days;
  assert.equal(days.length, 13);
  assert.match(days[0].feel, /red-eye/);
  const sleep = days.slice(1, -1).map(day => day.facts.find(fact => fact.label === 'Sleep').valueHtml.split(' · ')[0]);
  assert.deepEqual(sleep, [
    ...Array(4).fill('Santa Maria Navarrese'), 'Cagliari airport area',
    ...Array(5).fill('Ortigia'), 'Catania airport area',
  ]);
  assert.match(days[6].facts.find(fact => fact.label === 'Fly').valueHtml, /CAG 11:50 AM → CTA 1:05 PM/);
  assert.equal(route.value.homeArrivalDate, '2027-06-21');
});

test('the published trip uses the curated images across its gallery and base cards', () => {
  const plan = read('assets/img/' + slug + '/_photo-plan.json');
  const $ = load(readFileSync('locations/' + slug + '/index.html', 'utf8'));
  assert.equal(plan.bases.length, 4);
  assert.equal($('#stays .bimg').length, 4);
  assert.equal($('.pvcar .track figure').length, plan.hero.length);
  assert.equal($('#itinerary .carousel').length, Object.keys(plan.carousels).length);
  assert.equal($('#what-would-make-this-trip-easier article').length, 3);
});

test('the itinerary covers the sections and flight comparison used by its closest peers', () => {
  const $ = load(readFileSync('locations/' + slug + '/index.html', 'utf8'));
  const peers = ['sardinia-corsica', 'sicily', 'venice-sicily', 'sicily-malta'];
  for (const peer of peers) {
    const page = load(readFileSync('locations/' + peer + '/index.html', 'utf8'));
    for (const { attribs: { id } } of page('section.divider[id]').not('#tradeoffs, #wildfire-evidence').toArray()) {
      assert.equal($('section#' + id).length, 1, peer + ' section #' + id);
    }
  }
  assert.deepEqual($('#flight-alternatives li > b').map((_, el) => $(el).text()).get(), [
    'Reverse the trip order', 'Change the airports', 'Try different dates', 'Remove a flight or hotel move',
  ]);
  const gallery = new Set($('.pvcar .track img').map((_, el) => el.attribs.src).get());
  const references = $('#photo-guide .pg-gitem img').map((_, el) => el.attribs.src).get();
  assert.ok(references.length >= 40 && references.length <= 75);
  assert.equal(new Set(references).size, references.length);
  assert.match($('#photo-guide summary').text(), new RegExp(references.length + ' reference photos'));
  for (const source of references) {
    assert.ok(gallery.has(source), source);
  }
  assert.equal($('#photo-guide .pg-spot').length, 12);
  assert.equal($('#food-guide .fg-spot').length, 11);
  for (const anchor of $('nav a[href^="#"]').toArray()) {
    assert.equal($(anchor.attribs.href).length, 1, anchor.attribs.href);
  }
});
