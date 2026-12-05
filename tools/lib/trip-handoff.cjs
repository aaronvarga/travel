'use strict';

const { addRegionalHazards } = require('./regional-hazards.cjs');
const { addStayMaps } = require('./stay-maps.cjs');
const { addDaySourcedGuides } = require('./day-sourced-guides.cjs');
const { arrangeDays, arrangeExpandedDays, baseColor, dateOnly } = require('./trip-days.cjs');
const { tripRoute, composedRoute, normalize, dayDate } = require('./trip-route.cjs');
const supplements = require('../../src/_data/tripHandoff.json');
const { roundSlugs } = require('../../src/_data/familyRounds.js');
const { activeTrips } = require('../../src/_data/hub.js')();
const roundTwo = activeTrips.filter(trip => roundSlugs[1].includes(trip.slug));
const guides = [['beach-guide','Swim'],['food-guide','Eat'],['photo-guide','Photo'],['unique-experience-guide','Experiences'],['trail-guide','Trails']];
const money = value => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
const phrases = value => value.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ž])/).filter(Boolean);
const heading = ($, title) => $('<div class="section-label"></div>').append($('<h2></h2>').text(title));
const chapter = ($, id, title) => $('<section class="divider"></section>').attr('id',id).append(heading($,title));

function findDay(days, label, allowRelated = false) {
  const key = normalize(label);
  if (key.length < 4) return null;
  const labels = day => [day.heading, ...day.spots.map(spot => spot.name),
    ...day.facts.filter(fact => /^(swim|main plan|beach|morning)$/i.test(fact.label)).map(fact=>fact.valueHtml),
  ].map(normalize);
  const names = [key,normalize(label.split(',')[0])].filter(name=>name.length>=5);
  const exact=days.find(day=>labels(day).some(value=>names.some(name=>value.includes(name))));
  if (exact || !allowRelated) return exact;
  const words = new Set(key.split(' ').filter(word => word.length > 3 && !['beach','harbor','view','road','over','walk','boat','rock','from','town','look','coast','spot','sunset'].includes(word)));
  return days.map(day=>({day,score:Math.max(0,...labels(day).map(value=>value.split(' ').filter(word=>words.has(word)).length))}))
    .filter(match=>match.score >= 1).sort((a,b)=>b.score-a.score)[0]?.day;
}

