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
    const section = $('#field-guide > #beach-guide');
    assert.equal(section.length, 1, slug);
    assert.equal($('#field-guide [role=tab][aria-selected=true]').text(), 'Swim', slug);
    assert.equal($('#booking + #field-guide').length, 1, slug);
    assert.equal($('nav.site-nav a[href="#beach-guide"]').length, 1, slug);
    assert.equal(section.find('.beach-grid .guide-card').length, beachGuides[slug].count, slug);
    assert.ok(section.find('.beach-grid .guide-card').length >= 10, slug);
    assert.equal(section.find('.beach-photo img[srcset][alt]').length, section.find('.beach-grid .guide-card').length, slug);
    assert.equal(section.find('.swim-media .field-photo-link img').length, beachGuides[slug].count, slug);
    assert.equal(section.find('.swim-media iframe[loading=lazy][title]').length, beachGuides[slug].count, slug);
    assert.equal(section.find('.beach-photo figcaption').length, 0, slug);
    assert.equal($('#itinerary .day-hints').length, 0, slug);
    assert.equal(section.find('.swim-more, .swim-credits').length, 0, slug);
    for (const link of section.find('.swim-meta .field-day-link').toArray()) {
      assert.equal($($(link).attr('href')).length, 1, slug);
    }
    section.find('.beach-grid').each((_, list) => {
      $(list).find('article').each((_, card) => {
        assert.deepEqual($(card).find('.swim-facts dt').map((_, node) => $(node).text()).get(),
          ['Beach', 'Get there', 'Crowds'], slug);
        assert.equal($(card).find('a[href^="https://www.google.com/maps/"]').length, 2, slug);
        assert.equal($(card).find('a[href^="https://www.instagram.com/explore/tags/"]').length, 1, slug);
        assert.ok($(card).find('.guide-sources a[href^="https://"]').length, slug);
        const image = $(card).find('.beach-photo img');
        assert.ok(image.attr('alt').trim(), slug);
        assert.match(image.attr('src'), /^\.\.\/\.\.\/assets\/generated\/images\//, slug);
        assert.ok(existsSync(image.attr('src').slice(6)), slug);
      });
    });
    if (slug === 'sicily-west') {
      const card = name => section.find('.guide-card').filter((_, node) => $(node).children('h4').text() === name);
      assert.equal(card('Lido San Giuliano').find('.field-day-link').text(), 'Day 6 option');
      assert.equal(card('Playa di Castellammare').find('.field-day-link').length, 0);
      assert.equal(section.find('.swim-highlights').length, 0);
    }
    if (!selected.has(slug)) continue;
    assert.equal($('#booking > #tips .section-label h2').text(), 'The stuff nobody tells you', slug);
    assert.equal($('nav.site-nav a[href="#tips"]').length, 1, slug);
    assert.ok($('#decision-zone .trip-health-row').length >= 2, slug);
    if (familyRounds.roundSlugs[1].includes(slug)) {
      const health = $('#decision-zone > #health-check');
      assert.equal($('nav.site-nav a[href="#health-check"]').length, 1, slug);
      assert.equal(health.nextAll('#risks').length, 1, slug);
      assert.deepEqual(health.find('.trip-health-row').map((_, row) => $(row).attr('data-health')).get(),
        ['check', 'watch', 'backup', 'solid'], slug);
    }
    assert.ok($('#food-guide .guide-card').length >= 5, slug);
    assert.ok($('#food-guide .dessert-guide .food-option').length, slug);
    assert.equal($('#food-guide .food-option').has('.food-reviews').length, $('#food-guide .food-option').length, slug);
  }
  const westGuide = beachGuides['sicily-west'].regions;
  assert.ok(westGuide.some(region => region.id === 'favignana'));
  assert.ok(!westGuide.some(region => region.id === 'taormina'));
});

test('every beach guide puts wave notes next to the beach name and links to exposure comparisons', () => {
  for (const [slug, guide] of Object.entries(beachGuides)) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const section = $('#beach-guide');
    const waveSummary = section.find('.swim-wave-summary');
    assert.equal(waveSummary.length, 1, slug);
    assert.equal(waveSummary.closest('.swim-notes').length, 0, slug);
    const waveLinks = waveSummary.find('a');
    assert.ok(guide.waves.length && guide.shelter.length, slug);
    assert.deepEqual(waveLinks.map((_, link) => $(link).attr('href')).get(),
      [...guide.waves, ...guide.shelter].map(beach => `#beach-${beach.tag}`), slug);
    const regions = section.find('[data-beach-region]');
    assert.deepEqual(regions.map((_, node) => $(node).attr('data-beach-region')).get(),
      guide.regions.map(region => region.id), slug);
    regions.each((index, node) => {
      const beaches = guide.regions[index].beaches;
      assert.equal($(node).children('h3').text(), guide.regions[index].title, slug);
      assert.deepEqual($(node).find('.guide-card h4').map((_, card) => $(card).text()).get(),
        beaches.map(beach => beach.name), slug);
      assert.deepEqual($(node).find('.guide-kicker').map((_, badge) => $(badge).text()).get(),
        beaches.map(beach => `#${beach.rank}`), slug);
      assert.ok(beaches.every((beach, i) => i === 0 || beach.rank > beaches[i - 1].rank), slug);
      $(node).find('.guide-card').each((i, card) => {
        assert.equal($(card).find('.guide-place + .swim-wave-note').text().trim(),
          `Water and waves. ${beaches[i].water}`, slug);
      });
    });
    for (const link of waveLinks.toArray()) {
      assert.equal(section.find($(link).attr('href')).length, 1, slug);
    }
  }
});

test('beach sections follow scheduled regions even when another region has a higher-ranked beach', () => {
  assert.deepEqual(beachGuides['mallorca-sicily'].regions.map(region => region.id),
    ['mallorcaNorth', 'mallorcaSoutheast', 'favignana', 'castellammare', 'trapani', 'cefalu']);
  assert.deepEqual(beachGuides['madeira-mallorca'].regions.map(region => region.id),
    ['madeira', 'mallorcaPalma', 'mallorcaBay', 'mallorcaMondrago']);
  const usedRanks = beachGuides['mallorca-sicily'].regions.flatMap(region => region.beaches.map(beach => beach.rank));
  assert.ok(usedRanks.some((rank, i) => i > 0 && rank < usedRanks[i - 1]));
});
