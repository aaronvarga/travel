import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { ptoDays } from '../composer/estimate-scorecard.mjs';

const require = createRequire(import.meta.url);
const rounds = require('../../src/_data/familyRounds.js')();
const slugs = new Set(rounds.slice(0, 2).flatMap(round => round.trips.map(trip => trip.slug)));
const roundThreeSlugs = new Set(rounds[2].slugs);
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
      'overview','kids-favorites','instagram','calendar','itinerary','stays','getting-around',
      'decision-zone','booking','field-guide','appendix',
    ], slug);
    assert.equal($('#overview #map').length, 1, slug);
    const alternateDatesCount = roundThreeSlugs.has(slug) || ['calabria-sicily', 'mallorca-sicily'].includes(slug) ? 1 : 0;
    assert.equal($('#decision-zone > #alternate-dates').length, alternateDatesCount, slug);
    assert.equal($('nav.site-nav a[href="#alternate-dates"]').length, alternateDatesCount, slug);
    assert.equal($('#overview .trip-route-bases li').length, logisticsBySlug[slug].stays.length, slug);
    assert.equal($('#overview .trip-route-bases span').filter((_, el) => !/\d+ nights?/.test($(el).text())).length, 0, slug);
    const themes = $('#overview .trip-route-base-theme').map((_, el) => $(el).text().trim()).get();
    assert.ok(themes.every(Boolean), slug);
    assert.deepEqual(themes, logisticsBySlug[slug].stays.map(stay => stay.theme), slug);
    assert.deepEqual(ids('#booking > section'), ['air-travel','budget','entry','todo','tips','packing'], slug);
    assert.equal($('#budget table').length, 1, slug);
    assert.match($('#budget tr').last().text(), /Grand total/i, slug);
    assert.equal($('#appendix[open]').length, 0, slug);
    assert.equal($('#why-this-trip details, #overview > .tldr').length, 0, slug);
    assert.equal($('#appendix .trip-score-bars meter').length, 11, slug);
    const photos = $('.pvcar img[src], #itinerary .carousel img[src], #stays img[src], #photo-guide img[src]')
      .map((_, el) => $(el).attr('src')).get().filter(Boolean);
    assert.equal(new Set(photos).size, photos.length, slug + ' photos');
    for (const link of $('nav.site-nav a[href^="#"]').toArray()) {
      assert.equal($(link.attribs.href).length, 1, slug + ' ' + link.attribs.href);
    }
  }
});

test('each researched stay area has its own neighborhood map bounds', () => {
  for (const [slug, { stays }] of Object.entries(logisticsBySlug)) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    assert.equal($('script[src*="leaflet-maplibre-gl"]').length, 1, slug);
    assert.equal($('script[src*="stay-maps.js?v=openfreemap"]').length, 1, slug);
    const maps = $('#stays .stay-neighborhood-map').toArray();
    assert.equal(maps.length, stays.length, slug);
    for (const [index, map] of maps.entries()) {
      assert.equal($(map).attr('aria-label'), 'Map of '+stays[index].area, slug);
      const [[south,west],[north,east]] = JSON.parse($(map).attr('data-stay-bounds'));
      assert.ok(north > south && north-south < .02 && east > west && east-west < .03, slug);
    }
  }
});

test('the neighborhood and trip builder maps use the route map provider', () => {
  for (const script of ['stay-maps.js', 'composer-shell.js']) {
    const source = readFileSync(`assets/js/${script}`, 'utf8');
    assert.match(source, /tiles\.openfreemap\.org\/styles\/liberty/);
    assert.doesNotMatch(source, /tile\.openstreetmap\.org/);
  }
  const $ = load(readFileSync('locations/combo--switzerland--sicily/index.html', 'utf8'));
  assert.equal($('script[src*="leaflet-maplibre-gl"]').length, 1);
  assert.equal($('script[src*="composer-shell.js?v=openfreemap"]').length, 1);
});

