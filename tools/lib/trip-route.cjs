'use strict';

const { load } = require('cheerio');
const { tripWindows } = require('../../src/_data/decisionProfile.json');

const arrivalAirports = {
  'madeira-kefalonia': ['Madeira Airport', 'Kefalonia Airport'],
  'madeira-sicily': ['Madeira Airport', 'Catania Airport'],
  'portugal-algarve-sicily': ['Faro Airport', 'Catania Airport'],
  'portugal-sicily': ['Lisbon Airport', 'Catania Airport'],
  'sicily-rome': ['Catania Airport', 'Rome Fiumicino Airport'],
  'venice-rome-sicily': ['Venice Marco Polo Airport', 'Catania Airport'],
  'greece-cyclades': ['Athens Airport', 'Athens Airport'],
  'canary-islands': ['Tenerife South Airport', null],
  'iceland': ['Keflavík International Airport', 'Keflavík International Airport'],
  'spain': ['Madrid-Barajas', 'Malaga Airport'],
  'madeira-crete': ['Madeira Airport', null],
  'portugal-crete': ['Lisbon Airport', null],
};

// These older itineraries do not number every night's lodging in their daily facts.
const staysByTrip = {
  'greece-cyclades': [['Athens', 2], ['Naxos', 4], ['Paros', 2], ['Milos', 3], ['Athens airport hotel', 1]],
  'italy-salento-amalfi': [['Gallipoli', 4], ['Maratea', 3], ['Sorrento', 5]],
  'madeira-crete': [['Funchal', 4], ['Lisbon airport hotel', 1], ['Chania', 6], ['Rethymno', 2]],
  'short-joshua-tree': [['Burbank', 1], ['Joshua Tree', 4]],
  'short-alaska': [['Seward', 3], ['Girdwood', 4]],
};

const pointAliases = {
  Venice: 'Cannaregio family base',
  'San Francisco': 'Golden Gate',
  'Taormina coast': 'Taormina + Isola Bella',
  'La Laguna / TFN or TFS airport buffer': 'Tenerife North Airport',
  Madeira: 'Funchal base',
  Kefalonia: 'Sami / Agia Efimia base',
  'Kefalonia (Sami/Agia Efimia)': 'Sami / Agia Efimia base',
  Lisbon: 'Baixa / Chiado base',
  Burbank: 'Hollywood Burbank Airport',
  'Olbia area': 'Pittulongu Beach',
  Antalya: 'Kaleici Old Harbor',
  'Santa Maria Navarrese / Baunei': 'Pedra Longa',
};

