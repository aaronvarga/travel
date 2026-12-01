import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from 'cheerio';

const $ = load(fs.readFileSync('index.html', 'utf8'));
const full = $('#trips > .sl-grid').first().children('.sl-card');
const shortlist = $('#family-shortlist .sl-card');
const slug = el => $(el).attr('href').match(/locations\/([^/]+)\//)[1];

test('shortlist uses the full trip card markup and canonical order', () => {
  const selected = shortlist.toArray().map(slug);
  const ranked = selected.filter(id => id !== 'short-sicily');
  assert.deepEqual(ranked, full.toArray().map(slug).filter(id => selected.includes(id)));
  assert.equal(selected.includes('switzerland-sicily'), false);
  assert.equal(new Set(selected).size, selected.length);
  for (const card of shortlist.toArray().filter(el => slug(el) !== 'short-sicily')) {
    const original = full.toArray().find(el => slug(el) === slug(card));
    const copy = $(card).clone().removeAttr('data-shortlisted-trip');
    const counterpart = $(original).clone();
    // Only the first page image is eager; both copies retain the same card content.
    for (const node of [copy, counterpart]) node.find('img').removeAttr('loading').removeAttr('fetchpriority');
    assert.equal($.html(copy), $.html(counterpart), slug(card));
  }
});

test('the one-week Sicily option stays visible with its separate short-trip rank', () => {
  const card = shortlist.filter('[href="locations/short-sicily/index.html"]');
  assert.equal(card.length, 1);
  assert.match(card.find('.sl-rank').text(), /^S\d+$/);
  assert.equal(card.find('.sl-meter').length, 1);
  assert.equal(slug(shortlist.last()), 'short-sicily');
});

test('shortlist cards show the same flight booking decision as their itinerary', () => {
  for (const card of shortlist.toArray()) {
    const status = $(card).find('.sl-booking').text().trim();
    const page = load(fs.readFileSync($(card).attr('href'), 'utf8'));
    const booking = page('#recommendation-readiness .evidence-summary-grid article').eq(1);
    assert.ok(status, slug(card));
    assert.equal(status, booking.find('strong').text().trim(), slug(card));
  }
});

test('every full shortlist page compares the same four flight alternatives', () => {
  const headings = [
    'Reverse the trip order',
    'Change the airports',
    'Try different dates',
    'Remove a flight or hotel move',
  ];
  for (const card of shortlist.toArray().filter(el => slug(el) !== 'short-sicily')) {
    const page = load(fs.readFileSync($(card).attr('href'), 'utf8'));
    const alternative = page('#air-travel #flight-alternatives');
    assert.equal(alternative.length, 1, slug(card));
    assert.deepEqual(alternative.find('li > b').map((_, el) => page(el).text()).get(), headings, slug(card));
    for (const group of alternative.find('li').toArray()) {
      assert.match(page(group).find('a').first().attr('href'), /^https:\/\/www\.google\.com\/travel\/flights\/search\?/);
    }
  }
});
