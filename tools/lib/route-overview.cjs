'use strict';

const logistics = require('../../src/_data/tripLogistics.json');
const { tripRoute, composedRoute } = require('./trip-route.cjs');
const { baseColor } = require('./trip-days.cjs');

const money = value => Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function removeIndented(element) {
  const previous = element[0]?.prev;
  if (previous?.type === 'text' && !previous.data.trim()) previous.data = '';
  element.remove();
}

function addRouteOverview($, trip) {
  const overview = $('#overview').first();
  const map = $('#map').first();
  const route = trip.estimated ? composedRoute(trip) : tripRoute(trip);
  if (!map.length) return;
  const strip = $('<div class="route-strip"></div>');
  const bases = $('<ol class="trip-route-bases" aria-label="Lodging bases in travel order"></ol>');
  route.bases.forEach(({name, nights, start}, index) => {
    const date = dateLabel.format(start);
    const marker = $('<strong></strong>').text(name);
    const stay = $('<li></li>').attr({style: '--nights:' + nights + ';--base:' + baseColor(trip,route.bases[index],index), 'data-base': index, title: date + ' check-in'});
    stay.append($('<div class="trip-route-base-heading"></div>').append(marker, $('<span></span>').text(nights + (nights === 1 ? ' night' : ' nights'))));
    const theme = logistics[trip.slug]?.stays[index]?.theme;
    if (theme) stay.append($('<p class="trip-route-base-theme" hidden></p>').text(theme));
    bases.append(stay);
  });
  const endpoint = (point, label) => $('<span class="route-endpoint"></span>')
    .append($('<small></small>').text(label), $('<strong></strong>').text(point ? point.n : 'Gateway to confirm'));
  strip.append(endpoint(route.endpoints[0], '✈ Arrival'), bases, endpoint(route.endpoints[1], '✈ Departure'));

  // Keep the map anchor when bringing older pages in line with the shortlist.
  if (map.parent().is('.trip-at-a-glance')) map.before(strip);
  else if (overview.length) {
    const content = $('<div class="trip-at-a-glance"></div>').append(strip, map);
    const heading = overview.children('.section-label').first();
    if (heading.length) heading.after(content);
    else overview.prepend(content);
  } else map.prepend(strip);

  const readiness = $('#recommendation-readiness');
  const old = readiness.children('.evidence-summary-grid');
  overview.find('.ocard').filter((_, card) =>
    /^(route|lodging split|budget|budget truth)$/i.test($(card).children('.eyebrow').first().text().trim())
  ).each((_, card) => removeIndented($(card)));
  const { totalBaked } = trip.scorecard;
  const budget = trip.budget || trip.scorecard.budget;
  const score = $('<article></article>').append('<span>Family fit</span>', $('<strong></strong>').text(totalBaked + '/55'),
    $('<meter min="0" max="55" aria-label="Family-fit score out of 55"></meter>').attr('value', totalBaked));
  const cost = $('<article></article>').append('<span>Estimated family total</span>',
    $('<strong></strong>').text(money(budget.floorUsd) + '–' + money(budget.ceilUsd)),
    $('<p></p>').text(budget.ceilUsd <= 15000 ? 'High case under $15,000' : budget.floorUsd > 15000 ? 'Low case over $15,000' : 'Range crosses $15,000'));
  const facts = $('<div class="route-facts evidence-summary-grid"></div>').append(score, cost);
  removeIndented(old);
  if (overview.length) overview.append(facts);
  else readiness.prepend(facts);
  const tasks = $('<div class="route-booking-tasks"></div>');
  for (const card of old.children().slice(1,3).toArray()) {
    const title = $(card).find('strong').text();
    const detail = $(card).find('p').text();
    if (title && detail) {
      const label = $(card).find('span').first().text();
      const task = label === 'How solid are the estimates?' ? 'Recheck unquoted costs' : title;
      const item = $('<li></li>').append($('<strong></strong>').text(task), $('<span></span>').text('. ' + detail));
      if (label === 'Flight booking') item.addClass('flight-booking-task');
      tasks.append(item);
    }
  }
  const checklist = $('#booking .trip-booking-checklist');
  if (checklist.length) checklist.append(tasks.children());
  else if (tasks.children().length) $('#todo, #air-travel').first().append($('<ul class="trip-booking-checklist"></ul>').append(tasks.children()));

  const mapData = {
    endpoints: route.endpoints.map(point => point && {name: point.n, lat: point.lat, lng: point.lng}),
    bases: route.bases.flatMap((base,index) => base.point ? [{
      name:base.name,nights:base.nights,color:baseColor(trip,base,index),lat:base.point.lat,lng:base.point.lng,
    }] : []),
  };
  if (trip.estimated && mapData.bases.length) {
    const payload = JSON.stringify(mapData).replace(/</g, '\\u003c');
    const composerScript = $('script[src*="composer-shell.js"]');
    composerScript.before('<script src="../../assets/js/route-map.js"></script><script>window.__COMPOSER_ROUTE__=' + payload + ';</script>');
  } else if (mapData.bases.length) {
    const script = $('script').filter((_, node) => $(node).html()?.includes("var map=L.map('tripmap'")).last();
    if (script.length) {
      const payload = JSON.stringify(mapData).replace(/</g, '\\u003c');
      script.before('<script src="../../assets/js/route-map.js"></script>');
      const source = script.html()
        .replace('var active={}, regions={}, counts={};', 'var active={}, regions={}, counts={}; var routeMap=window.createRouteMap(L,map,' + payload + ');')
        .replace('active[k]=true;counts[k]=0;', 'active[k]=false;counts[k]=0;')
        .replace('checked autocomplete="off"', 'autocomplete="off"')
        .replace(/var arr=region==='all'\?pts\.map\(function\(p\)\{return \[p\.lat,p\.lng\];\}\):regions\[region\];/, "if(region==='all'){ routeMap.fit(); return; } var arr=regions[region];")
        .replace("if(b.dataset.region==='all')showAllLayers();", "if(b.dataset.region==='all'){ routeMap.clearDetails(active, render); }else{showAllLayers();}");
      script.html(source);
      const controls = map.find('.mapbtns');
      const buttons = controls.find('button[data-region]');
      buttons.filter((_, button) => {
        const region = $(button).attr('data-region');
        const points = trip.mapPoints.filter(point => point.r === region);
        return points.length && points.every(point => point.t === 'flight' || /airport/i.test(point.n));
      }).remove();
      const regions = new Set(['all', ...route.bases.map(base => base.point?.r).filter(Boolean)]);
      const ordered = [...regions].flatMap(region => controls.find('button[data-region]').filter((_, button) =>
        $(button).attr('data-region') === region).toArray());
      controls.contents().filter((_, node) => node.type === 'text' && !node.data.trim()).remove();
      controls.prepend(...ordered);
    }
  }
  if (map.find('.mapbtns').length && !trip.estimated) map.find('.mapbtns').after('<p class="route-map-note">Lines show the order of stays. Use Layers or an area button to show sights.</p>');
  $('head').append('<link rel="stylesheet" href="../../assets/css/route-overview.css">');
}

module.exports = { addRouteOverview };
