import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from 'cheerio';
import displayDates from '../lib/display-date.cjs';
import round2Comparison from '../../src/_data/round2Comparison.js';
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

test('Calabria joins Round 2 while Round 3 keeps the three finalists', () => {
  assert.deepEqual(roundTwo.toArray().map(slug), ['sicily-west', 'sicily-malta', 'venice-sicily', 'sicily', 'calabria-sicily']);
  assert.deepEqual($('#round-3 .sl-card').toArray().map(slug), ['sicily-west', 'sicily-malta', 'venice-sicily']);
  assert.deepEqual($('.trip-switcher a').map((_, el) => $(el).attr('href')).get(),
    ['#all-trips', '#round-1', '#round-2', '#round-3']);
  assert.equal($('.trip-switcher a[aria-current="true"]').attr('href'), '#round-3');
});

test('Calabria keeps the eight-PTO plan and a distinct gallery on every day', () => {
  const base = 'src/_data/calabria-sicily';
  const main = JSON.parse(fs.readFileSync(base + '/main.json', 'utf8'));
  const variants = JSON.parse(fs.readFileSync(base + '/variants.json', 'utf8'));
  const canonical = variants.variants.find(variant => variant.id === variants.canonicalId);
  assert.deepEqual([canonical.nights, canonical.ptoDays], [11, 8]);
  const page = load(fs.readFileSync('locations/calabria-sicily/index.html', 'utf8'));
  const days = page('#itinerary .day');
  assert.equal(days.length, 13);
  const chart = page('#getting-around .tt-bar');
  assert.deepEqual(chart.find('.seg.air b').map((_, label) => page(label).text()).get(), ['TBD', '10h25', '1h56']);
  assert.equal(chart.find('.seg.wait b').text(), '5h10');
  days.each((_, day) => assert.ok(page(day).find('.carousel img[srcset]').length >= 3));
  const tripPhotos = page('main img, .pvcar img').map((_, image) => page(image).attr('src')).get();
  const unique = new Set(tripPhotos);
  assert.ok(unique.size >= 50 && unique.size <= 75);
  assert.ok([...unique].every(src => src.startsWith('../../assets/generated/images/')));
  for (const id of ['kids-favorites', 'alternate-dates', 'regional-hazards', 'beach-guide', 'food-guide',
    'photo-guide', 'unique-experience-guide', 'instagram', 'wildfire-evidence']) {
    assert.equal(page('#' + id).length, 1, id);
  }
});

test('Rounds 2 and 3 show a full comparison for every pairing in that round', () => {
  for (const id of ['round-2', 'round-3']) {
    const round = $('#' + id);
    const selected = round.find('.sl-card').toArray().map(slug).sort();
    const expected = selected.flatMap((left, index) => selected.slice(index + 1).map(right => [left, right].join('/'))).sort();
    const comparison = round.children('details.round-2-matchups');
    assert.equal(comparison.children('summary').text(), 'The case for each choice');
    assert.equal(comparison.is('[open]'), false);
    assert.equal(comparison.prev().is('.sl-grid'), true);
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
  const { pages, scale } = round2Comparison();
  const { matchups } = JSON.parse(fs.readFileSync('src/_data/round2Decisions.json', 'utf8'));
  for (const id of selected) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('#decision-zone > #family-case').first();
    assert.equal(page('#family-case').length, 1, id);
    assert.equal(page('main > section').first().attr('id'), 'overview', id);
    assert.equal(section.find('.round-2-trip-intro > p').not('.eyebrow, .round-2-trip-facts').length, 2, id);
    assert.deepEqual(section.find('.family-case-card h3').map((_, el) => page(el).text()).get(),
      ['Pick this if…', 'Skip this if…'], id);
    const comparisons = section.find('.round-2-trip-comparisons > details');
    assert.equal(comparisons.length, selected.length - 1, id);
    const accordions = section.find('.round-2-accordion');
    assert.equal(accordions.length, selected.length, id);
    assert.equal(accordions.filter('[open]').length, 0, id);
    assert.equal(accordions.children('.round-2-accordion-body').length, accordions.length, id);
    comparisons.each((index, el) => {
      const row = page(el);
      const { left, right, dates } = pages[id][index];
      const pair = matchups.find(match => [match.left, match.right].includes(left.slug)
        && [match.left, match.right].includes(right.slug));
      assert.equal(left.slug, id);
      assert.deepEqual(row.find('summary a').map((_, link) => page(link).attr('href')).get(),
        [`../${id}/#family-case`, `../${right.slug}/#family-case`]);
      assert.equal(row.find('.round-2-cell[title]').length, 2 * dates.length);
      assert.ok(row.find('.round-2-cost').attr('style').includes(`--cap:${scale.capPosition}%`));
      const notes = row.find('.round-2-arguments p').map((_, paragraph) => page(paragraph).text()).get();
      const original = pair.left === id ? [...pair.leftCase, ...pair.rightCase] : [...pair.rightCase, ...pair.leftCase];
      assert.deepEqual(notes, original.map(paragraph => displayDates.formatDisplayDates(paragraph)));
    });
    const choices = section.children('details.round-2-trip-details').find('article');
    assert.ok(choices.length >= 4, id);
    choices.each((_, option) => {
      assert.equal(page(option).find('.round-2-arguments div p + p').length, 2, id);
    });
  }
});

