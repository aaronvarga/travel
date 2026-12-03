'use strict';

const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const photoHashes = new Map();
const { axes } = require('../scorecard.manifest.json');
const { formatDisplayDates } = require('./display-date.cjs');
const { syncHeroCarousel, imageKey } = require('./hero-carousel.cjs');
const { addLocalTips } = require('./local-tips.cjs');

const money = value => '$' + Number(value).toLocaleString('en-US');

function chapter($, id, title) {
  return $('<section class="divider trip-chapter"></section>').attr('id', id)
    .append($('<div class="section-label"></div>').append($('<h2></h2>').text(title)));
}

function placeTripOverview($, trip, familyCase, stays) {
  const overview = $('#overview');
  const swimReason = trip.slug === 'sicily-west' ? overview.find('.pcard p').first().text().split('. ')[0] : '';
  const headline = swimReason || familyCase?.headline || overview.find('.section-label h2').first().text();
  const hero = $('.pv-lead, .pvlead').first();
  if (headline && hero.length) hero.after($('<p class="trip-hero-reason"></p>').text(headline));

  overview.children('.section-label').replaceWith(chapter($, '', 'The trip in one screen').children());
  const route = $('<div class="trip-at-a-glance"></div>').insertAfter(overview.children('.section-label').first());
  const bases = $('<ol class="trip-route-bases" aria-label="Places to stay in order"></ol>').appendTo(route);
  $('#stays .stay-area').each((index, element) => {
    const card = $(element).parent();
    const heading = card.find('h3,h4').first().text().trim();
    const dates = formatDisplayDates(heading).match(/(\d{1,2}\/\d{1,2}\/2027)\s*[–—-]\s*(\d{1,2}\/\d{1,2}\/2027)/);
    const dayCount = dates && (Date.parse(dates[2]) - Date.parse(dates[1])) / 86_400_000;
    const nights = (heading + ' ' + card.text()).match(/\b(\d+) nights?/)?.[0] || (dayCount > 0 ? dayCount + (dayCount === 1 ? ' night' : ' nights') : '');
    const name = heading.replace(/\s*·\s*(?:\d|Jun).*$/,'');
    const title = $('<div class="trip-route-base-heading"></div>').append($('<strong></strong>').text(name), $('<span></span>').text(nights));
    const theme = $('<p class="trip-route-base-theme"></p>').text(stays[index].theme);
    bases.append($('<li></li>').append(title, theme));
  });
  route.append($('#map'));
  const readiness = $('#recommendation-readiness');
  const tiles = readiness.children('.evidence-summary-grid');
  const {floorUsd, ceilUsd} = trip.scorecard.budget;
  const budgetHeading = ceilUsd <= 15000 ? 'Estimate stays under $15k' : floorUsd > 15000 ? 'Estimate starts above $15k' : 'Estimate crosses $15k';
  tiles.children().eq(3).find('strong').text(budgetHeading).next().text(
    `High case ${money(ceilUsd)}. See the budget for which costs still need quotes.`
  );
  tiles.children().eq(4).remove();
  tiles.children().eq(2).find('strong').text(trip.slug === 'sicily-west' ? 'Non-air costs need quotes' : 'Some costs still need quotes');
  tiles.children().eq(2).find('span').first().text('Estimate confidence');
  const risk = tiles.children().eq(2).find('p');
  if (risk.length) risk.text(risk.text().replace(/The least certain areas are (.*)\./, 'Least certain: $1.'));
  readiness.children('.section-label').remove();
  readiness.prepend(tiles);
  overview.append(readiness.removeClass('divider'));
  overview.children().not('.section-label,.trip-at-a-glance,#recommendation-readiness').remove();
}

