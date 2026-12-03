'use strict';

const { trips, legs, popularGroup } = require('./instagram-destinations.cjs');

const locationTag = name => name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');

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

function addTripDiscovery($, slug, combo) {
  const groups = combo ? [...legs[combo.startId], ...legs[combo.partnerId]] : trips[slug];
  if (groups) integrateFoodOptions($);
  styleGuides($);
  if (groups || $('.itinerary-guide').length) {
    $('head').append('<link rel="stylesheet" href="../../assets/css/trip-discovery.css?v=8">');
  }
  if (!groups) return;

  const calendar = $('#calendar').first();
  const next = calendar.length ? calendar : $('#itinerary').first();
  const section = $('<section id="instagram" class="divider instagram-discovery" aria-labelledby="instagram-title"></section>');
  const tagOrder = groups[0]?.[0] === popularGroup
    ? 'Popular destinations come first, followed by more specific stops by base.'
    : 'Locations follow the order of the trip.';
  section.append('<div class="section-label"><span class="instagram-camera" aria-hidden="true"></span><p class="eyebrow">Photos and reels on Instagram</p><h2 id="instagram-title">See it on Instagram</h2><p>Tap a place to open its Instagram tag. ' + tagOrder + '</p></div>');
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
      const [label, term = label] = place.split('|');
      const tag = locationTag(term);
      if (used.has(tag)) continue;
      used.add(tag);
      const link = $('<a></a>').attr({
        href: 'https://www.instagram.com/explore/tags/' + tag + '/',
        target: '_blank',
        rel: 'noopener noreferrer',
      }).append($('<span></span>').text(label), $('<span class="instagram-tag"></span>').text('#' + tag));
      links.append($('<li></li>').append(link));
    }
    if (links.children().length) groupList.append(row);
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
