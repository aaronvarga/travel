import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';

const require = createRequire(import.meta.url);
const rounds = require('../../src/_data/familyRounds.js')();
const slugs = new Set(rounds.slice(0, 2).flatMap(round => round.trips.map(trip => trip.slug)));
const id = 'what-would-make-this-trip-easier';

test('each Round 1 and Round 2 itinerary links to practical changes and trade-offs', () => {
  assert.ok(slugs.size > 0);
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const section = $(`#${id}`);
    assert.equal(section.length, 1, slug);
    assert.equal(section.find('h2').text(), 'What would make this trip easier?', slug);
    assert.ok(section.find('article.pcard').length >= 2, slug);
    section.find('article.pcard').each((_, card) => {
      assert.ok($(card).find('h3').text().trim(), slug);
      assert.ok($(card).find('p').first().text().trim(), slug);
      assert.ok($(card).find('p').eq(1).text().trim().length > 'Trade-off.'.length, slug);
    });
    assert.equal($(`.site-nav a[href="#${id}"]`).length, 1, slug);
    assert.doesNotMatch(section.text(), /12\/1\/2027/, slug);
  }
});

test('each researched itinerary explains its ranking review and links the firsthand findings', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const review = $(`#${id} #firsthand-review`);
    assert.equal(review.length, 1, slug);
    assert.match(review.find('p').first().text(), /^What the reports changed\. .+/, slug);
    assert.match(review.find('p').last().text(), /^Ranking review on 12\/1\/2026\. .*(?:#\d+|S\d+)/, slug);
    const reports = $(`#${id} details#firsthand-travel-reports`);
    assert.equal(reports.length, 1, slug);
    assert.ok(reports.find('.pcard').length >= 2, slug);
    for (const card of reports.find('.pcard').toArray()) {
      assert.match($(card).find('p').eq(1).text(), /^For this trip\. .+/);
      assert.match($(card).find('a').first().attr('href'), /^https:\/\//);
    }
  }
});