function placeBudget($) {
  const budget = $('#budget');
  const totals = $('#totals');
  const oldTable = totals.find('table').first();
  const budgetTable = budget.find('table').first();
  const total = oldTable.find('tr').last();
  if (budgetTable.length) {
    const body = budgetTable.find('tbody').first();
    body.children('tr').filter((_, row) => /grand total/i.test($(row).children().first().text())).remove();
    if (budgetTable.find('thead th').length === 3) total.append('<td></td>');
    body.append(total);
  } else {
    budget.prepend(oldTable);
  }
  const table = budget.find('table').first();
  table.find('tr').last().addClass('trip-grand-total');
  // Keep category context and savings guidance while dropping any repeated total prose.
  budget.children('.section-label').remove();
  budget.find('p').filter((_, element) => /grand total|cash planning (?:allowance|range)/i.test($(element).text()) && /\$\d/.test($(element).text())).remove();
  budget.prepend(chapter($, '', 'Trip budget for four').children());
  totals.remove();
  $('.round-2-trip-facts').each((_, element) => $(element).text($(element).text().replace(/ · \$.*$/, '')));
}

function placeRating($, trip) {
  const evidence = $('#recommendation-evidence');
  const chart = $('<ol class="trip-score-bars" aria-label="Trip scores out of five"></ol>');
  const cards = evidence.find('.axis-evidence-grid article').toArray();
  const scores = axes.map((axis, index) => ({ ...axis, score: trip.scorecard.axes[axis.id], reason: $(cards[index]).find('p').text() }));
  scores.sort((a,b) => (a.id === 'pto') - (b.id === 'pto') || b.score - a.score || b.weightDefault - a.weightDefault);
  const labels = {swim:'Swimming',ease:'Ease of travel',risk:'Travel reliability',pto:'Vacation days',novelty:'New places'};
  for (const row of scores) {
    const label = labels[row.id] || row.label;
    const item = $('<li></li>').append($('<strong></strong>').text(label));
    item.append($('<meter min="0" max="5"></meter>').attr({value:row.score,'aria-label':label}));
    item.append($('<span></span>').text(row.score + '/5'), $('<p></p>').text(row.reason));
    chart.append(item);
  }
  evidence.children('.axis-evidence-grid').replaceWith(chart);
  evidence.append('<p><a href="#score-sources">See sources and planning assumptions</a></p>');
  evidence.find('.section-label p').text('Budget counts twice. Vacation days are scored separately from the total.');
}

const healthLabels = {
  solid: 'Solid',
  watch: 'Watch',
  check: 'Before booking',
  backup: 'Backup',
};
const healthPriorities = {
  sicily: ['check', 'watch', 'watch', 'check'],
  'sicily-west': ['backup', 'watch', 'watch'],
  'venice-rome-sicily': ['solid', 'check', 'watch'],
  'venice-sicily': ['check', 'watch', 'backup'],
  'sicily-rome': ['watch', 'watch', 'check'],
  'sardinia-sicily': ['check', 'watch'],
  'sicily-coast-to-coast': ['backup', 'watch', 'watch'],
};

function arrangeHealthCheck($, slug) {
  const health = $('#health-check').first();
  if (!health.length) return;
  const heading = health.children('.section-label');
  heading.find('.eyebrow').text('Plan health-check');
  const original = health.children('.hc-grid, .plan-grid').first();
  const rows = $('<div class="trip-health-rows"></div>');
  function addRow(priority, title, content) {
    const row = $('<article class="trip-health-row"></article>').attr('data-health', priority);
    row.append($('<span class="trip-health-label"></span>').text(healthLabels[priority]));
    row.append($('<h4></h4>').text(title), $('<div class="trip-health-copy"></div>').append(content));
    rows.append(row);
  }
  original.children().each((index, element) => {
    const card = $(element);
    const title = card.children('h3, h4').first();
    if (!title.length) return;
    const badge = card.children('.hc-tag, .tag').first().text().toLowerCase();
    const priority = healthPriorities[slug]?.[index]
      ?? (card.is('.solid, .good') || /strong|best fit|stable|blackout|scenery/.test(badge) ? 'solid'
        : card.is('.actnow, .act') || /booking|flight gate|before paying|price/.test(badge) ? 'check'
        : card.is('.fixed') || /built into the plan|route win/.test(badge) ? 'solid'
        : 'watch');
    addRow(priority, title.text(), card.children().not('h3, h4, .hc-tag, .tag'));
  });
  if (slug === 'sardinia-corsica' && !rows.children().length) {
    addRow('check', 'Coordinate the two flights and the Corsica ferry', heading.children('p').not('.eyebrow'));
    addRow('backup', 'Use the Sardinia week as a ferry buffer', health.children('p'));
    heading.find('h2').text('What to lock, watch, and expect');
  }
  if (rows.children().length) {
    if (original.length) original.replaceWith(rows);
    else health.append(rows);
  }
}

