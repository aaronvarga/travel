import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import comparison from '../../src/_data/familyComparison.js';

const { trips } = comparison();
test('all planned and composed trips share the canonical route and cost with the comparison', () => {
  const comparisonPage = load(readFileSync('locations/family-comparison/index.html', 'utf8'));
  const chartData = JSON.parse(comparisonPage('#comparison-data').text());
  assert.equal(chartData.length, trips.length);
  for (const trip of trips) {
    const $ = load(readFileSync(`locations/${trip.slug}/index.html`, 'utf8'));
    const bases = $('#overview .trip-route-bases li');
    assert.deepEqual(bases.map((_, el) => $(el).find('strong').text()).get(), trip.bases.map(base => base.name), trip.slug);
    assert.equal(trip.bases.reduce((n, base) => n + base.nights, 0), trip.nights, trip.slug);
    assert.equal(trip.bases.filter(base => base.point).length >= 1, true, trip.slug);
    assert.equal($('#overview .route-facts meter').attr('value'), String(trip.score), trip.slug);
    assert.equal($('#overview .route-facts article').eq(1).find('strong').text(), trip.budgetLabel, trip.slug);
    assert.equal(Object.values(trip.counts).reduce((a,b) => a+b, 0), trip.dayCount, trip.slug);
    assert.equal(comparisonPage(`.cmp-calendar-row[data-trip="${trip.slug}"] .cmp-calendar-stay`).length, bases.length, trip.slug);
  }
});

test('western Sicily route has a short arrival drive and stays in the agreed order', () => {
  const west = trips.find(trip => trip.slug === 'sicily-west');
  assert.deepEqual(west.bases.map(base => [base.name, base.nights, base.date]), [
    ['Castellammare del Golfo', 3, 'Jun 9'], ['Trapani', 5, 'Jun 12'], ['Cefalù', 3, 'Jun 17'],
  ]);
  assert.equal(west.arrival, 45);
  assert.equal(west.moves, 2);
  const $ = load(readFileSync('locations/sicily-west/index.html', 'utf8'));
  assert.equal($('#map button[data-region="airport"]').length, 0);
  assert.deepEqual($('#map button[data-region]').map((_, button) => $(button).attr('data-region')).get(),
    ['all','gulf','west','cefalu']);
});