test('day itineraries show practical guidance apart from optional activities', () => {
  const west = load(readFileSync('locations/sicily-west/index.html', 'utf8'));
  assert.match(west('#day4 .spot-practical-notes').text(), /Practical notes.*strong onshore wind/s);
  assert.equal(west('#day4 .altbox').length, 0);
  const joshuaTree = load(readFileSync('locations/short-joshua-tree/index.html', 'utf8'));
  assert.match(joshuaTree('#day-burbank .spot-practical-notes').text(), /traffic or parking is slow/);
  assert.match(joshuaTree('#day-burbank .altbox').text(), /Alternatives and add-ons.*Warner Bros\./s);
  assert.doesNotMatch(joshuaTree('#day-burbank .altbox').text(), /traffic or parking is slow/);
});

test('every Round 2 day keeps its full expectations and sources below the lead row', () => {
  const {sources, trips} = require('../../src/_data/dayExpectations.json');
  const roundTwo = require('../../src/_data/familyRounds.js').roundSlugs[1];
  assert.deepEqual(Object.keys(trips).sort(), [...roundTwo].sort());
  for (const slug of roundTwo) {
    const {itinerary} = require(`../../src/_data/${slug}/main.json`);
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    assert.deepEqual(Object.keys(trips[slug]), itinerary.days.map(day => day.id), slug);
    for (const {id} of itinerary.days) {
      const note = $(`#itinerary #${id} .day-body .day-secondary > .day-expectations`);
      const label = `${slug} ${id}`;
      assert.equal(note.length, 1, label);
      assert.equal(note.children('h4').text(), 'What to expect', label);
      assert.ok(note.children('p').first().text().trim().length >= 80, label);
      assert.ok(note.parent().prev().is('.day-lead'), label);
      assert.equal(note.find('button').attr('aria-expanded'), 'false', label);
      const links = note.find('a').map((_, link) => $(link).attr('href')).get();
      assert.deepEqual(links, trips[slug][id].sources.map(key => sources[key].url), label);
      assert.ok(links.length && links.every(url => url.startsWith('https://')), label);
    }
  }
});