function arrangeShortlist($, trip, familyCase, stays) {
  const main = $('main').first().addClass('trip-shortlist');
  placeTripOverview($, trip, familyCase, stays);
  $('#why-this-trip').addClass('trip-route-highlights');
  placeBudget($);
  placeRating($, trip);
  arrangeHealthCheck($, trip.slug);

  const tips = $('#tips').first();
  if (tips.length) {
    tips.addClass('trip-practical-tips');
    tips.find('.section-label .eyebrow').text('Travel tips');
    tips.find('.section-label h2').text('The stuff nobody tells you');
    addLocalTips($, tips, trip.slug);
  }

  const decision = chapter($, 'decision-zone', 'Decide if this trip fits').appendTo(main);
  decision.append($('#family-case, #extend-stay, #tradeoffs, #venice-option'));
  const extension = $('#extend-stay');
  if (extension.length) {
    const lines = extension.children('p').slice(2);
    const flightLink = $('<details id="extension-flights" class="verification-log"><summary>Flights and cost for the optional extension</summary></details>');
    flightLink.append(lines.slice(1));
    lines.first().text(lines.first().text().split(/(?<=[.!?])\s+/).filter(sentence => !/→|\$/.test(sentence)).join(' ') || 'See the dates and updated flights below.');
    extension.append('<p><a href="#extension-flights">See the flight and fare for these dates</a></p>');
    $('#air-travel').append(flightLink);
  }
  if ($('#flight-alternatives').length) {
    decision.append('<aside class="trip-decision-link"><div><h3>Other flight routes and dates</h3><p>Compare the schedules and connections with the flights in this plan.</p></div><a href="#flight-alternatives">See flight alternatives</a></aside>');
  }
  const variants = $('#planning-variants');
  if (variants.find('.variant-grid > article').length > 1) decision.append(variants);
  else variants.remove();

  const risks = chapter($, 'risks', 'Risks and flexibility').appendTo(main);
  risks.append($('#health-check'));
  const fire = $('#wildfire-evidence');
  const fireLog = $('.fire-risk-log');
  if (fire.length) {
    risks.append('<aside class="trip-risk-note"><h3>Wildfire closures</h3><p>Check the reserve and road notices before heading to Zingaro. Use Guidaloca or Playa if local authorities confirm access.</p><a href="#wildfire-evidence">Incident log and live alerts</a></aside>');
  } else if (fireLog.length) {
    fireLog.attr('id','wildfire-log');
    risks.append('<aside class="trip-risk-note"><h3>Wildfire and road alerts</h3><p>Check conditions before outdoor days. Follow local closures and use the flexibility in your day-by-day plan.</p><a href="#wildfire-log">Wildfire notes by stop</a></aside>');
  }
  const flexibility = $('#what-would-make-this-trip-easier');
  const review = flexibility.find('#firsthand-review');
  if (review.length) {
    const ranking = review.children('p').last();
    $('#recommendation-evidence').append($('<p class="trip-ranking-note"></p>').append(ranking.contents()));
    ranking.remove();
    flexibility.append(review.addClass('trip-context-note'));
  }
  risks.append(flexibility, $('#recommendation-evidence'));

  const booking = chapter($, 'booking', 'Before you book');
  const todo = $('#todo .todo-block').first().find('li').slice(0, 3);
  const checklist = $('<ul class="trip-booking-checklist"></ul>');
  if (todo.length) checklist.append(todo.clone());
  else checklist.append('<li>Check the flight connections, family total, and entry requirements before paying.</li>');
  booking.append(checklist);
  booking.append($('#air-travel, #budget, #entry, #todo, #packing').toArray().sort((a,b) =>
    ['air-travel','budget','entry','todo','packing'].indexOf(a.attribs.id) - ['air-travel','budget','entry','todo','packing'].indexOf(b.attribs.id)
  ));

  const appendix = $('<details id="appendix" class="divider trip-appendix"><summary>Appendix · sources and planning notes</summary></details>');
  $('#recommendation-evidence .fact-ledger').attr('id','score-sources');
  appendix.append($('#recommendation-evidence .fact-ledger, #recommendation-readiness .verification-log, #recommendation-readiness > .flight-audit-card'));
  appendix.append($('#social'));
  appendix.append($('#wildfire-evidence, #timing, #best-window, #balance, #status'));
  main.prepend($('#overview'), $('#kids-favorites'), $('#why-this-trip'), $('#calendar'), $('#itinerary'),
    $('#stays'), $('#getting-around'), tips, decision, risks, booking, appendix);

  const links = $('nav.site-nav .site-nav-links').first();
  links.children('a[href^="#"]').remove();
  for (const [id,label] of [
    ['overview','Trip at a Glance'], ['kids-favorites','Kids’ Top 8'], ['why-this-trip','Route Highlights'], ['calendar','Week at a Glance'],
    ['itinerary','Day by Day'], ['stays','Where We Stay'], ['getting-around','Getting Around'], ['tips','Travel Tips'], ['decision-zone','Decide'],
    ['risks','Risks and Flexibility'], ['booking','Before You Book'], ['appendix','Appendix'],
  ]) {
    if ($(`#${id}`).length) links.append($('<a></a>').attr('href','#'+id).text(label));
  }
  $('link[rel="stylesheet"][href*="/itinerary.css"]').attr('href','../../assets/css/itinerary.css?v=shortlist-visible-timeline');
  $('script[src*="/itinerary.js"]').attr('src','../../assets/js/itinerary.js?v=shortlist-reading-order');
}

