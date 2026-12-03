import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from 'cheerio';
import instagramDestinations from '../../tools/lib/instagram-destinations.cjs';

const $ = load(fs.readFileSync('index.html', 'utf8'));
const full = $('#trips > .sl-grid').first().children('.sl-card');
const roundOne = $('#round-1 .sl-card');
const roundTwo = $('#round-2 .sl-card');
const slug = el => $(el).attr('href').match(/locations\/([^/]+)\//)[1];

test('Round 1 uses the full trip card markup and canonical order', () => {
  const selected = roundOne.toArray().map(slug);
  const ranked = selected.filter(id => id !== 'short-sicily');
  assert.deepEqual(ranked, full.toArray().map(slug).filter(id => selected.includes(id)));
  assert.equal(selected.includes('switzerland-sicily'), false);
  assert.ok(selected.includes('sicily-coast-to-coast'));
  assert.equal(new Set(selected).size, selected.length);
  for (const card of roundOne.toArray().filter(el => slug(el) !== 'short-sicily')) {
    const original = full.toArray().find(el => slug(el) === slug(card));
    const copy = $(card).clone();
    const counterpart = $(original).clone();
    // Only the first page image is eager; both copies retain the same card content.
    for (const node of [copy, counterpart]) node.find('img').removeAttr('loading').removeAttr('fetchpriority');
    assert.equal($.html(copy), $.html(counterpart), slug(card));
  }
});

test('Round 2 excludes Coast to Coast and Round 3 contains the three finalists', () => {
  assert.deepEqual(roundTwo.toArray().map(slug), ['sicily-west', 'sicily-malta', 'venice-sicily', 'sicily']);
  assert.deepEqual($('#round-3 .sl-card').toArray().map(slug), ['sicily-west', 'sicily-malta', 'venice-sicily']);
  assert.deepEqual($('.trip-switcher a').map((_, el) => $(el).attr('href')).get(),
    ['#all-trips', '#round-1', '#round-2', '#round-3']);
});

test('Rounds 2 and 3 show a full comparison for every pairing in that round', () => {
  for (const id of ['round-2', 'round-3']) {
    const round = $('#' + id);
    const selected = round.find('.sl-card').toArray().map(slug).sort();
    const expected = selected.flatMap((left, index) => selected.slice(index + 1).map(right => [left, right].join('/'))).sort();
    assert.equal(round.find('.round-2-matchups h3').text(), 'The case for each choice');
    assert.equal(round.find('.round-2-matchups').attr('aria-labelledby'), id + '-comparison-title');
    const actual = round.find('.round-2-matchup').map((_, pair) => {
      const links = $(pair).find('h4 a').toArray();
      assert.equal(links.length, 2);
      const pitches = $(pair).find('.round-2-arguments > div');
      assert.equal(pitches.length, 2);
      pitches.each((_, pitch) => {
        const paragraphs = $(pitch).children('p').map((_, paragraph) => $(paragraph).text()).get();
        assert.equal(paragraphs.length, 2);
        assert.ok(paragraphs.join(' ').split(/\s+/).length >= 80);
      });
      return links.map(slug).sort().join('/');
    }).get().sort();
    assert.deepEqual(actual, expected);
  }
  assert.equal($('#round-1 .round-2-matchups').length, 0);
});

test('Round 2 trips have their own decision summary and alternatives', () => {
  const selected = roundTwo.toArray().map(slug);
  for (const id of selected) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('#decision-zone > #family-case').first();
    assert.equal(page('#family-case').length, 1, id);
    assert.equal(page('main > section').first().attr('id'), 'overview', id);
    assert.equal(section.find('.round-2-trip-intro > p').not('.eyebrow, .round-2-trip-facts').length, 2, id);
    assert.deepEqual(section.find('.family-case-card .eyebrow').map((_, el) => page(el).text()).get(),
      ['Why you should choose this trip', 'Why you should not choose this trip'], id);
    const [comparisons, variants] = section.find('details').toArray();
    assert.equal(page(comparisons).find('.round-2-case-row').length, selected.length - 1, id);
    const choices = page(variants).find('article');
    assert.ok(choices.length >= 4, id);
    choices.each((_, option) => {
      assert.equal(page(option).find('.round-2-arguments div p + p').length, 2, id);
    });
  }
});

