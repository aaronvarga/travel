import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import familyRounds from '../../src/_data/familyRounds.js';

const slugs = new Set([...familyRounds.roundSlugs.flat(), 'short-joshua-tree']);

test('Family trips and Joshua Tree give each photography location a photo, map and inspiration links', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const guide = $('#photo-guide');
    assert.equal(guide.length, 1, slug);
    assert.equal($('nav.site-nav a[href="#photo-guide"]').length, 1, slug);
    const guideIds = ['unique-experience-guide', 'photo-guide', 'food-guide'];
    if (slug !== 'short-joshua-tree') guideIds.push('beach-guide');
    for (const id of guideIds) {
      const panel = $(`#field-guide > #${id}[role=tabpanel]`);
      assert.equal(panel.children('.guide-panel-body').length, 1, `${slug} ${id}`);
      assert.equal(panel.children('details.guide-panel').length, 0, `${slug} ${id}`);
    }
    const locations = guide.find('.pg-spot');
    assert.ok(locations.length >= 7, slug);
    for (const location of locations.toArray()) {
      const card = $(location);
      const label = slug + ' ' + card.find('.pg-spot-head h3').text();
      const photo = card.find('.photo-reference-figure picture img');
      assert.equal(photo.length, 1, label);
      assert.ok(photo.attr('alt').trim(), label);
      const image = photo.attr('src');
      assert.match(image, /^\.\.\/\.\.\/assets\/generated\/images\//, label);
      assert.ok(existsSync(image.slice(6)), label);
      assert.match(card.find('.pg-map').attr('href'), /^https:\/\/www\.google\.com\/maps\/search\//, label);
      assert.match(card.find('.pg-map-embed iframe').attr('src'), /^https:\/\/www\.google\.com\/maps\/embed\?/, label);
      const inspiration = card.find('.pg-inspiration-links');
      assert.equal(inspiration.find('h4').text(), 'Pro Inspiration Searches', label);
      assert.equal(inspiration.find('a').length, 4, label);
      assert.match(inspiration.find('a[href*="instagram.com"]').attr('href'), /^https:\/\/www\.instagram\.com\/(explore\/tags|popular)\//, label);
    }
  }
});

test('Joshua Tree trail cards link their photos, trailheads and itinerary days', () => {
  const $ = load(readFileSync('locations/short-joshua-tree/index.html', 'utf8'));
  const trails = $('#field-guide > #trail-guide[role=tabpanel]');
  const cards = trails.find('.trail-card');
  assert.equal(cards.length, 9);
  assert.equal(new Set(cards.find('a[href^="https://www.alltrails.com/trail/"]').map((_, a) => $(a).attr('href')).get()).size, cards.length);
  assert.equal($('nav.site-nav a[href="#trail-guide"]').length, 1);
  for (const node of cards.toArray()) {
    const card = $(node);
    const photo = card.find('.trail-media picture img');
    assert.ok(existsSync(photo.attr('src').slice(6)), card.find('h3').text());
    assert.equal(card.find('.trail-media iframe[loading=lazy][title]').length, 1);
    assert.equal(card.find('a[href^="https://www.alltrails.com/trail/"]').length, 1);
    assert.equal(card.find('.trail-facts dt').length, 4);
    for (const href of card.find('a[href^="#day"]').map((_, a) => $(a).attr('href')).get()) {
      assert.equal($('#itinerary').find(href).length, 1);
    }
  }
});