function deduplicateTripPhotos($) {
  syncHeroCarousel($, {maxPhotos: 1});
  const seen = new Set();
  const photos = $('.pvcar img[src], #itinerary .carousel img[src], #stays img[src], #unique-experience-guide img[src], #photo-guide img[src]');
  // A guide can reserve an itinerary frame when no distinct photo shows its exact location.
  const guideFrames = photos.filter('[data-guide-transfer]');
  const orderedPhotos = [...guideFrames.toArray(), ...photos.not(guideFrames).toArray()];
  orderedPhotos.forEach(element => {
    const image = $(element);
    const path = imageKey(image.attr('src')).replace(/^(?:\.\.\/)+/, '');
    if (!path) return;
    if (!photoHashes.has(path) && path.startsWith('assets/img/')) {
      try {
        photoHashes.set(path, createHash('sha256').update(readFileSync(path)).digest('hex'));
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
    const key = photoHashes.get(path) || path;
    if (seen.has(key)) {
      const wrapper = image.closest('.pg-gitem,figure,picture');
      if (wrapper.length) wrapper.remove();
      else image.remove();
    }
    seen.add(key);
  });
  $('#photo-guide .pg-gallery').filter((_, gallery) => !$(gallery).find('img[src]').length).remove();
  const gallerySize = $('#photo-guide .pg-gitem img').length;
  $('#photo-guide .pg-wrap > summary').find('*').filter((_, node) => !$(node).children().length && /\d+ reference photos/.test($(node).text()))
    .each((_, node) => $(node).text($(node).text().replace(/\d+ reference photos/, gallerySize ? gallerySize + ' reference photos' : 'Photo locations and shooting notes')));
  $('.carousel').each((_,element)=>{
    const carousel = $(element);
    const count = carousel.find('> .track > figure').length;
    if (!count) {carousel.remove();return;}
    carousel.attr('data-n',count);
    carousel.find('> .counter').html('<span class="cur">1</span> / '+count);
    const dots = carousel.find('> .dots').empty();
    for(let i=0;i<count;i++) dots.append(`<button class="dot" data-i="${i}" aria-label="Photo ${i+1}"></button>`);
    if(count===1) carousel.addClass('single-trip-photo');
  });
}

module.exports = { arrangeShortlist, deduplicateTripPhotos };
