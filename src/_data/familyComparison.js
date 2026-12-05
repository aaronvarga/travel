const fs = require('node:fs');
const { tripRoute, composedRoute, dayDate, plain, nightMs, normalize } = require('../../tools/lib/trip-route.cjs');
const hub = require('./hub.js');
const shortTrips = require('./shortTrips.js');
const { roundSlugs } = require('./familyRounds.js');
const familyCases = require('./familyCases.json');
const transport = require('./transportLegs.json');

// Upper end of the arrival-day drive, in minutes, from the dated route notes.
// Leave unverified inputs empty so an active dealbreaker cannot silently pass.
const arrivalMax = {
  'mallorca-sicily': 60,
  sicily: 210, 'sicily-west': 45, 'sicily-coast-to-coast': 45, 'sicily-rome': 60,
  'short-sicily': 60, 'sicily-malta': 60, 'sardinia-sicily': 60, 'sardinia-corsica': 130,
  'venice-sicily': 30, 'venice-rome-sicily': 30, 'portugal-sicily': 60,
  'portugal-algarve-sicily': 60, 'madeira-sicily': 30, 'madeira-mallorca': 30,
  'short-madeira': 30, 'short-azores': 30, 'short-iceland': 50, 'short-algarve': 90,
  'switzerland-crete': 0, 'switzerland-sicily': 0, 'greece-ionian': 45,
  'italy-salento-amalfi': 60, 'turkish-riviera': 45, 'slovenia-adriatic': 30,
};

const dateLabel = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',timeZone:'UTC'});
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
const categories = ['Swim', 'Towns', 'Excursions', 'Transfers'];
const kidStatus = {
  fits: 'Good fit',
  'conditional': 'Check details',
  'poor-fit': 'Poor fit',
};

function classify(day, stayStarts, stayDays) {
  const when = dayDate(day);
  const title = normalize(plain(day.heading));
  if (!stayDays.has(when) || stayStarts.has(when)) return 'Transfers';
  if (/\b(beach|swim|sand|snorkel|coves?|lido|lagoon|tide pools?|lava pools?|isola bella|favignana|san vito lo capo|ghadira|golden bay|lido burrone|guidaloca|thermal swim|water day|myrtos|antisamos|praia|playa|poipu recovery|hanalei bay|makris gialos|porto moniz)\b/.test(title)) return 'Swim';
  if (/\b(hik(?:e|ing)|boat|kayak|etna|gorge|levada|summit|climb(?:ing)?|waterfalls?|caves?|cable car|viewpoints?|ridge|forest|glacier|zoo|aquarium|canyon|salt pans|haleakala|catamaran|hall of horrors|carriage roads|cadillac mountain)\b/.test(title)) return 'Excursions';
  return 'Towns';
}

function dayMix(days, bases, travelWindow) {
  const stayStarts = new Set(bases.map(base => base.start));
  const firstDay = Date.parse(travelWindow[0]);
  const lastDay = Date.parse(travelWindow[1]);
  const leisure = new Set(days.map(dayDate).filter(date => date > firstDay && date < lastDay));
  const counts = Object.fromEntries(categories.map(name => [name,0]));
  for (const day of days) counts[classify(day, stayStarts, leisure)]++;
  return counts;
}

module.exports = function () {
  const hubData = hub();
  const trips = [...hubData.activeTrips, ...shortTrips(), ...hubData.excludedTrips].map(trip => {
    const main = JSON.parse(fs.readFileSync(`src/_data/${trip.slug}/main.json`, 'utf8'));
    const { bases } = tripRoute(main);
    const { budget, totalBaked, axes, pto } = main.scorecard;
    const rounds = roundSlugs.flatMap((slugs,index) => slugs.includes(trip.slug) ? [index+1] : []);
    const counts = dayMix(main.itinerary.days, bases, trip.travelWindow);
    const caseNotes = familyCases[trip.slug];
    const fit = trip.metrics?.childActivityFit;
    const kids = fit ? [fit.age13,fit.age8].map(value => kidStatus[value] || value || 'Unrated') : ['Unrated','Unrated'];
    const metric = trip.metrics?.groundHours;
    const planned = transport[trip.slug]?.filter(([mode]) => ['road','rail','sea'].includes(mode));
    const ground = Number.isFinite(metric) ? metric : null;
    const knownGround = planned?.reduce((sum, leg) => sum + leg[2], 0) / 60;
    return {
      slug:trip.slug, name:trip.displayName, href:'../' + trip.slug + '/', rounds, excluded:trip.excluded,
      bases: bases.map(base => ({...base, date:dateLabel.format(base.start), label:base.name + ' · ' + base.nights + 'n'})),
      start: Date.parse(trip.travelWindow[0]), end: Date.parse(trip.travelWindow[1]),
      score:totalBaked, axes, kids, pto:pto.days, nights:pto.nights,
      budget, budgetLabel:usd.format(budget.floorUsd) + '–' + usd.format(budget.ceilUsd),
      budgetPoint:(budget.floorUsd + budget.ceilUsd) / 2,
      moves:Math.max(0, bases.length - 1), arrival:arrivalMax[trip.slug] ?? null,
      counts, dayCount:main.itinerary.days.length, ground:ground ?? (Number.isFinite(knownGround) ? Math.round(knownGround*10)/10 : null), listedTransfersOnly:ground == null,
      pick:caseNotes?.headline || trip.blurb || trip.shortVerdict,
      skip:caseNotes?.againstHeadline || trip.excluded || (pto.days > 8 ? pto.days + ' PTO days exceeds the 8-day limit' : trip.readiness?.reason),
    };
  });
  // Keep the June shortlist together, then other available and reference trips.
  trips.sort((a,b) => Number(b.rounds.includes(3)) - Number(a.rounds.includes(3))
    || Number(b.rounds.includes(1)) - Number(a.rounds.includes(1)));
  for (const combo of require('./composer/combos.json')) {
    const {bases} = composedRoute(combo);
    const {budget, scorecard} = combo;
    const travelWindow = [combo.departDate, combo.returnDate];
    trips.push({
      slug:combo.slug, name:combo.startName + ' + ' + combo.partnerName, href:'../'+combo.slug+'/',
      rounds:[], draft:true, bases:bases.map(base => ({...base, date:dateLabel.format(base.start), label:base.name + ' · ' + base.nights + 'n'})),
      start:Date.parse(combo.departDate), end:Date.parse(combo.returnDate),
      score:scorecard.totalBaked, axes:scorecard.axes, kids:['Unrated','Unrated'], pto:scorecard.pto.days, nights:combo.totalNights,
      budget, budgetLabel:usd.format(budget.floorUsd) + '–' + usd.format(budget.ceilUsd), budgetPoint:(budget.floorUsd+budget.ceilUsd)/2,
      moves:null, arrival:null, counts:dayMix(combo.itinerary.days, bases, travelWindow), dayCount:combo.itinerary.days.length,
      ground:null, pick:'Time in both destinations with a ' + combo.transfer.mode + ' transfer between them',
      skip:'Connections, lodging moves and family costs still need verification',
    });
  }
  const chartTrips = trips.map(({slug,name,href,rounds,draft,start,end,score,pto,budget,budgetLabel,budgetPoint,moves,arrival,excluded,dayCount}) =>
    ({slug,name,href,rounds,draft,start,end,score,pto,budget,budgetLabel,budgetPoint,moves,arrival,excluded,dayCount}));
  return {trips, chartTrips, categories};
};