test('Every itinerary groups location tags before its calendar or day plan', () => {
  const {trips} = instagramDestinations;
  const combos = JSON.parse(fs.readFileSync('src/_data/composer/combos.json', 'utf8'));
  for (const id of [...Object.keys(trips), ...combos.map(combo => combo.slug)]) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('#instagram');
    assert.equal(section.length, 1, id);
    assert.equal(section.closest('main').length, 1, id);
    assert.equal(section.next().attr('id'), page('#calendar').length ? 'calendar' : 'itinerary', id);
    assert.equal(page('nav.site-nav .site-nav-links a[href="#instagram"]').length, 1, id);
    assert.ok(section.find('ul.instagram-links').length > 0, id);
    const listed = section.find('a').map((_, link) => page(link).attr('href')).get();
    assert.ok(listed.length > 0, id);
    assert.equal(listed.length, new Set(listed).size, id);
    assert.ok(listed.every(link => /^https:\/\/www\.instagram\.com\/explore\/tags\/[a-z0-9]+\/$/.test(link)), id);
  }
  const malta = load(fs.readFileSync('locations/sicily-malta/index.html', 'utf8'));
  assert.equal(malta('#instagram a[href$="/bluelagoonmalta/"] span').first().text(), 'Blue Lagoon');
});

test('the one-week Sicily option stays visible with its separate short-trip rank', () => {
  const card = roundOne.filter('[href="locations/short-sicily/index.html"]');
  assert.equal(card.length, 1);
  assert.match(card.find('.sl-rank').text(), /^S\d+$/);
  assert.equal(card.find('.sl-meter').length, 1);
  assert.equal(slug(roundOne.last()), 'short-sicily');
});

test('round cards show the same flight booking decision as their itinerary', () => {
  for (const card of [...roundOne.toArray(), ...roundTwo.toArray()]) {
    const status = $(card).find('.sl-booking').text().trim();
    const page = load(fs.readFileSync($(card).attr('href'), 'utf8'));
    const booking = page('#recommendation-readiness .evidence-summary-grid article').eq(1);
    assert.ok(status, slug(card));
    assert.equal(status, booking.find('strong').text().trim(), slug(card));
  }
});

test('each shortlisted trip uses the same ranked top eight with dated links', () => {
  const pages = new Set([...roundOne.toArray(), ...roundTwo.toArray()].map(card => $(card).attr('href')));
  for (const href of pages) {
    const page = load(fs.readFileSync(href, 'utf8'));
    const section = page('#kids-favorites');
    assert.equal(section.length, 1, href);
    assert.equal(section.find('h2').text(), 'Top 8 for ages 13 & 8', href);
    assert.equal(section.nextAll('section[id]').first().attr('id'), 'why-this-trip', href);
    assert.equal(page('.site-nav a[href="#kids-favorites"]').length, 1, href);
    const links = section.find('ol > li > a.kids-favorite-link[href^="#day"]').toArray();
    assert.equal(links.length, 8, href);
    for (const [index, element] of links.entries()) {
      const link = page(element);
      const day = page(link.attr('href'));
      assert.equal(day.length, 1, href);
      assert.equal(link.find('span[aria-hidden]').text(), String(index + 1), href);
      const dayDate = day.find('.eyebrow').first().text().replace(/^([A-Za-z]{3}),\s*/, '$1 · ')
        .split(' · ').slice(0, 2).join(' · ');
      assert.equal(link.find('small').text(), dayDate + ' →', href);
    }
  }
});

test('every full Round 1 page compares the same four flight alternatives', () => {
  const headings = [
    'Reverse the trip order',
    'Change the airports',
    'Try different dates',
    'Remove a flight or hotel move',
  ];
  for (const card of roundOne.toArray().filter(el => slug(el) !== 'short-sicily')) {
    const page = load(fs.readFileSync($(card).attr('href'), 'utf8'));
    const alternative = page('#air-travel #flight-alternatives');
    assert.equal(alternative.length, 1, slug(card));
    if (slug(card) === 'sicily-coast-to-coast') {
      assert.ok(alternative.find('tbody tr').length >= 4);
      continue;
    }
    assert.deepEqual(alternative.find('li > b').map((_, el) => page(el).text()).get(), headings, slug(card));
    for (const group of alternative.find('li').toArray()) {
      assert.match(page(group).find('a').first().attr('href'), /^https:\/\/www\.google\.com\/travel\/flights\/search\?/);
    }
  }
});
