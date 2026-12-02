/**
 * Eleventy config for the itinerary generator.
 *   input:  src/
 *   output: _site/
 * src/itinerary.njk paginates over the `trips` data (src/_data/trips.js) and regenerates
 * every <slug>/index.html from src/_data/<slug>/*.json (+ shared src/_data/chrome.json),
 * produced by tools/extract.mjs.
 */
const { readFileSync } = require('node:fs');
const { load } = require('cheerio');
const { formatDisplayDates, formatCompactTravelWindow } = require('./tools/lib/display-date.cjs');
const { syncHeroCarousel } = require('./tools/lib/hero-carousel.cjs');
const { addTransportPanel } = require('./tools/lib/transport-panel.cjs');
const decisionProfile = require('./src/_data/decisionProfile.json');
const countries = require('./src/_data/shared/countries.json');
const schengenAirports = require('./src/_data/schengenAirports.json');
const { roundSlugs } = require('./src/_data/familyRounds.js');
const shortlistTrips = new Set(roundSlugs.slice(0, 2).flat());
const prioritySections = [
  'extend-stay', 'family-case', 'overview', 'tradeoffs', 'air-travel', 'budget', 'totals',
  'stays', 'getting-around', 'wildfire-evidence', 'what-would-make-this-trip-easier', 'social', 'instagram',
  'why-this-trip', 'kids-favorites', 'calendar', 'itinerary', 'map', 'unique-experience-guide',
];