test('Round 2 comparison aligns different start dates and handles ties and outbound tradeoffs', () => {
  const { pages } = round2Comparison();
  const [malta, venice, east] = pages['sicily-west'];
  assert.equal(malta.right.slug, 'sicily-malta');
  assert.deepEqual(malta.leftCells.slice(0, 2).map(cell => cell.type), ['travel', 'base']);
  assert.deepEqual(malta.rightCells.slice(0, 2).map(cell => cell.type), ['away', 'travel']);
  assert.equal(malta.leftCells[4].label, '6/12 · Trapani');
  assert.deepEqual(malta.rows.find(row => row.label === 'Nights within walking distance of sand'),
    { label: 'Nights within walking distance of sand', left: '11', right: '10', winner: 'left' });
  assert.equal(malta.rows.find(row => row.label === 'Day 1 outbound').winner, 'left');
  assert.equal(venice.rows.find(row => row.label === 'Day 1 outbound').winner, null);
  assert.ok(east.hidden.includes('Day 1 outbound'));
  assert.ok(east.hidden.includes('Nights within walking distance of sand'));
  assert.equal(east.right.sand, 11);
  assert.deepEqual(venice.right.sandStays.map(stay => [stay.name, stay.nights]),
    [['Lungomare Giardina', 2], ['Cala Petrolo', 2], ['Mura di Tramontana', 4]]);
  assert.deepEqual(east.rows.map(row => row.label), ['Family-fit score', 'Boat days']);
  assert.equal(malta.left.range.label, '$11,322–$14,662');
  assert.equal(malta.right.range.label, '$12,200–$14,860');
  assert.equal(malta.left.range, venice.left.range);
});

test('Every itinerary places its location tags in the Field guide', () => {
  const {trips, popularGroup} = instagramDestinations;
  const roundTwoSlugs = new Set(roundTwo.toArray().map(slug));
  const combos = JSON.parse(fs.readFileSync('src/_data/composer/combos.json', 'utf8'));
  for (const id of [...Object.keys(trips), ...combos.map(combo => combo.slug)]) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('#instagram');
    assert.equal(section.length, 1, id);
    assert.equal(section.closest('main').length, 1, id);
    assert.equal(section.parent().attr('id'), 'field-guide', id);
    assert.equal(page('nav.site-nav .site-nav-links a[href="#instagram"]').length, 1, id);
    assert.ok(section.find('ul.instagram-links').length > 0, id);
    const listed = section.find('a').map((_, link) => page(link).attr('href')).get();
    assert.ok(listed.length > 0, id);
    assert.equal(listed.length, new Set(listed).size, id);
    assert.ok(listed.every(link => /^https:\/\/www\.instagram\.com\/explore\/tags\/[a-z0-9]+\/$/.test(link)), id);
    if (roundTwoSlugs.has(id)) {
      const groups = section.find('.instagram-group');
      assert.equal(groups.first().find('h3').text(), popularGroup, id);
      assert.ok(groups.first().find('a').length >= 7, id);
      assert.ok(groups.slice(1).find('a').length >= 15, id);
    }
    if (id === 'short-joshua-tree') {
      const palmSprings = section.find('.instagram-group').filter((_, group) =>
        page(group).find('h3').text() === 'Palm Springs inspiration');
      assert.equal(palmSprings.find('a[href$="/palmsprings/"]').length, 1);
      assert.equal(palmSprings.find('a[href$="/palmspringsaerialtramway/"]').length, 1);
    }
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
    const booking = page('#booking .flight-booking-task');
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
      const date = day.find('summary time').attr('datetime');
      const formatted = new Intl.DateTimeFormat('en-US', {weekday:'short', month:'numeric', day:'numeric', year:'numeric', timeZone:'UTC'})
        .format(new Date(date)).replace(', ', ' · ');
      assert.equal(link.find('small').text(), formatted + ' →', href);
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
