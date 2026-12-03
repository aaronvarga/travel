'use strict';

const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const photoHashes = new Map();
const { axes } = require('../scorecard.manifest.json');
const { formatDisplayDates } = require('./display-date.cjs');
const { syncHeroCarousel, imageKey } = require('./hero-carousel.cjs');

const money = value => '$' + Number(value).toLocaleString('en-US');

function chapter($, id, title) {
  return $('<section class="divider trip-chapter"></section>').attr('id', id)
    .append($('<div class="section-label"></div>').append($('<h2></h2>').text(title)));
}

function placeTripOverview($, trip, familyCase) {
  const overview = $('#overview');
  const swimReason = trip.slug === 'sicily-west' ? overview.find('.pcard p').first().text().split('. ')[0] : '';
  const headline = swimReason || familyCase?.headline || overview.find('.section-label h2').first().text();
  const hero = $('.pv-lead, .pvlead').first();
  if (headline && hero.length) hero.after($('<p class="trip-hero-reason"></p>').text(headline));

  overview.children('.section-label').replaceWith(chapter($, '', 'The trip in one screen').children());
  const route = $('<div class="trip-at-a-glance"></div>').insertAfter(overview.children('.section-label').first());
  const bases = $('<ol class="trip-route-bases" aria-label="Places to stay in order"></ol>').appendTo(route);
  $('#stays .stay-area').each((_, element) => {
    const card = $(element).parent();
    const heading = card.find('h3,h4').first().text().trim();
    const dates = formatDisplayDates(heading).match(/(\d{1,2}\/\d{1,2}\/2027)\s*[–—-]\s*(\d{1,2}\/\d{1,2}\/2027)/);
    const dayCount = dates && (Date.parse(dates[2]) - Date.parse(dates[1])) / 86_400_000;
    const nights = (heading + ' ' + card.text()).match(/\b(\d+) nights?/)?.[0] || (dayCount > 0 ? dayCount + (dayCount === 1 ? ' night' : ' nights') : '');
    const name = heading.replace(/\s*·\s*(?:\d|Jun).*$/,'');
    bases.append($('<li></li>').append($('<strong></strong>').text(name), $('<span></span>').text(nights)));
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
  const note = $('<details class="verification-log"><summary>More about this route</summary></details>');
  const rank = overview.children('.tldr');
  rank.contents().filter((_, node) => node.type === 'text').each((_, node) => {
    node.data = node.data.split(/(?<=[.!?])\s+/).filter(sentence => !sentence.includes('$')).join(' ');
  });
  note.append(overview.children().not('.section-label,.trip-at-a-glance,#recommendation-readiness'));
  if (note.children().length > 1) $('#why-this-trip').append(note);
}

function placeBeachTips($) {
  const highlights = $('#why-this-trip');
  const reports = $('#social');
  if (!reports.length || !highlights.length) return;
  const cards = highlights.find('.plan-grid > .pcard, .list-card');
  const topics = /favignana|zingaro|scopello|guidaloca|san vito|cefalu|taormina|isola bella|comino|għadira|mallorca|bonifacio|algarve|cascais|cal(o|a) |ortigia|etna|madeira|trapani|venice|rome|erice|lido burrone/gi;
  reports.find('> .plan-grid > .pcard').each((_, element) => {
    const report = $(element);
    const terms = (report.children('h3').text() + ' ' + report.children('p').first().text()).toLowerCase().match(topics) || [];
    const target = cards.toArray().find(card => terms.some(term => $(card).text().toLowerCase().includes(term)));
    if (!target) return;
    const tip = $('<details class="beach-local-tip"><summary></summary></details>');
    tip.find('summary').text(report.children('h3').text());
    tip.append(report.children().not('h3'));
    $(target).append(tip);
    report.remove();
  });
  reports.find('h2').text('More traveler and local tips');
  if (reports.find('.pcard, a').length) highlights.append(reports);
  else reports.remove();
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

function arrangeShortlist($, trip, familyCase) {
  const main = $('main').first();
  placeTripOverview($, trip, familyCase);
  placeBeachTips($);
  placeBudget($);
  placeRating($, trip);
  if (trip.slug === 'sicily-west') $('#stays .section-label h2').text('Four bases, ending with four nights near the ferry');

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
  if ($('#flight-alternatives').length) decision.append('<p><a href="#flight-alternatives">Compare flight routes and alternative dates</a></p>');
  const variants = $('#planning-variants');
  if (variants.find('.variant-grid > article').length > 1) decision.append(variants);
  else variants.remove();

  const risks = chapter($, 'risks', 'Risks and flexibility').appendTo(main);
  const fire = $('#wildfire-evidence');
  const fireLog = $('.fire-risk-log');
  if (fire.length) {
    risks.append('<aside class="tip"><strong>Wildfires can close trails and roads.</strong><p>Check the reserve and road notices before heading to Zingaro. Use Guidaloca or Playa if local authorities confirm access.</p><a href="#wildfire-evidence">Read the incident log and live-alert links</a></aside>');
  } else if (fireLog.length) {
    fireLog.attr('id','wildfire-log');
    risks.append('<aside class="tip"><strong>Check wildfire and road alerts before outdoor days.</strong><p>Follow local closures and use the flexibility in your day-by-day plan.</p><a href="#wildfire-log">See the wildfire notes for each stop</a></aside>');
  }
  risks.append($('#what-would-make-this-trip-easier, #health-check, #recommendation-evidence'));

  const booking = chapter($, 'booking', 'Before you book');
  const todo = $('#todo .todo-block').first().find('li').slice(0, 3);
  const checklist = $('<ul class="trip-booking-checklist"></ul>');
  if (todo.length) checklist.append(todo.clone());
  else checklist.append('<li>Check the flight connections, family total, and entry requirements before paying.</li>');
  booking.append(checklist);
  booking.append($('#air-travel, #budget, #entry, #todo, #packing').toArray().sort((a,b) =>
    ['air-travel','budget','entry','todo','packing'].indexOf(a.attribs.id) - ['air-travel','budget','entry','todo','packing'].indexOf(b.attribs.id)
  ));

  const appendix = $('<details id="appendix" class="divider trip-appendix"><summary>Appendix · sources, Instagram and planning notes</summary></details>');
  $('#recommendation-evidence .fact-ledger').attr('id','score-sources');
  appendix.append($('#recommendation-evidence .fact-ledger, #recommendation-readiness .verification-log, #recommendation-readiness > .flight-audit-card'));
  appendix.append($('#instagram, #wildfire-evidence, #timing, #best-window, #tips, #balance, #status, #photo-guide, #food-guide'));
  main.prepend($('#overview'), $('#kids-favorites'), $('#why-this-trip'), $('#calendar'), $('#itinerary'),
    $('#unique-experience-guide'), $('#stays'), $('#getting-around'), decision, risks, booking, appendix);

  const links = $('nav.site-nav .site-nav-links').first();
  links.children('a[href^="#"]').remove();
  for (const [id,label] of [
    ['overview','Trip at a Glance'], ['kids-favorites','Kids’ Top 8'], ['why-this-trip','Highlights and Beaches'], ['calendar','Week at a Glance'],
    ['itinerary','Day by Day'], ['unique-experience-guide','Unique Experience Guide'], ['stays','Where We Stay'], ['getting-around','Getting Around'], ['decision-zone','Decide'],
    ['risks','Risks and Flexibility'], ['booking','Before You Book'], ['appendix','Appendix'],
  ]) {
    if ($(`#${id}`).length) links.append($('<a></a>').attr('href','#'+id).text(label));
  }
  $('link[rel="stylesheet"][href*="/itinerary.css"]').attr('href','../../assets/css/itinerary.css?v=shortlist-reading-order');
  $('script[src*="/itinerary.js"]').attr('src','../../assets/js/itinerary.js?v=shortlist-reading-order');
}

function deduplicateTripPhotos($) {
  syncHeroCarousel($, {maxPhotos: 1});
  const seen = new Set();
  const photos = $('.pvcar img[src], #itinerary .carousel img[src], #stays img[src], #unique-experience-guide img[src], #photo-guide img[src]');
  photos.each((_,element) => {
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