function matchesBase(name, base) {
  const key = normalize(base.name.split(/\s*[/·(]\s*/)[0]);
  const area = normalize(name);
  return key.length > 2 && (area.includes(key) || (area.length > 2 && key.includes(area)));
}

function dayLink($, day) {
  return $('<a class="field-day-link"></a>').attr('href','#'+day.id).text(/^day\s/i.test(day.badge) ? day.badge : 'Day '+day.badge);
}

function linkBeachDays($, section, trip) {
  const days = trip.itinerary?.days || [];
  const links = supplements[trip.slug]?.beachDays;
  const options = supplements[trip.slug]?.beachDayOptions || [];
  section.find('.beach-grid .guide-card').each((_, node) => {
    const card = $(node);
    const name = card.children('h4').text();
    if (links?.[name] === null) return;
    const day = days.find(day => day.id === links?.[name]) || findDay(days, name);
    if (day) {
      const link = dayLink($, day);
      if (options.includes(name)) link.append(' option');
      card.children('.swim-meta').append(' · ', link);
    }
  });
}

function groupFoodRows($, section, trip, route) {
  const panel = section.find('.guide-panel-body').first();
  const original = panel.children('.guide-region').not('.dessert-guide').toArray();
  if (!original.length) return;
  route.bases.forEach((base,index) => {
    const matched = original.filter(node => matchesBase($(node).children('h3').text(),base)
      && $(node).parent().is(panel) && !$(node).hasClass('field-eat-base'));
    if (!matched.length) return;
    const group = $('<section class="field-eat-base"></section>').attr('style','--base:'+baseColor(trip,base,index));
    if (matched.length===1) {
      const region=$(matched[0]).addClass('field-eat-base').attr('style','--base:'+baseColor(trip,base,index));
      panel.prepend(region);
      return;
    }
    const broad = matched.find(node=>normalize($(node).children('h3').text())===normalize(base.name));
    const areas = matched.map(node=>$(node).children('h3').text());
    if (broad) {
      // A general base list and a local list can share one heading and card grid.
      group.append($('<h3></h3>').text(areas.find(area=>normalize(area)!==normalize(base.name)) || base.name));
      const cards = $('<div class="guide-grid"></div>');
      for (const node of matched) {
        const region = $(node);
        cards.append(region.children('.guide-grid').children());
        region.remove();
      }
      group.append(cards);
    } else {
      group.append($('<h3></h3>').text('From '+base.name));
      for (const node of matched) {
        const area = $(node).children('h3');
        const location = area.text();
        const label = location.startsWith(base.name+' · ') ? location.slice(base.name.length+3) : location;
        area.replaceWith($('<h4 class="field-food-area"></h4>').text(label));
        group.append(node);
      }
    }
    panel.prepend(group);
  });
  const inOrder = panel.children('.field-eat-base').toArray().reverse();
  if (inOrder.length) panel.prepend(inOrder);
}

function linkPhotoSpots($, section, trip) {
  const days = trip.itinerary?.days || [];
  section.find('.pg-spot').each((_, node) => {
    const spot = $(node);
    const name = spot.find('.pg-spot-head h3').first();
    const knownDay = supplements[trip.slug]?.photoDays?.[name.text()];
    const exact = days.find(day=>day.id===knownDay) || findDay(days,name.text());
    const day = exact || findDay(days,name.text(),true);
    if (day) {
      const link = exact ? dayLink($,day) : dayLink($,day).prepend('Related ');
      const date = spot.find('.pg-tag').first();
      if (date.length) {
        date.addClass('photo-spot-timing').append(' · ', link);
      } else {
        name.after(link);
      }
    }
    spot.find('.photo-reference-figure img').each((_, image) => {
      if ($(image).parents('a').length) return;
      const link = $('<a class="field-photo-link" target="_blank" rel="noopener"></a>').attr({
        href:$(image).attr('src'),
        'aria-label':'Open photo of '+(name.text() || $(image).attr('alt')),
      });
      const frame = $(image).parent('picture').length ? $(image).parent() : $(image);
      frame.before(link);
      link.append(frame);
    });
  });
}

function createFieldGuide($, trip, route) {
  const found = guides.filter(([id]) => $('#'+id).length);
  if (!found.length) return null;
  const field = chapter($,'field-guide',trip.slug === 'short-joshua-tree'
    ? 'Eat, hike and take photos' : 'Swim, eat, explore and take photos');
  field.children('.section-label').prepend('<p class="eyebrow">Field guide</p>');
  const tabs = $('<div class="field-guide-tabs" role="tablist" aria-label="Field guide"></div>');
  field.append(tabs);
  for (const [id,label] of found) {
    const section = $('#'+id).first();
    const tabId = 'tab-'+id;
    tabs.append($('<button type="button" role="tab"></button>').attr({
      id:tabId,'aria-controls':id,'aria-selected':String(id===found[0][0]),tabindex:id===found[0][0]?'0':'-1',
    }).text(label));
    section.attr({role:'tabpanel','aria-labelledby':tabId});
    const panel = section.children('.guide-panel');
    if (panel.length) panel.replaceWith(panel.children('.guide-panel-body'));
    section.children('.section-label').addClass('field-guide-panel-title');
    field.append(section);
    if (id==='beach-guide' && !section.hasClass('sourced-guide')) {
      linkBeachDays($,section,trip);
      const notes = $('<details class="swim-notes"><summary>How beaches are ranked and swim safety</summary></details>');
      notes.append(section.find('.guide-method,.guide-note'));
      section.children('.guide-panel-body').append(notes);
    }
    if (id==='food-guide') groupFoodRows($,section,trip,route);
    if (id==='photo-guide') linkPhotoSpots($,section,trip);
  }
  return field;
}

function addVerdict($, decision, trip, familyCase) {
  const {totalBaked} = trip.scorecard;
  const budget = trip.budget || trip.scorecard.budget;
  const rank = roundTwo.findIndex(item => item.slug===trip.slug);
  const row = $('<div class="evidence-summary-grid decision-verdict"></div>');
  const tile = (label,value) => $('<article></article>').append($('<span></span>').text(label),$('<strong></strong>').text(value));
  row.append(tile(rank>=0?'Round 2 rank':'Family fit', (rank>=0?'#'+(rank+1)+' · ':'')+totalBaked+'/55')
    .append($('<a></a>').attr('href','../family-comparison/'+(rank>=0?'?round=2':'')).text(rank>=0?'Compare Round 2 trips':'Compare family trips')));
  const min = budget.floorUsd;
  const max = budget.ceilUsd;
  const confidence = rank>=0 ? roundTwo[rank].evidence?.overallConfidence : activeTrips.find(item=>item.slug===trip.slug)?.evidence?.overallConfidence;
  row.append(tile('Estimated family total',money(min)+'–'+money(max))
    .append($('<p></p>').text(confidence ? 'Estimate confidence is '+confidence+'. See the budget for items that still need quotes.' : 'See the budget for items that still need quotes.')));
  decision.children('.section-label').first().after(row);
  if (!familyCase) return;
  const existing = decision.find('#family-case').first();
  const pair = $('<div class="decision-choices"></div>');
  for (const [type, title, headline, prose] of [
    ['pick','Pick this if…',familyCase.headline,familyCase.caseFor],
    ['skip','Skip this if…',familyCase.againstHeadline,familyCase.caseAgainst],
  ]) {
    if (!prose) continue;
    const items = $('<ul></ul>');
    for (const line of phrases(prose)) items.append($('<li></li>').text(line));
    pair.append($('<article class="pcard family-case-card"></article>').attr('data-choice',type)
      .append($('<h3></h3>').text(title),
        $('<p></p>').attr('id',type==='pick'?'family-case-heading':'family-pass-heading').text(headline),items));
  }
  if (existing.length) {
    existing.children('.family-case-card').remove();
    existing.prepend(pair);
    row.after(existing);
  } else row.after(pair);
}

function appendFerryAndRisks($, decision, trip) {
  const info = supplements[trip.slug];
  if (!info) return;
  const label = id => {
    const day = trip.itinerary.days.find(day => day.id===id);
    return day ? dateOnly.format(dayDate(day)) : '';
  };
  if (info.ferry) {
    const list = $('<ol class="decision-ferry-list"></ol>');
    for (const [id,state,note] of info.ferry.steps) {
      const link = $('<a></a>').attr('href','#'+id).append(
        $('<time data-preserve-date></time>').text(label(id)), $('<span></span>').text('· '+state));
      list.append($('<li></li>').append(link,$('<p></p>').text(note)));
    }
    decision.find('.decision-choices').first().after($('<section class="pcard decision-ferry"></section>')
      .append($('<h3></h3>').text(info.ferry.title),list));
  }
  if (info.risks) {
    const cards = $('<div class="decision-risk-grid"></div>');
    for (const [id,title,impact,trigger,fallback,href,link] of info.risks) {
      const head = $('<div class="decision-risk-heading"></div>').append($('<h4></h4>').text(title),
        $('<a class="decision-risk-date" data-preserve-date></a>').attr('href','#'+id).text(label(id)));
      const card = $('<article class="pcard"></article>').attr('data-impact',impact).append(
        $('<span class="decision-risk-impact"></span>').text(impact),head,
        $('<p></p>').append('<strong>If </strong>', $('<span></span>').text(trigger)),
        $('<p></p>').append('<strong>Then </strong>', $('<span></span>').text(fallback)));
      if (href) card.append($('<a class="decision-risk-source"></a>').attr('href',href).text(link));
      cards.append(card);
    }
    const risks = decision.children('#risks').first();
    if (risks.length) risks.children('.section-label').first().after(cards);
    else decision.append($('<h3>Other risks</h3>'),cards);
  }
}

function groupSidebar($) {
  const nav = $('.site-nav .site-nav-links').first();
  if (!nav.length) return;
  const buckets = [
    ['Overview', [['overview','Trip at a glance'], ['kids-favorites', /top 8/i.test($('#kids-favorites h2').first().text()) ? 'Kids’ Top 8' : 'Kids’ favorites'], ['instagram','Instagram']]],
    ['The trip', [[$('#calendar').length ? 'calendar' : 'itinerary','Calendar & days'], ['stays','Where we stay'], ['getting-around','Getting around']]],
    ['Decide', [['decision-zone','Is this the right trip?'], [$('#decision-zone > #health-check.trip-plan-review').attr('id'),'Plan health-check'], ['alternate-dates','Alternate dates'], ['regional-hazards','Regional hazards'], ['recommendation-evidence','How we rated it']]],
    ['Book', [['booking','Before you book'], ['air-travel','Flights'], [$('#budget').length ? 'budget' : 'totals','Budget'],
      ['entry','Passports'], ['packing','Packing'], ['tips','Travel tips']]],
    ['Field guide', guides],
  ];
  nav.addClass('trip-nav-links-grouped').find('a[href^="#"]').remove();
  nav.contents().filter((_,node)=>node.type==='text' && !node.data.trim()).remove();
  for (const [group, links] of buckets) {
    const box = $('<div class="trip-nav-group" role="group"></div>').attr('aria-label',group)
      .append($('<p aria-hidden="true"></p>').text(group));
    for (const [id,label] of links) {
      if (id && $('#'+id).length) box.append($('<a></a>').attr('href','#'+id).text(label));
    }
    if (box.children('a').length) nav.append(box);
  }
}

function applyTripHandoff($, trip, familyCase) {
  const main = $('main').first();
  if (!main.length || !trip.itinerary) return;
  const route=trip.estimated?composedRoute(trip):tripRoute(trip);
  const instagram = $('#instagram').first();
  instagram.find('.instagram-group').each((_, el) => {
    const baseIndex = route.bases.findIndex(base => matchesBase($(el).find('h3').first().text(),base));
    if (baseIndex >= 0) $(el).attr('style','--base:'+baseColor(trip,route.bases[baseIndex],baseIndex));
  });
  arrangeDays($,trip,route);
  addDaySourcedGuides($,trip,route);
  const field=createFieldGuide($,trip,route);
  arrangeExpandedDays($);
  const decision=$('#decision-zone').first().length?$('#decision-zone').first():chapter($,'decision-zone','Is this the right trip?');
  const decisionTitle = decision.children('.section-label').first();
  decisionTitle.find('h2').first().text('Is this the right trip?');
  if (!decisionTitle.children('.eyebrow').length) decisionTitle.prepend('<p class="eyebrow">Decide</p>');
  decision.append($('#family-case').first(),$('#risks').first());
  decision.append($('#why-this-trip').first());
  if (!decision.find('#health-check').length) decision.append($('#health-check').first());
  addVerdict($,decision,trip,familyCase);
  if (roundTwo.some(item => item.slug === trip.slug)) {
    const health = decision.find('#health-check').first().addClass('trip-plan-review');
    decision.children('.decision-verdict, #family-case, .decision-choices').last().after(health);
  }
  appendFerryAndRisks($,decision,trip);
  addRegionalHazards($,decision,trip,route);
  decision.append($('#alternate-dates').first());
  decision.append(decision.children('#extend-stay'));

  const booking=$('#booking').first().length?$('#booking').first():chapter($,'booking','Before you book');
  if (!booking.find('.trip-booking-checklist').length) {
    const items=$('#todo .todo-block').first().find('li').slice(0,3);
    if (items.length) booking.append($('<ul class="trip-booking-checklist"></ul>').append(items.clone()));
  }
  booking.append(...['air-travel','budget','totals','entry','todo','tips','packing'].map(id=>$('#'+id).first()));
  const appendix=$('#appendix').first().length?$('#appendix').first():$('<details class="divider trip-appendix" id="appendix"><summary>Appendix · sources and planning notes</summary></details>');
  for (const id of ['recommendation-evidence','wildfire-evidence']) {
    const section=$('#'+id).first();
    if (section.length) appendix.append(section);
  }
  $('#recommendation-evidence .section-label p').filter((_,node)=>$(node).hasClass('eyebrow') && /budget counts twice/i.test($(node).text())).remove();
  appendix.append(main.children('section, details').not('#overview,#kids-favorites,#instagram,#calendar,#itinerary,#stays,#getting-around,#decision-zone,#booking,#field-guide,#appendix'));
  main.prepend($('#overview').first(),$('#kids-favorites').first(),instagram,$('#calendar').first(),$('#itinerary').first(),$('#stays').first(),$('#getting-around').first(),decision,booking);
  if (field) booking.after(field,appendix);
  else booking.after(appendix);
  main.contents().filter((_,node)=>node.type==='text' && !node.data.trim()).remove();
  main.addClass('trip-handoff');
  groupSidebar($);
  addStayMaps($);
  const cssVersion = decision.children('.trip-plan-review').length || $('#trail-guide.joshua-trail-guide').length
    ? 'plan-health-trails' : 'hazard-columns';
  $('head').append('<link rel="stylesheet" href="../../assets/css/trip-handoff.css?v='+cssVersion+'-day-gutters"><script src="../../assets/js/trip-handoff.js?v=expanded-day" defer></script>');
}

module.exports={applyTripHandoff};
