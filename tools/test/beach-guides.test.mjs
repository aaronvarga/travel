import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import beachGuides from '../../src/_data/beachGuides.js';
import familyRounds from '../../src/_data/familyRounds.js';

test('the shortlisted trips and Sicily routes have ranked, linked swim guides', () => {
  const selected = new Set(familyRounds.roundSlugs.flat());
  const sicily = readdirSync('locations').filter(slug => slug.includes('sicily'));
  for (const slug of new Set([...selected, ...sicily])) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const section = $('main > #beach-guide');
    assert.equal(section.length, 1, slug);
    const nextGuide = $('#unique-experience-guide').length ? 'unique-experience-guide' : 'photo-guide';
    if ($('#' + nextGuide).length) assert.equal(section.next().attr('id'), nextGuide, slug);
    if (selected.has(slug)) assert.equal(section.prev().attr('id'), 'booking', slug);
    assert.equal($('nav.site-nav a[href="#beach-guide"]').length, 1, slug);
    assert.equal(section.find('article').length, beachGuides[slug].count, slug);
    assert.ok(section.find('article').length >= 10, slug);
    assert.equal(section.find('.beach-photo img[srcset][alt]').length, section.find('article').length, slug);
    section.find('.beach-grid').each((_, list) => {
      $(list).find('article').each((index, card) => {
        assert.match($(card).find('.guide-kicker').text(), new RegExp(`^#${index + 1} `), slug);
        assert.equal($(card).find('.guide-tags > span').length, 2, slug);
        assert.equal($(card).find('dt').length, 3, slug);
        assert.equal($(card).find('a[href^="https://www.google.com/maps/"]').length, 2, slug);
        assert.equal($(card).find('a[href^="https://www.instagram.com/explore/tags/"]').length, 1, slug);
        assert.ok($(card).find('.guide-sources a[href^="https://"]').length, slug);
        const image = $(card).find('.beach-photo img');
        assert.ok(image.attr('alt').trim(), slug);
        assert.match(image.attr('src'), /^\.\.\/\.\.\/assets\/generated\/images\//, slug);
        assert.ok(existsSync(image.attr('src').slice(6)), slug);
      });
    });
    if (!selected.has(slug)) continue;
    assert.equal($('main > #tips .section-label h2').text(), 'The stuff nobody tells you', slug);
    assert.equal($('nav.site-nav a[href="#tips"]').length, 1, slug);
    assert.ok($('#risks .trip-health-row').length >= 2, slug);
    assert.ok($('#food-guide .guide-card').length >= 5, slug);
    assert.ok($('#food-guide .dessert-guide .food-option').length, slug);
    assert.equal($('#food-guide .food-option').has('.food-reviews').length, $('#food-guide .food-option').length, slug);
  }
  const westGuide = beachGuides['sicily-west'].regions;
  assert.ok(westGuide.some(region => region.id === 'favignana'));
  assert.ok(!westGuide.some(region => region.id === 'taormina'));
});