function addInstagramSection($) {
  const links = new Map();
  $('body a[href]').each((_, element) => {
    const anchor = $(element);
    const href = anchor.attr('href');
    if (!href.includes('instagram.com')) return;
    let url;
    try {
      url = new URL(href, 'https://www.instagram.com');
    } catch {
      return;
    }
    if (!['https:', 'http:'].includes(url.protocol) ||
        !['instagram.com', 'www.instagram.com', 'm.instagram.com'].includes(url.hostname)) return;
    const instagramPath = url.pathname.replace(/\/+$/, '').toLowerCase();
    if (!/^\/explore\/tags\/[^/]+$/.test(instagramPath)) return;
    const key = `https://www.instagram.com${instagramPath}/`;
    const name = instagramPath.split('/').at(-1);
    const label = anchor.text().trim().replace(/^IG\s*[·:–-]\s*/i, '');
    const plainLabel = !label || label.replace(/^[#@]/, '').toLowerCase() === name;
    if (!links.has(key) || (links.get(key).plainLabel && !plainLabel)) {
      links.set(key, { label: plainLabel ? `#${name}` : label, plainLabel });
    }
  });
  if (!links.size) return;

  const section = $('<section id="instagram" class="divider" aria-labelledby="instagram-title"></section>');
  section.append('<div class="section-label"><p class="eyebrow">Photos and reels</p><h2 id="instagram-title">Instagram</h2></div>');
  const list = $('<ul class="instagram-links"></ul>').appendTo(section);
  for (const [href, { label }] of links) {
    const link = $('<a></a>').attr({ href, target: '_blank', rel: 'noopener noreferrer' }).text(label);
    list.append($('<li></li>').append(link));
  }
  const social = $('#social').first();
  (social.length ? social : $('#itinerary').first()).after(section);
  $('nav.site-nav .site-nav-links').first().append('<a href="#instagram">Instagram</a>');
}

function addTripLogistics($, slug, { stays, transport }) {
  $('#itinerary .day[id]').each((_, element) => {
    const day = $(element);
    const instructions = transport[day.attr('id')];
    if (!instructions) throw new Error(`Missing transport for ${slug} ${day.attr('id')}`);
    const note = $('<p class="day-transport"><strong>Transport</strong></p>');
    note.append($('<span></span>').text(instructions));
    day.children('.day-head').after(note);
    const travelNote = day.find('.travel-note');
    if (travelNote.text().includes('Travel day — no stops')) {
      travelNote.text('Flight day. No sightseeing planned.');
    }
  });

  const cards = $('#stays .plan-grid > .pcard, #stays .bases > .base');
  if (cards.length !== stays.length) throw new Error(`Check the stay areas for ${slug}`);
  cards.each((index, card) => {
    const heading = $(card).find('h3, h4').first();
    const { base, area, why } = stays[index];
    if (!heading.text().trim().startsWith(base)) throw new Error(`Stay area for ${slug} does not match ${base}`);
    const blurb = $('<div class="stay-area"><p class="eyebrow">Where to look</p></div>');
    const map = $('<a></a>').attr({
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(area)}`,
      target: '_blank',
      rel: 'noopener noreferrer',
    }).text(area);
    blurb.append($('<p class="stay-area-name"></p>').append(map), $('<p></p>').text(why));
    heading.after(blurb);
  });
}

function prioritizeTripSections($) {
  const main = $('main').first();
  const sections = prioritySections.flatMap(id => main.children(`#${id}`).get());
  main.prepend(sections);
  const links = $('nav.site-nav .site-nav-links').first();
  const orderedLinks = prioritySections.flatMap(id => links.children(`a[href="#${id}"]`).get());
  links.children('.nav-home').after(orderedLinks);
  const cssVersion = main.children('#extend-stay').length ? 'stay-extension-2' :
    main.children('.round-2-trip-case').length ? 'round-2-decisions' : 'trip-logistics';
  $('link[rel="stylesheet"][href*="/itinerary.css"]').attr('href', `../../assets/css/itinerary.css?v=20261202-${cssVersion}-transport`);
}

module.exports = function (eleventyConfig) {
  let familyCases;
  let tripLogistics;
  let transportLegs;
  eleventyConfig.on('eleventy.before', () => {
    familyCases = JSON.parse(readFileSync('src/_data/familyCases.json', 'utf8'));
    tripLogistics = JSON.parse(readFileSync('src/_data/tripLogistics.json', 'utf8'));
    transportLegs = JSON.parse(readFileSync('src/_data/transportLegs.json', 'utf8'));
  });
  eleventyConfig.addPassthroughCopy({ 'assets/css': 'assets/css' });
  eleventyConfig.addPassthroughCopy({ 'assets/js': 'assets/js' });
  eleventyConfig.addPassthroughCopy({ 'assets/icons': 'assets/icons' });
  eleventyConfig.addPassthroughCopy({ 'assets/generated': 'assets/generated' });
  eleventyConfig.addPassthroughCopy({ 'assets/img/mt-rainier-seattle-2026': 'assets/img/mt-rainier-seattle-2026' });
  eleventyConfig.addPassthroughCopy({ 'assets/img/seattle-olympic-2026': 'assets/img/seattle-olympic-2026' });
  eleventyConfig.addPassthroughCopy({ 'assets/img/seattle-north-cascades-2026': 'assets/img/seattle-north-cascades-2026' });
  eleventyConfig.addPassthroughCopy({ 'assets/img/seattle-mount-baker-2026': 'assets/img/seattle-mount-baker-2026' });
  eleventyConfig.addPassthroughCopy({ 'assets/data/mt-rainier-seattle-2026-weather-history.json': 'assets/data/mt-rainier-seattle-2026-weather-history.json' });
  eleventyConfig.addPassthroughCopy({ 'assets/aaron-amanda-sedona.png': 'assets/aaron-amanda-sedona.png' });
  eleventyConfig.addPassthroughCopy({ 'assets/family-cartoon.png': 'assets/family-cartoon.png' });
  eleventyConfig.addPassthroughCopy({ 'mt-rainier-seattle-2026.html': 'mt-rainier-seattle-2026.html' });
  eleventyConfig.addPassthroughCopy({ 'seattle-olympic-2026.html': 'seattle-olympic-2026.html' });
  eleventyConfig.addPassthroughCopy({ 'seattle-north-cascades-2026.html': 'seattle-north-cascades-2026.html' });
  eleventyConfig.addPassthroughCopy({ 'seattle-mount-baker-2026.html': 'seattle-mount-baker-2026.html' });
  for (const file of ['budget-reconciliation.json', 'rank-analysis.json', 'section-status.json', 'trips-summary.json']) {
    eleventyConfig.addPassthroughCopy({ [`assets/${file}`]: `assets/${file}` });
  }
  eleventyConfig.addPassthroughCopy({ 'sw.js': 'sw.js' });
  eleventyConfig.addPassthroughCopy({ 'manifest.webmanifest': 'manifest.webmanifest' });
  eleventyConfig.addFilter('moneyK', (value) => {
    const amount = Number(value) / 1000;
    const digits = Number(value) % 1000 === 0 ? 0 : Number(value) % 100 === 0 ? 1 : 2;
    return `$${amount.toFixed(digits).replace(/\.0+$/, '')}k`;
  });
  eleventyConfig.addFilter('money', (value) => `$${Number(value).toLocaleString('en-US')}`);
  eleventyConfig.addFilter('roundHours', (value) => Math.round(Number(value)));
  eleventyConfig.addFilter('displayDate', formatDisplayDates);
  eleventyConfig.addFilter('usesEes', (slugs = []) => slugs.some((slug) => countries[slug]?.ees));
  eleventyConfig.addFilter('jsonForScript', (value) => JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029'));

  eleventyConfig.addTransform('itinerary-chrome', function (content) {
    if (!this.page.outputPath?.includes('/locations/') || !this.page.outputPath.endsWith('.html')) return content;
    if (this.page.outputPath.includes('/locations/completed/')) return content;
    const $ = load(content, { decodeEntities: false });
    const slug = this.page.outputPath.match(/\/locations\/([^/]+)\/index\.html$/)?.[1];
    const familyCase = familyCases[slug];
    const round2Section = $('.round-2-trip-case').first();
    if (round2Section.length) {
      $('main').first().prepend(round2Section);
    } else if (familyCase) {
      const section = $('<section id="family-case" class="family-case" aria-label="The case for and against this trip"></section>');
      const positions = [
        ['family-case-heading', 'Why we’d pick this trip', familyCase.headline, familyCase.caseFor],
        ['family-pass-heading', 'Why we’d pass on this trip', familyCase.againstHeadline, familyCase.caseAgainst],
      ];
      for (const [id, label, headline, pitch] of positions) {
        const card = $('<article class="family-case-card"></article>').attr('aria-labelledby', id);
        card.append($('<p class="eyebrow"></p>').text(label));
        card.append($('<h2></h2>').attr('id', id).text(headline));
        card.append($('<p></p>').text(pitch));
        section.append(card);
      }
      $('main').first().prepend(section);
    }
    if (familyCase || round2Section.length) {
      const nav = $('nav.site-nav').first();
      nav.find('.nav-home').after('<a href="#family-case">Why We’d Pick or Pass</a>');
      nav.find('a[href="#why-this-trip"]').text('Route Highlights');
      $('link[rel="stylesheet"][href*="/itinerary.css"]').attr('href', '../../assets/css/itinerary.css?v=20261122-family-case-3');
    }
    const shortTrip = this.page.outputPath.includes('/locations/short-');
    if (shortlistTrips.has(slug)) {
      const border = schengenAirports[slug];
      if (border) {
        const note = $('<p class="tip schengen-airports"></p>');
        note.append($('<strong></strong>').text('Schengen passport control.'));
        note.append(` Entry at ${border.arrival}. Exit at ${border.departure}. ${border.note} `);
        note.append($('<a href="#schengen-entry">Family EES and ETIAS details</a>'));
        $('#air-travel > .section-label').first().after(note);
      }
      const extension = $('#extend-stay');
      if (extension.length) {
        $('main').first().prepend(extension);
        $('nav.site-nav .site-nav-links').first().append('<a href="#extend-stay">Stay Longer</a>');
      }
      const reports = $('#firsthand-travel-reports');
      const social = $('#social');
      if (reports.length && social.length) {
        reports.append(social.children().not('.section-label').has('a[href]'));
        social.replaceWith(reports.attr('id', 'social'));
        $('nav.site-nav .site-nav-links a[href="#social"]').text('Traveler & Local Tips');
      }
      addInstagramSection($);
      addTripLogistics($, slug, tripLogistics[slug]);
      addTransportPanel($, slug, transportLegs[slug]);
      const wildfire = $('#wildfire-evidence');
      if (wildfire.length) {
        $('main').first().prepend(wildfire);
        $('nav.site-nav .site-nav-links').first().append('<a href="#wildfire-evidence">Wildfire Evidence</a>');
      }
      if ($('#unique-experience-guide').length) {
        $('nav.site-nav .site-nav-links').first().append('<a href="#unique-experience-guide">Unique Experience Guide</a>');
      }
      prioritizeTripSections($);
      $('main > #photo-guide').before($('main > #unique-experience-guide'));
      $('nav.site-nav a[href="#photo-guide"]').before($('nav.site-nav a[href="#unique-experience-guide"]'));
    }
    syncHeroCarousel($, shortTrip ? { maxPhotos: 10 } : undefined);
    return $.html();
  });

  eleventyConfig.addTransform('responsive-local-images', function (content) {
    if (!this.page.outputPath?.endsWith('.html')) return content;
    const manifest = JSON.parse(readFileSync('assets/generated/image-manifest.json', 'utf8'));
    const $ = load(content, { decodeEntities: false });
    const prefix = this.page.outputPath.includes('/locations/') ? '../../' : '';
    const keyFor = (url) => {
      const index = String(url || '').indexOf('assets/img/');
      return index < 0 ? null : String(url).slice(index).split(/[?#]/)[0];
    };
    const urlFor = (url) => prefix + url;
    const setFor = (items) => items.map((item) => `${urlFor(item.url)} ${item.width}w`).join(', ');
    const matched = [];
    $('img[src]').each((_, element) => {
      const image = $(element);
      const key = keyFor(image.attr('src'));
      const entry = key && manifest.images[key];
      if (!entry) return;
      matched.push(image);
      const jpeg = entry.variants.jpeg.at(-1);
      image.attr({ src: urlFor(jpeg.url), srcset: setFor(entry.variants.webp), sizes: '(max-width: 700px) 100vw, 900px', width: entry.width, height: entry.height, loading: 'lazy', decoding: 'async' });
      const inCarousel = image.closest('.carousel').length > 0;
      if (inCarousel) image.removeAttr('width').removeAttr('height');
      const parentLink = image.closest('a');
      if (keyFor(parentLink.attr('href')) === key) parentLink.attr('href', urlFor(jpeg.url));
      // Existing carousel CSS and JS expect <img> to remain the slide media
      // node. Keep its responsive WebP srcset without inserting a wrapper.
      if (!inCarousel && !image.parent().is('picture')) {
        const picture = $('<picture></picture>');
        picture.append($('<source>').attr({ type: 'image/avif', srcset: setFor(entry.variants.avif), sizes: '(max-width: 700px) 100vw, 900px' }));
        picture.append($('<source>').attr({ type: 'image/webp', srcset: setFor(entry.variants.webp), sizes: '(max-width: 700px) 100vw, 900px' }));
        image.before(picture);
        picture.append(image);
      }
    });
    const hero = matched.find((image) => image.closest('header,.preview').length) || matched[0];
    if (hero) hero.attr({ loading: 'eager', fetchpriority: 'high' });
    let html = $.html();
    for (const [source, entry] of Object.entries(manifest.images)) {
      const replacement = entry.variants.jpeg.at(-1).url;
      html = html.split(source).join(replacement);
    }
    return html;
  });

  eleventyConfig.addTransform('display-dates', function (content) {
    if (!this.page.outputPath?.endsWith('.html')) return content;
    const $ = load(content, { decodeEntities: false });
    const slug = this.page.url?.match(/^\/locations\/([^/]+)\//)?.[1]
      || this.page.outputPath?.match(/[\\/]locations[\\/]([^\\/]+)[\\/]index\.html$/)?.[1]
      || $('[data-trip-slug]').first().attr('data-trip-slug');
    const travelWindow = slug && decisionProfile.tripWindows[slug];
    const compactWindow = formatCompactTravelWindow(travelWindow);
    const stats = $('.pv-stats,.hero-meta').first();
    if (compactWindow && stats.length) {
      let block = stats.find('> div').filter((_, element) => /^\d{4}(?:\s+travel frame)?$/i.test($(element).find('span').last().text().trim())).first();
      if (!block.length) block = $('<div></div>').appendTo(stats);
      block.attr('data-travel-frame', '');
      let range = block.find('b').first();
      if (!range.length) range = $('<b></b>').prependTo(block);
      range.attr('data-preserve-date', '').text(compactWindow);
      let label = block.find('span').last();
      if (!label.length) label = $('<span></span>').appendTo(block);
      label.text('Travel frame');
      stats.addClass('has-travel-frame');
    }
    $('body').find('*').addBack().contents().each((_, node) => {
      if (node.type !== 'text') return;
      const parentTag = node.parent?.name?.toLowerCase();
      if (['script', 'style', 'template', 'noscript'].includes(parentTag)) return;
      if ($(node.parent).closest('[data-preserve-date]').length) return;
      node.data = formatDisplayDates(node.data);
    });
    return $.html();
  });

  return {
    dir: { input: 'src', output: '_site', includes: '_includes', data: '_data' },
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
  };
};
