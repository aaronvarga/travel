'use strict';

const { load } = require('cheerio');
const { trips, legs, popularGroup, scheduledTags } = require('./instagram-destinations.cjs');

const locationWords = name => name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();
const locationTag = name => locationWords(name).replaceAll(' ', '');

function itineraryPlaces(days = []) {
  // shortcut: match main-plan labels, add explicit tags where aliases or prose name a planned stop.
  return days.flatMap(day => [
    ...(/no stops/i.test(day.travelNote || '') ? [] : [
      day.heading,
      ...(day.spots || []).filter(spot => !spot.photoOnly).map(spot => spot.name),
    ]),
    ...(day.facts || []).filter(fact => fact.label === 'Sleep').map(fact => fact.valueHtml),
  ]).filter(Boolean).map(html => {
    const title = load(html, null, false).root().text().split(/\boptional\b/i)[0];
    return /\bor\b/i.test(title) ? '' : ' ' + locationWords(title) + ' ';
  }).filter(Boolean);
}

function styleGuides($) {
  const guides = [
    ['#photo-guide', 'photo-guide', 'Photo spots, light and viewpoints', 'Map pins, timing and photography ideas'],
    ['#food-guide', 'food-guide', 'Find a place to eat', 'Local dishes, easy orders and stops for a treat'],
  ];
  for (const [selector, className, title, subtitle] of guides) {
    const section = $(selector).first();
    if (!section.length || section.children('.guide-panel').length) continue;
    section.addClass('itinerary-guide ' + className);
    const summary = $('<summary></summary>').append(
      $('<span class="guide-summary-title"></span>').text(title),
      $('<span class="guide-summary-subtitle"></span>').text(subtitle),
    );
    let panel = section.children('details').first();
    if (panel.length) {
      panel.children('summary').replaceWith(summary);
      panel.children('.pg-body, .fg-body, .photo-guide-body').addClass('guide-panel-body');
    } else {
      const body = $('<div class="guide-panel-body"></div>')
        .append(section.children().not('.section-label, style, link, script'));
      panel = $('<details></details>').append(summary, body).appendTo(section);
    }
    panel.addClass('guide-panel').removeAttr('open');
  }
}

function insertNavLink($, id, label, before) {
  const nav = $('nav.site-nav .site-nav-links').first();
  if (nav.find('a[href="#' + id + '"]').length) return;
  const link = $('<a></a>').attr('href', '#' + id).text(label);
  const anchor = nav.find('a[href="#' + before + '"]').first();
  if (anchor.length) anchor.before(link);
  else nav.append(link);
}

function integrateFoodOptions($) {
  const expanded = $('#food-guide-additions').first();
  if (!expanded.length) return;
  const current = $('#food-guide').first();
  const body = expanded.find('.guide-panel-body');
  const legacy = current.children('.fg-wrap').children('.fg-body');
  const previous = $('<div class="food-guide-previous"></div>').append(legacy.length
    ? legacy.children()
    : current.children().not('.section-label, style'));
  const nameKey = item => locationTag($(item).clone().find('.fg-tag, .food-option-type').remove().end().text());
  const newNames = new Set();
  body.find('.guide-card').each((_, card) => {
    const key = nameKey($(card).find('h4').first());
    if (newNames.has(key)) $(card).remove();
    else newNames.add(key);
  });
  previous.find('.fg-spot').each((_, card) => {
    const spot = $(card);
    const heading = spot.find('.fg-spot-top h3').first();
    if (newNames.has(nameKey(heading))) {
      spot.remove();
      return;
    }
    const links = spot.find('.fg-map').first().parent();
    if (!links.length) return;
    const review = links.find('a[href*="tripadvisor."], a[href*="reddit.com"]').first();
    if (review.length) {
      review.addClass('food-reviews').text('Reviews');
    } else {
      const query = new URLSearchParams(links.find('.fg-map').first().attr('href')?.split('?')[1]).get('query')
        || heading.clone().find('.fg-tag').remove().end().text().trim();
      links.append($('<a class="food-reviews" target="_blank" rel="noopener noreferrer">Find reviews</a>')
        .attr('href', 'https://www.google.com/search?q=' + encodeURIComponent(query + ' reviews')));
    }
  });

  const sweets = /gelat|granita|pastr|dessert|pastéis|pastel|ice cream|cake|tart|patiss|sweets?|chocolate/i;
  const dessert = $('<div class="guide-region dessert-guide"><h3>Gelato, granita and desserts</h3><div class="guide-grid"></div></div>');
  body.find('.food-option').filter((_, card) => sweets.test($(card).find('.food-option-type').text()))
    .appendTo(dessert.find('.guide-grid'));
  previous.find('.fg-spot').filter((_, card) => sweets.test($(card).find('.fg-tag').text()))
    .appendTo(dessert.find('.guide-grid'));
  body.find('.guide-region').filter((_, region) => !$(region).find('.guide-card').length).remove();
  if (dessert.find('article, .fg-spot').length) body.find('.guide-method').after(dessert);
  if (previous.children().length) {
    const plan = $('<details class="food-day-plan"><summary>Meal planning by day</summary></details>');
    body.append(plan.append(previous));
  }
  if (current.length) {
    expanded.prepend(current.children('style'));
    current.before(expanded);
    current.remove();
  }
  expanded.attr('id', 'food-guide');
}

