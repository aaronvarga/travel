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

test('Mallorca is in both shortlists and Calabria is in Round 2', () => {
  assert.deepEqual(roundTwo.toArray().map(slug), ['sicily-west', 'sicily-malta', 'mallorca-sicily', 'venice-sicily', 'sicily', 'calabria-sicily']);
  assert.deepEqual($('#round-3 .sl-card').toArray().map(slug), ['sicily-west', 'sicily-malta', 'mallorca-sicily', 'venice-sicily']);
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

test('Mallorca and western Sicily keep the dated flights, guide coverage and 7-PTO route', () => {
  const slug = 'mallorca-sicily';
  const main = JSON.parse(fs.readFileSync(`src/_data/${slug}/main.json`, 'utf8'));
  const research = JSON.parse(fs.readFileSync(`src/_data/${slug}/flightReview.json`, 'utf8'));
  const [selected, ...alternates] = research.routes;
  assert.deepEqual(main.scorecard.pto, {days: 8, nights: 11});
  assert.deepEqual(selected.nightsMallorcaSicily, [5, 6]);
  assert.deepEqual(selected.journeys.map(journey => journey.legs.length), [2, 1, 2]);
  assert.deepEqual(selected.journeys.map(({date, airline, connection}) => [date, airline, connection]), [
    ['2027-06-29', 'United', 'EWR 2h 46m'], ['2027-07-05', 'easyJet', 'Nonstop'], ['2027-07-11', 'British Airways', 'LHR 1h 50m'],
  ]);
  assert.equal(selected.journeys[0].legs[0].departLocal, '12:00');
  assert.equal(selected.journeys.reduce((fare, journey) => fare + journey.familyFareUsd, 0), 6293);
  assert.ok(alternates.every(option => option.pto <= 8));
  const page = load(fs.readFileSync(`locations/${slug}/index.html`, 'utf8'));
  assert.equal(page('#itinerary .day').length, 13);
  assert.match(page('#day-llombards .day-secondary').text(), /What to expect.*S’Amarador/s);
  assert.match(page('#alternate-dates').text(), /\$6,078.*\$6,609/s);
  assert.deepEqual(page('#day3-alternatives').parent().find('li strong').map((_, el) => page(el).text()).get(), [
    'Sa Calobra and Torrent de Pareis instead of Sóller', 'Drive straight to Port de Sóller',
  ]);
  assert.match(page('#day3 h3').text(), /Deià.*Sóller.*Fornalutx/);
  assert.match(page('#day4 h3').text(), /Formentor.*Pollença/);
  assert.match(page('#day4 .day-alternatives').text(), /Cala Molins.*Cala Agulla.*Campanet.*S’Amarador/s);
  assert.equal(page('#beach-playadeformentor .field-day-link').text(), 'Day 5');
  assert.equal(page('#beach-calamolins .field-day-link').text(), 'Day 5 option');
  assert.equal(page('#kids-favorites').next().attr('id'), 'instagram');
  for (const tag of ['deia', 'soller', 'portdesoller', 'tramdesoller', 'fornalutx', 'miradordescolomer', 'playadeformentor', 'calallombards', 'santanyi']) {
    const chip = page(`#instagram a[href$="/${tag}/"]`);
    assert.equal(chip.find('.instagram-visit-dot').length, 1, tag);
    assert.match(chip.attr('aria-label'), /on the itinerary/);
  }
  for (const tag of ['calamolins', 'samarador', 'palmademallorca', 'salinedimarsala']) {
    const chip = page(`#instagram a[href$="/${tag}/"]`);
    assert.equal(chip.length, 1, tag);
    assert.equal(chip.find('.instagram-visit-dot').length, 0, tag);
  }
  page('#itinerary .day').each((_, day) => {
    const grid = page(day).find('.spot');
    const label = day.attribs.id;
    assert.equal(grid.length, 1, label);
    assert.equal(grid.find('.day-secondary .kv,.day-callouts .callout').length, 4, label);
    assert.ok(grid.find('.resto li a').length, label);
    assert.ok(grid.find('.bloglinks a').length, label);
    assert.equal(grid.find('.spot-map iframe[loading="lazy"]').length, 1, label);
    assert.equal(grid.find('.spot-map a.gmap-btn').length, 1, label);
  });
  assert.match(page('#beach-guide').text(), /Cala Molins.*Cala Mesquida/s);
  assert.match(page('#unique-experience-guide').text(), /125–145 cm/);
  assert.equal(page('#unique-experience-guide iframe').length, 8);
  for (const id of ['alternate-dates', 'kids-favorites', 'photo-guide', 'food-guide', 'instagram', 'wildfire-evidence']) {
    assert.equal(page('#' + id).length, 1, id);
  }
  const images = new Set(page('main img, .pvcar img').map((_,image) => page(image).attr('src')).get());
  assert.ok(images.size >= 96);
  assert.ok([...images].every(src => src.startsWith('../../assets/generated/images/')));
  const plan = JSON.parse(fs.readFileSync('assets/img/mallorca-sicily/_photo-plan.json', 'utf8'));
  const mallorcaDays = ['preview', 'arrival', 'llombards', 'alcudia', 'soller', 'pollenca'];
  for (const [key, photos] of Object.entries(plan.carousels)) {
    const day = page(`#mallorca-sicily-${key}`);
    const count = day.find('img[srcset]').length;
    assert.ok(count >= 8 && count <= 10, `${key}: ${count} photos`);
    const thumbs = day.find('.dots button');
    assert.equal(thumbs.length, count, key);
    assert.match(thumbs.first().attr('aria-label'), new RegExp('^Photo 1 of ' + count + ': '), key);
    assert.equal(thumbs.filter('[aria-pressed="true"]').length, 1, key);
    if (mallorcaDays.includes(key)) {
      assert.ok(photos.every(photo => !/\/(?:sicily[^/]*|(?:[^/]*-)?sicily(?:-[^/]*)?)\//.test(photo.src.replace('/mallorca-sicily/', '/mallorca/'))), key);
    }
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
      const { left, right, dates, groups } = pages[id][index];
      const pair = matchups.find(match => [match.left, match.right].includes(left.slug)
        && [match.left, match.right].includes(right.slug));
      assert.equal(left.slug, id);
      assert.deepEqual(row.find('summary a').map((_, link) => page(link).attr('href')).get(),
        [`../${id}/#family-case`, `../${right.slug}/#family-case`]);
      assert.equal(row.find('.round-2-cell[title]').length, 2 * dates.length);
      assert.deepEqual(row.find('.round-2-measure-group th').map((_, heading) => page(heading).text()).get(), groups.map(group => group.label));
      assert.equal(row.find('.round-2-differences th[scope="row"]').length, groups.flatMap(group => group.rows).length);
      assert.ok(row.find('.round-2-measure-sources a').length >= 4);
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
  const measure = (pair, label) => pair.groups.flatMap(group => group.rows).find(row => row.label === label);
  assert.equal(malta.right.slug, 'sicily-malta');
  assert.deepEqual(malta.leftCells.slice(0, 2).map(cell => cell.type), ['travel', 'base']);
  assert.deepEqual(malta.rightCells.slice(0, 2).map(cell => cell.type), ['away', 'travel']);
  assert.equal(malta.leftCells[4].label, '6/12 · Trapani');
  assert.deepEqual(measure(malta, 'Nights within walking distance of sand'),
    { label: 'Nights within walking distance of sand', left: '11', right: '10', winner: 'left' });
  assert.equal(measure(malta, 'Day 1 outbound').winner, 'left');
  assert.equal(measure(venice, 'Day 1 outbound').winner, null);
  assert.equal(measure(east, 'Day 1 outbound').winner, null);
  const eastSand = measure(east, 'Nights within walking distance of sand');
  assert.equal(eastSand.left, eastSand.right);
  assert.equal(eastSand.winner, null);
  assert.equal(east.right.sand, 11);
  assert.deepEqual(venice.right.sandStays.map(stay => [stay.name, stay.nights]),
    [['Lungomare Giardina', 2], ['Cala Petrolo', 2], ['Mura di Tramontana', 4]]);
  const mallorca = pages['mallorca-sicily'].find(pair => pair.right.slug === 'venice-sicily');
  assert.equal(measure(mallorca, 'Beach and swim days in the main plan').left, '6');
  assert.match(measure(mallorca, 'Distinct beaches and swim spots').left, /^5 \(Cala Llombards/);
  assert.match(measure(mallorca, 'Day 1 outbound').left, /2h46 at EWR/);
  assert.equal(measure(mallorca, 'Estimated total for four').winner, 'left');
  assert.equal(measure(mallorca, 'Recorded airfare for four').winner, 'right');
  assert.equal(measure(mallorca, 'Typical water temperatures').winner, 'left');
  assert.equal(measure(mallorca, 'Distinct beaches and swim spots').winner, 'left');
  assert.equal(measure(mallorca, 'Hikes and nature outings in the main plan').winner, 'left');
  assert.equal(measure(mallorca, 'First airport-to-lodging transfer').winner, null);
  assert.equal(measure(east, 'Typical water temperatures').winner, null);
  assert.equal(measure(malta, 'Driving time and scope').winner, null);
  const calabria = pages['mallorca-sicily'].find(pair => pair.right.slug === 'calabria-sicily');
  assert.equal(measure(calabria, 'Recorded airfare for four').right, 'Complete fare pending');
  assert.equal(measure(calabria, 'Recorded airfare for four').winner, null);
  assert.equal(malta.left.range.label, '$11,322–$14,662');
  assert.equal(malta.right.range.label, '$12,200–$14,860');
  assert.equal(malta.left.range, venice.left.range);
});

test('Every itinerary shows Instagram below Kids’ Top 8 or the trip overview', () => {
  const {trips, popularGroup} = instagramDestinations;
  const roundTwoSlugs = new Set(roundTwo.toArray().map(slug));
  const combos = JSON.parse(fs.readFileSync('src/_data/composer/combos.json', 'utf8'));
  for (const id of [...Object.keys(trips), ...combos.map(combo => combo.slug)]) {
    const page = load(fs.readFileSync(`locations/${id}/index.html`, 'utf8'));
    const section = page('#instagram');
    assert.equal(section.length, 1, id);
    assert.ok(section.hasClass('instagram-discovery'), id);
    assert.equal(section.children('ol.instagram-groups').length, 1, id);
    assert.equal(page('link[rel="stylesheet"][href*="/trip-discovery.css"]').length, 1, id);
    assert.equal(section.closest('main').length, 1, id);
    assert.equal(section.parent().is('main'), true, id);
    const anchor = page('#kids-favorites').length ? 'kids-favorites' : 'overview';
    assert.equal(section.prev().attr('id'), anchor, id);
    assert.equal(section.attr('role'), undefined, id);
    assert.equal(page('nav.site-nav .site-nav-links a[href="#instagram"]').length, 1, id);
    assert.equal(page('nav.site-nav a[href="#instagram"]').prev('a').attr('href'), '#' + anchor, id);
    assert.ok(section.find('ul.instagram-links').length > 0, id);
    const listed = section.find('a').map((_, link) => page(link).attr('href')).get();
    assert.ok(listed.length > 0, id);
    assert.equal(listed.length, new Set(listed).size, id);
    assert.ok(listed.every(link => /^https:\/\/www\.instagram\.com\/(explore\/tags\/[a-z0-9]+|popular\/[a-z0-9-]+)\/$/.test(link)), id);
    assert.equal(section.find('.instagram-visit-legend').length, 1, id);
    assert.ok(section.find('.instagram-links .instagram-visit-dot').length > 0, id);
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
      assert.equal(palmSprings.find('.instagram-visit-dot').length, 0);
      assert.equal(section.find('a[href$="/arch-rock-joshua-tree/"] .instagram-visit-dot').length, 1);
      const capRock = section.find('a[href$="/cap-rock-joshua-tree/"]');
      assert.equal(capRock.text(), 'Cap Rock');
      assert.equal(capRock.find('.instagram-visit-dot').length, 0);
      assert.equal(page('#photo-guide a[href$="/cap-rock-joshua-tree/"]').length, 1);
      assert.equal(page('#itinerary a[href$="/arch-rock-joshua-tree/"]').length, 1);
    }
  }
  const malta = load(fs.readFileSync('locations/sicily-malta/index.html', 'utf8'));
  assert.match(malta('#instagram a[href$="/bluelagoonmalta/"]').text(), /^Blue Lagoon/);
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
    assert.equal(section.next('section').attr('id'), 'instagram', href);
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
