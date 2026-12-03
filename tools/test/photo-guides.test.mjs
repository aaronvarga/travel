import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import familyRounds from '../../src/_data/familyRounds.js';

const slugs = new Set(familyRounds.roundSlugs.flat());

test('Rounds 1–3 give each photography location a photo, map and inspiration links', () => {
  for (const slug of slugs) {
    const $ = load(readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const guide = $('#photo-guide');
    assert.equal(guide.length, 1, slug);
    assert.equal($('nav.site-nav a[href="#photo-guide"]').length, 1, slug);
    for (const id of ['beach-guide', 'unique-experience-guide', 'photo-guide', 'food-guide']) {
      const panel = $(`#${id} > details.guide-panel:not([open])`);
      assert.equal(panel.length, 1, `${slug} ${id}`);
      assert.equal(panel.children('summary').children().length, 2, `${slug} ${id}`);
      assert.equal(panel.children('.guide-panel-body').length, 1, `${slug} ${id}`);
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
      assert.match(inspiration.find('a[href*="instagram.com"]').attr('href'), /^https:\/\/www\.instagram\.com\/explore\/tags\//, label);
    }
  }
});