const normalize = text => String(text || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const plain = html => {
  const value = String(html ?? '');
  return /[&<]/.test(value) ? load(value).text() : value;
};
const nightMs = 86_400_000;

function matchPoint(name, points) {
  const alias = pointAliases[name];
  const matchingAlias = alias && points.find(point => point.n.startsWith(alias));
  if (matchingAlias) return matchingAlias;
  const terms = normalize(name).split(' ').filter(term => term.length > 2 && !['airport', 'hotel', 'base'].includes(term));
  return points.map(point => {
    const label = normalize(point.n);
    if (/\bairport\b/.test(label) && !/airport/i.test(name)) return { point, score: 0 };
    const labelWords = label.split(' ');
    if (!labelWords.includes(terms[0])) return { point, score: 0 };
    const all = terms.filter(term => labelWords.includes(term)).length;
    const score = all ? all * 4 + (label.includes(normalize(name)) ? 5 : 0)
      + (/\b(base|lodging|town|promenade|old harbor|apartment)\b/.test(label) ? 2 : 0)
      - (/\b(airport|cable car|transfer)\b/.test(label) && !/airport/.test(name) ? 9 : 0) : 0;
    return { point, score };
  }).filter(item => item.score > 0).sort((a,b) => b.score - a.score)[0]?.point
    || points.find(point => normalize(point.r) === normalize(name) && !/airport/i.test(point.n));
}

function tripRoute(trip) {
  const days = trip.itinerary.days;
  const window = tripWindows[trip.slug];
  const firstSleep = days.find(day => day.facts.some(fact => fact.label === 'Sleep' && !/^(overnight|in the air|on the red-eye)/i.test(plain(fact.valueHtml))));
  const firstNight = dayDate(firstSleep) ?? Date.parse(window[1]) - trip.scorecard.pto.nights * nightMs;
  const points = trip.mapPoints || [];
  let stays = staysByTrip[trip.slug];
  if (!stays) {
    stays = [];
    for (const day of days) {
      const sleep = plain(day.facts.find(fact => fact.label === 'Sleep')?.valueHtml).trim();
      if (!sleep || /^(home\b|overnight\b|in the air|on the red-eye)/i.test(sleep)) continue;
      const [name, detail] = sleep.split(/\s+[·–—-]\s+/);
      const previous = stays.at(-1);
      if (previous && (normalize(previous[0]) === normalize(name) || /^same apartment|^same hotel|^same lodging/i.test(name)
        || /^night [2-9]\b|^final .*night/i.test(sleep) || (detail && /^night [2-9]\b/i.test(detail)))) previous[1]++;
      else stays.push([name.replace(/\s+night \d+(?: of \d+)?$/i, '').trim(), 1]);
    }
  }
  // The first, numbered lodging entries are more precise than free-text carry-over
  // records on older pages. Use them when they cover the whole trip.
  if (!staysByTrip[trip.slug]) {
    const declared = days.flatMap(day => {
      const sleep = plain(day.facts.find(fact => fact.label === 'Sleep')?.valueHtml);
      const match = sleep.match(/^(.+?)\s*[·–—-]?\s*night 1 of (\d+)/i);
      return match ? [[match[1].trim(), Number(match[2])]] : [];
    });
    if (declared.reduce((sum, [, nights]) => sum + nights, 0) === trip.scorecard.pto.nights) stays = declared;
  }

  const airports = points.filter(point => /\bairport\b|international jetport|ted stevens anchorage international|madrid-barajas/i.test(point.n)
    && !/near-airport|hotel|buffer|soak/i.test(point.n));
  const endpointNames = arrivalAirports[trip.slug];
  const endpoints = endpointNames
    ? endpointNames.map(name => name && airports.find(point => normalize(point.n).startsWith(normalize(name))))
    : [airports[0], airports.at(-1)];

  if (trip.slug === 'hawaii') {
    endpoints[0] = {n:'Honolulu Airport (HNL)',lat:21.3187,lng:-157.9224};
    endpoints[1] = {n:'Kona Airport (KOA)',lat:19.7388,lng:-156.0456};
  }
  if (trip.slug === 'croatia') {
    endpoints[0] = {n:'Split Airport (SPU)',lat:43.5389,lng:16.298};
    endpoints[1] = {n:'Dubrovnik Airport (DBV)',lat:42.5614,lng:18.2682};
  }
  if (trip.slug === 'portugal' || trip.slug === 'greece-via-lisbon') {
    endpoints[0] = {n:'Lisbon Airport (LIS)',lat:38.7742,lng:-9.1342};
    endpoints[1] = trip.slug === 'portugal'
      ? {n:'Madeira Airport (FNC)',lat:32.6979,lng:-16.7745}
      : {n:'Chania Airport (CHQ)',lat:35.5317,lng:24.1497};
  }

  let date = firstNight;
  return {
    endpoints,
    bases: stays.map(([name, nights]) => {
      const start = date;
      date += nights * nightMs;
      return { name, nights, start, point: matchPoint(name, points) };
    }),
  };
}

function dayDate(day) {
  const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const date = plain(day?.eyebrow).toLowerCase().match(/\b([a-z]{3})\s+(\d{1,2})\b/);
  return date && months.includes(date[1]) ? Date.UTC(2027,months.indexOf(date[1]),Number(date[2])) : null;
}

function composedRoute(combo) {
  const startPoints = require('../../src/_data/composer/legs/' + combo.startId + '.json').mapPoints;
  const endPoints = require('../../src/_data/composer/legs/' + combo.partnerId + '.json').mapPoints;
  const destination = (name, points) => matchPoint(name, points) || points.find(point => !/airport/i.test(point.n));
  const firstPoint = destination(combo.startName, startPoints);
  const lastPoint = destination(combo.partnerName, endPoints);
  let date = Date.parse(combo.departDate) + nightMs;
  const stops = [
    [combo.startName, combo.legNightsA, firstPoint],
    [combo.transfer.via.join(' / ') || 'Transfer night', combo.edgeNights],
    [combo.partnerName, combo.legNightsB, lastPoint],
  ];
  return { endpoints:[null,null], bases:stops.filter(([,nights]) => nights > 0).map(([name,nights,point]) => {
    const stay = {name,nights,point,start:date};
    date += nights * nightMs;
    return stay;
  }) };
}

module.exports = { tripRoute, composedRoute, dayDate, normalize, plain, nightMs };