function addTripDiscovery($, slug, trip, combo) {
  const groups = combo ? [...legs[combo.startId], ...legs[combo.partnerId]] : trips[slug];
  if (groups) integrateFoodOptions($);
  styleGuides($);
  if (groups || $('.itinerary-guide').length) {
    $('head').append('<link rel="stylesheet" href="../../assets/css/trip-discovery.css?v=10">');
  }
  if (!groups) return;

  const calendar = $('#calendar').first();
  const next = calendar.length ? calendar : $('#itinerary').first();
  const section = $('<section id="instagram" class="divider instagram-discovery" aria-labelledby="instagram-title"></section>');
  const tagOrder = groups[0]?.[0] === popularGroup
    ? 'Popular destinations come first, followed by more specific stops by base.'
    : 'Locations follow the order of the trip.';
  section.append('<div class="section-label"><span class="instagram-camera" aria-hidden="true"></span><p class="eyebrow">Photos and reels on Instagram</p><h2 id="instagram-title">See it on Instagram</h2><p>Tap a place to open it on Instagram. ' + tagOrder + '</p></div>');
  const scheduled = scheduledTags[slug];
  const planned = scheduled ? [] : itineraryPlaces((trip || combo)?.itinerary?.days);
  const tagRoot = 'https://www.instagram.com/explore/tags/';
  const groupList = $('<ol class="instagram-groups"></ol>').appendTo(section);
  const used = new Set();
  for (const [name, places] of groups) {
    const row = $('<li class="instagram-group"></li>');
    const groupHeading = $('<div class="instagram-group-heading"></div>').append($('<h3></h3>').text(name));
    const base = $('.trip-route-bases li').filter((_, item) =>
      locationTag($(item).find('strong').text()).includes(locationTag(name))).first();
    if (base.length) {
      groupHeading.append($('<p></p>').text([
        base.find('.trip-route-base-heading span').text(),
        base.find('.trip-route-base-theme').text(),
      ].filter(Boolean).join(' · ')));
    }
    row.append(groupHeading);
    const links = $('<ul class="instagram-links"></ul>').appendTo(row);
    for (const place of places.split(', ')) {
      const [label, term, topic, olderTag] = place.split('|');
      const tag = locationTag(term || label);
      if (used.has(tag)) continue;
      used.add(tag);
      const href = topic ? 'https://www.instagram.com/popular/' + topic + '/' : tagRoot + tag + '/';
      if (topic) {
        for (const existingTag of [tag, olderTag].filter(Boolean)) {
          $('#itinerary, #photo-guide').find('a[href="' + tagRoot + existingTag + '/"]')
            .attr('href', href).text('IG · ' + label);
        }
      }
      const link = $('<a></a>').attr({
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
      }).append($('<span></span>').text(label));
      if (!topic) link.append($('<span class="instagram-tag"></span>').text('#' + tag));
      const onItinerary = scheduled?.has(tag) ?? planned.some(title => title.includes(' ' + locationWords(label) + ' '));
      if (onItinerary) {
        link.prepend('<span class="instagram-visit-dot" aria-hidden="true"></span>');
        link.attr('aria-label', label + (topic ? '' : ' #' + tag) + ', on the itinerary');
      }
      links.append($('<li></li>').append(link));
    }
    if (links.children().length) groupList.append(row);
  }
  if (groupList.find('.instagram-visit-dot').length) {
    section.find('.section-label p').last().append(' <span class="instagram-visit-legend"><span class="instagram-visit-dot" aria-hidden="true"></span> On the itinerary</span>');
  }
  $('#instagram').remove();
  next.before(section);
  insertNavLink($, 'instagram', 'Instagram', calendar.length ? 'calendar' : 'itinerary');

  const guides = [
    ['beach-guide', 'Beach Guide'],
    ['unique-experience-guide', 'Unique Experience Guide'],
    ['photo-guide', 'Photo Guide'],
    ['food-guide', 'Food Guide'],
  ];
  const booking = $('#booking, #before-booking').first();
  const after = booking.length ? booking : $('#todo').first();
  if (combo) $('#photo-guide').before($('#beach-guide'));
  else if (after.length) after.after(...guides.map(([id]) => $('#' + id).first()));
  for (const [id, label] of guides.slice(2)) {
    if ($('#' + id).length) insertNavLink($, id, label, 'appendix');
  }
  if ($('#beach-guide').length) {
    insertNavLink($, 'beach-guide', 'Beach Guide', $('#photo-guide').length ? 'photo-guide' : 'food-guide');
  }
  if ($('#unique-experience-guide').length) {
    insertNavLink($, 'unique-experience-guide', 'Unique Experience Guide', 'photo-guide');
  }
}

module.exports = { addTripDiscovery };
