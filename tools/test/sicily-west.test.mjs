import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import test from 'node:test';

const page = (slug) => load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
const sectionIds = ($) => $('section[id]').map((_, element) => element.attribs.id).get().sort();

test('Sicily West Coast has full itinerary sections and both detail guides', () => {
  const $ = page('sicily-west');
  assert.deepEqual(sectionIds($), [...sectionIds(page('sicily')), 'wildfire-evidence'].sort());
  assert.equal($('#stays img.bimg').length, 4);
  assert.equal($('nav a[href="#photo-guide"]').length, 1);
  assert.equal($('nav a[href="#food-guide"]').length, 1);
  assert.equal($('#photo-guide .pg-spot').length, 15);
  assert.equal($('#photo-guide .pg-spot').has('.pg-map').length, 15);
  assert.equal($('#food-guide .fg-spot').length, 13);
  assert.equal($('#food-guide .fg-spot').has('.fg-web').length, 13);
  const destinationCards = $('#itinerary .spot').has('.spot-map');
  assert.equal(destinationCards.length, 12);
  assert.equal(destinationCards.has('.explore a.xi[href^="https://www.instagram.com/explore/tags/"]').length, destinationCards.length);
  assert.equal($('#west-favignana').closest('.spot').find('a.xi').first().attr('href'), 'https://www.instagram.com/explore/tags/favignana/');
});

test('Sicily West Coast exposes 50–75 distinct self-hosted photos', () => {
  const $ = page('sicily-west');
  const images = (selector) => $(selector).map((_, element) => element.attribs.src).get();
  const gallery = images('.pvcar .track img');
  const dayPhotos = images('#itinerary .carousel .track img');
  const guidePhotos = images('#photo-guide img[src^="../../assets/"]');
  const plan = JSON.parse(readFileSync('assets/img/sicily-west/_photo-plan.json', 'utf8'));
  const files = Object.values(plan.carousels).flat().map(({file}) => file);
  const hashes = files.map(file => createHash('sha256').update(readFileSync(`assets/img/sicily-west/${file}`)).digest('hex'));

  assert.ok(gallery.length >= 50 && gallery.length <= 75);
  assert.equal(new Set(hashes).size, files.length);
  assert.equal(gallery.length, files.length);
  assert.equal(new Set(gallery).size, gallery.length);
  assert.deepEqual(new Set(gallery), new Set(dayPhotos));
  const days = $('#itinerary .days > .day').toArray();
  assert.equal(days.length, 13);
  for (const day of days) {
    assert.ok($(day).find('.carousel .track img').length >= 4, day.attribs.id);
  }
  assert.equal($('#day1 #west-naxos .track img').length, 5);
  assert.equal($('#day4 #west-cefalu-arrival .track img').length, 5);
  for (const src of guidePhotos) assert.ok(gallery.includes(src), src);
  for (const src of gallery) {
    assert.match(src, /^\.\.\/\.\.\/assets\/generated\/images\/sicily-west\//);
    assert.ok(existsSync(src.slice(6)), src);
  }
});
