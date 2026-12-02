import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from 'cheerio';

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

test('Round 2 contains both Sicily routes and the other family picks and Round 3 has no selections', () => {
  assert.deepEqual(roundTwo.toArray().map(slug), ['sicily-west', 'sicily-malta', 'sicily-coast-to-coast', 'venice-sicily', 'sicily']);
  assert.equal($('#round-3 .sl-card').length, 0);
  assert.match($('#round-3').text(), /No trips selected/);
  assert.deepEqual($('.trip-switcher a').map((_, el) => $(el).attr('href')).get(),
    ['#all-trips', '#round-1', '#round-2', '#round-3']);
});

test('Round 2 covers every pairing and gives each trip its own decision summary and alternatives', () => {
  const selected = roundTwo.toArray().map(slug).sort();
  const expected = selected.flatMap((left, index) => selected.slice(index + 1).map(right => [left, right].join('/'))).sort();
  const pairs = $('#round-2 .round-2-matchup');
  const actual = pairs.map((_, pair) => {
    const links = $(pair).find('h4 a').toArray();
    assert.equal(links.length, 2);
    assert.equal($(pair).find('.round-2-arguments > div > p').length, 2);
    return links.map(slug).sort().join('/');
  }).get().sort();
  assert.deepEqual(actual, expected);
  assert.equal($('#round-1 .round-2-matchups').length, 0);

  for (const id of selected) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('main > #family-case').first();
    assert.equal(page('#family-case').length, 1, id);
    assert.equal(page('main > section').not('#extend-stay').first().attr('id'), 'family-case', id);
    assert.equal(section.find('.round-2-trip-intro > p').not('.eyebrow, .round-2-trip-facts').length, 2, id);
    assert.deepEqual(section.find('.family-case-card .eyebrow').map((_, el) => page(el).text()).get(),
      ['Why you should choose this trip', 'Why you should not choose this trip'], id);
    const [comparisons, variants] = section.find('details').toArray();
    assert.equal(page(comparisons).find('.round-2-case-row').length, selected.length - 1, id);
    const choices = page(variants).find('article');
    assert.ok(choices.length >= 5, id);
    choices.each((_, option) => {
      assert.equal(page(option).find('.round-2-arguments div p + p').length, 2, id);
    });
  }
});

test('Round 1 and 2 pages list each itinerary Instagram destination once', () => {
  const selected = new Set([...roundOne.toArray(), ...roundTwo.toArray()].map(slug));
  for (const id of selected) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('#instagram');
    assert.equal(section.length, 1, id);
    assert.equal(section.closest('main').length, 1, id);
    assert.equal(page('nav.site-nav .site-nav-links a[href="#instagram"]').length, 1, id);
    assert.equal(section.find('ul.instagram-links').length, 1, id);
    const listed = section.find('a').map((_, link) => page(link).attr('href')).get();
    assert.ok(listed.length > 0, id);
    assert.equal(listed.length, new Set(listed).size, id);
    section.remove();
    const destinations = page('body a[href*="instagram.com/"]').map((_, link) => {
      const { pathname } = new URL(page(link).attr('href'));
      return 'https://www.instagram.com' + pathname.replace(/\/+$/, '') + '/';
    }).get();
    assert.deepEqual(new Set(listed), new Set(destinations), id);
  }
  const malta = load(fs.readFileSync('locations/sicily-malta/index.html', 'utf8'));
  assert.equal(malta('#instagram a[href$="/bluelagoonmalta/"]').text(), 'Blue Lagoon');
  const other = load(fs.readFileSync('locations/albania/index.html', 'utf8'));
  assert.equal(other('#instagram').length, 0);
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
    assert.equal(section.nextAll('section[id]').first().attr('id'), 'calendar', href);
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
    assert.deepEqual(alternative.find('li > b').map((_, el) => page(el).text()).get(), headings, slug(card));
    for (const group of alternative.find('li').toArray()) {
      assert.match(page(group).find('a').first().attr('href'), /^https:\/\/www\.google\.com\/travel\/flights\/search\?/);
    }
  }
});
