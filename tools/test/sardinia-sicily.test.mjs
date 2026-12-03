import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';

const slug = 'sardinia-sicily';
const read = file => JSON.parse(readFileSync(file, 'utf8'));

test('the Sardinia and Sicily plan fits ten nights within eight PTO days', () => {
  const main = read('src/_data/' + slug + '/main.json');
  const profile = read('src/_data/decisionProfile.json');
  const route = read('src/_data/' + slug + '/evidence.json').facts.find(fact => fact.id === 'route-readiness');
  assert.deepEqual(profile.tripWindows[slug], ['2027-06-09', '2027-06-20']);
  assert.deepEqual(main.scorecard.pto, { days: 7, nights: 10 });
  assert.equal(route.value.listedFamilyFareUsd, 2448 + 582 + 2821);
  const days = main.itinerary.days;
  assert.equal(days.length, 12);
  assert.match(days[0].feel, /red-eye/);
  const sleep = days.slice(1, -1).map(day => day.facts.find(fact => fact.label === 'Sleep').valueHtml.split(' · ')[0]);
  assert.deepEqual(sleep, [
    ...Array(5).fill('Palau'), ...Array(4).fill('Trapani'), 'Palermo',
  ]);
  assert.match(days[6].facts.find(fact => fact.label === 'Fly').valueHtml, /OLB 12:50 PM → FCO → PMO 5:10 PM/);
  assert.equal(route.value.homeArrivalDate, '2027-06-20');
  assert.equal(route.value.protectionVerified, false);
  const variants = read('src/_data/' + slug + '/variants.json');
  assert.equal(variants.historicalVariantIds.includes('canonical'), true);
  assert.equal(variants.variants.find(variant => variant.id === variants.canonicalId).nights, 10);
});

test('the published trip uses the curated images across its gallery and base cards', () => {
  const plan = read('assets/img/' + slug + '/_photo-plan.json');
  const $ = load(readFileSync('locations/' + slug + '/index.html', 'utf8'));
  assert.equal(plan.bases.length, 3);
  assert.equal($('#stays .stay-area').length, 3);
  assert.equal($('.pvcar .track figure').length, 1);
  assert.equal($('#itinerary .carousel').length, Object.keys(plan.carousels).length);
  assert.equal($('#itinerary .day').has('.carousel').length, 10);
  const photos = $('.pvcar .track img, #itinerary .track img, #stays .bimg, #photo-guide .pg-gitem img');
  assert.ok(photos.length >= 50);
  assert.equal(new Set(photos.map((_, image) => image.attribs.src).get()).size, photos.length);
  assert.equal($('#what-would-make-this-trip-easier article').length, 3);
});

test('the itinerary covers the sections and flight comparison used by its closest peers', () => {
  const $ = load(readFileSync('locations/' + slug + '/index.html', 'utf8'));
  const peers = ['sardinia-corsica', 'sicily', 'venice-sicily', 'sicily-malta'];
  for (const peer of peers) {
    const page = load(readFileSync('locations/' + peer + '/index.html', 'utf8'));
    for (const { attribs: { id } } of page('section.divider[id]').not('#tradeoffs, #wildfire-evidence').toArray()) {
      if (!['social','planning-variants','alternate-dates'].includes(id)) assert.equal($('section#' + id).length, 1, peer + ' section #' + id);
    }
  }
  assert.deepEqual($('#flight-alternatives li > b').map((_, el) => $(el).text()).get(), [
    'Reverse the trip order', 'Change the airports', 'Try different dates', 'Remove a flight or hotel move',
  ]);
  const gallery = new Set($('.pvcar .track img, #itinerary .track img, #stays img').map((_, el) => el.attribs.src).get());
  const references = $('#photo-guide .pg-gitem img').map((_, el) => el.attribs.src).get();
  assert.ok(references.length > 0 && references.length <= 75);
  assert.equal(new Set(references).size, references.length);
  for (const source of references) {
    assert.ok(!gallery.has(source), source);
  }
  assert.equal($('#photo-guide .pcard').length, 3);
  assert.equal($('#food-guide .pcard').length, 3);
  for (const anchor of $('nav a[href^="#"]').toArray()) {
    assert.equal($(anchor.attribs.href).length, 1, anchor.attribs.href);
  }
});