test('every Round 3 day displays 8–12 distinct local photos', () => {
  for (const slug of require('../../src/_data/familyRounds.js').roundSlugs[2]) {
    const trip = require(`../../src/_data/${slug}/main.json`);
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const days = $('#itinerary details.day');
    assert.equal(days.length, trip.itinerary.days.length, slug);
    days.each((_, day) => {
      const photos = $(day).find('.carousel .track img');
      const label = `${slug} ${day.attribs.id} has ${photos.length} photos`;
      assert.ok(photos.length >= 8 && photos.length <= 12, label);
      const paths = photos.map((_, image) => $(image).attr('src')).get();
      assert.equal(new Set(paths).size, photos.length, label);
      photos.each((_, image) => {
        assert.match($(image).attr('src'), /^\.\.\/\.\.\/assets\/generated\/images\//, label);
        assert.ok($(image).attr('srcset') && $(image).attr('alt'), label);
      });
    });
  }
});

test('every Round 3 day shows its alternatives below the destination photos', () => {
  for (const slug of roundThreeSlugs) {
    const trip = require(`../../src/_data/${slug}/main.json`);
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    for (const day of trip.itinerary.days) {
      const container = $(`#itinerary #${day.id} .day-body .day-secondary > .day-alternatives`);
      const items = container.find('li');
      const label = `${slug} ${day.id}`;
      assert.equal(container.length, 1, label);
      assert.equal(container.parent().prev().is('.day-lead'), true, label);
      assert.ok(day.alternatives.length > 0, label);
      assert.deepEqual(items.find('strong').map((_, item) => $(item).text()).get(),
        day.alternatives.map(option => option.title), label);
      assert.deepEqual(items.find('a').map((_, link) => $(link).attr('href')).get(),
        day.alternatives.flatMap(option => option.url ? [option.url] : []), label);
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
    const extension = $('#decision-zone details#extend-stay');
    assert.equal(extension.length, 1, slug);
    assert.equal(extension.attr('open'), undefined, slug);
    assert.equal($('#decision-zone .decision-verdict article').length, 2, slug);
    assert.equal(extension.find('a[href="#extension-flights"]').length, 1, slug);
    assert.equal($('#air-travel #extension-flights > p').length, 3, slug);
    assert.equal(extension.find('time').first().attr('datetime'), option.depart, slug);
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
    assert.equal(panel.find('> .tt-meter > .tt-bar').length, 1, slug);
    assert.equal($('#getting-around > .plan-grid, #getting-around > style').length, 0, slug);
    assert.deepEqual(panel.find('.tt-route li > strong').map((_, element) => $(element).text()).get(),
      transportLegs[slug].map(([, label]) => label), slug);
    assert.deepEqual(panel.find('.tt-bar .seg').map((_, element) =>
      Number($(element).attr('data-minutes')) || 0).get(),
    transportLegs[slug].map(([, , minutes]) => minutes ?? 0), slug);
    assert.equal(panel.find('.plan-grid > .pcard').first().find('a').attr('href'), '#air-travel', slug);
    const legs = transportLegs[slug];
    const local = ([mode]) => mode !== 'air' && mode !== 'wait';
    assert.deepEqual(panel.find('.transport-step-route > strong').map((_, element) => $(element).text()).get(),
      legs.slice(legs.findIndex(local), legs.findLastIndex(local) + 1).map(([, label]) => label), slug);
    assert.equal(panel.find('.transport-disclosure[open]').length, 0, slug);
    if (slug === 'sicily-west') {
      assert.deepEqual(panel.find('.transport-step-time').map((_, element) => $(element).text()).get(),
        ['35–45 min', '~45 min', '30–45 min each way', '~2h 15m', '1h 15m–1h 45m']);
      assert.match(panel.find('.transport-step-note').last().text(), /7:00 AM/);
    }
  }
});

test('shortlist travel tips show local advice and research links for each route', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const groups = $('#booking > #tips .local-tip-group');
    assert.ok(groups.length >= 2, slug);
    const cards = groups.find('.local-tip-card');
    assert.ok(cards.length >= 8, slug);
    cards.each((_, card) => {
      assert.ok($(card).find('h4').text().trim(), slug);
      assert.ok($(card).find('.local-tip-sources a[href^="https://"]').length >= 2, slug);
    });
    assert.equal($('nav.site-nav a[href="#tips"]').length, 1, slug);
    if (slug === 'sicily-west') {
      assert.match(cards.text(), /Cala Capreria.*Lido Burrone/s);
      assert.doesNotMatch(cards.text(), /La Spelonca|Taormina|Etna/i);
    }
  }
});

test('Instagram links in rendered trip pages open hashtag or topic pages', () => {
  let checked = 0;
  for (const file of readdirSync('locations', { recursive: true }).filter(path => path.endsWith('.html'))) {
    const $ = load(readFileSync(`locations/${file}`, 'utf8'));
    $('a[href*="instagram.com"]').each((_, link) => {
      assert.match(link.attribs.href, /^https:\/\/www\.instagram\.com\/(explore\/tags\/[^/?#]+|popular\/[a-z0-9-]+)\/$/, file);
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
      const note = day.find('> .day-body .day-facts > .day-transport');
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
    assert.match($('#recommendation-evidence .trip-ranking-note').text(), /^Ranking review on 12\/[134]\/2026\. .*(?:#\d+|S\d+)/, slug);
    const cards = $('#appendix #social .pcard').filter((_, el) => /For this trip\./.test($(el).text()));
    assert.ok(cards.length >= 3, slug);
    for (const card of cards.toArray()) {
      assert.match($(card).find('p').eq(1).text(), /^For this trip\. .+/);
      assert.match($(card).find('a').first().attr('href'), /^https:\/\//);
    }
  }
});
