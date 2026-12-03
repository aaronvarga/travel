import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import test from 'node:test';

const page = (slug) => load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
const sectionIds = ($) => $('section[id]').not('#planning-variants, #social').map((_, element) => element.attribs.id).get().sort();

test('Sicily West Coast has full itinerary sections and both detail guides', () => {
  const $ = page('sicily-west');
  assert.deepEqual(sectionIds($), [...sectionIds(page('sicily')), 'wildfire-evidence'].sort());
  assert.deepEqual($('#stays .pcard h4').map((_, element) => $(element).text()).get(), [
    'Castellammare del Golfo · 3 nights', 'Trapani · 5 nights', 'Cefalù · 3 nights',
  ]);
  assert.equal($('#booking + #field-guide').length, 1);
  assert.equal($('#photo-guide .pg-spot').length, 11);
  assert.equal($('#photo-guide .pg-spot').has('.pg-map').length, 11);
  assert.ok($('#food-guide .food-option').length >= 15);
  assert.equal($('#food-guide .food-option').has('.food-map, .food-reviews').length, $('#food-guide .food-option').length);
  const destinationCards = $('#itinerary .spot').has('.spot-map');
  assert.equal(destinationCards.length, 10);
  assert.equal($('#day5 > summary.day-row').length, 1);
  assert.equal($('#day5 .spot > .carousel + .spot-grid > .spot-map').length, 1);
  assert.equal(destinationCards.has('.explore a.xi[href^="https://www.instagram.com/explore/tags/"]').length, destinationCards.length);
  assert.equal($('#west-favignana').closest('.spot').find('a.xi').first().attr('href'), 'https://www.instagram.com/explore/tags/favignana/');
  const mapScript = $('script').filter((_, script) => $(script).text().includes('window.__MAP_POINTS__=')).text();
  const mapPoints = JSON.parse(mapScript.match(/window\.__MAP_POINTS__=(\[[^\n]+?\]);/)[1]);
  assert.deepEqual([...new Set(mapPoints.map(point => point.r))], ['airport', 'gulf', 'west', 'cefalu']);
  const itinerary = $('main').clone();
  itinerary.find('.round-2-trip-comparisons').remove();
  assert.doesNotMatch(mapScript + itinerary.text(), /Giardini Naxos|Taormina|Rifugio Sapienza|Mount Etna|Isola Bella/i);
});

test('Sicily West Coast exposes 50–75 distinct self-hosted photos', () => {
  const $ = page('sicily-west');
  const images = (selector) => $(selector).map((_, element) => element.attribs.src).get();
  const gallery = images('.pvcar .track img, #itinerary .carousel .track img, #stays img, #photo-guide .pg-gitem img');
  const guidePhotos = images('#photo-guide img[src^="../../assets/"]');
  const plan = JSON.parse(readFileSync('assets/img/sicily-west/_photo-plan.json', 'utf8'));
  const files = Object.values(plan.carousels).flat().map(({src}) => src.slice(6));
  const hashes = files.map(file => createHash('sha256').update(readFileSync(file)).digest('hex'));

  assert.ok(gallery.length >= 50 && gallery.length <= 75);
  assert.equal(new Set(hashes).size, files.length);
  assert.equal(new Set(gallery).size, gallery.length);
  const days = $('#itinerary .days > .day').toArray();
  assert.equal(days.length, 13);
  for (const day of days) {
    if (!['day8','day12'].includes(day.attribs.id)) assert.ok($(day).find('.carousel .track img').length >= 3, day.attribs.id);
  }
  assert.equal($('#day8 .travel-note a[href="#day7"]').length, 1);
  assert.ok($('#day1 #west-gulf .track img').length >= 4);
  assert.ok($('#day9 #west-cefalu-arrival .track img').length >= 4);
  assert.doesNotMatch($('#itinerary').text(), /Etna|Taormina|Giardini Naxos/);
  assert.equal($('#tripmap [data-region="naxos"], #map [data-region="naxos"]').length, 0);
  for (const src of guidePhotos) assert.ok(gallery.includes(src), src);
  for (const src of gallery) {
    assert.match(src, /^\.\.\/\.\.\/assets\/generated\/images\//);
    assert.ok(existsSync(src.slice(6)), src);
  }
});
