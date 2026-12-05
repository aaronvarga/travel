const { tripRoute, plain, nightMs } = require('../../tools/lib/trip-route.cjs');
const { baseColor } = require('../../tools/lib/trip-days.cjs');
const { tripWindows, budget } = require('./decisionProfile.json');
const { trips, matchups } = require('./round2Decisions.json');
const transport = require('./transportLegs.json');
const routeDetails = require('./round2RouteDetails.js');

const details = {
  'mallorca-sicily': {
    tickets: 3,
    pick: 'you want sandy swims, a mountain tram and time on Favignana without needing a boat tour',
    highlights: ['Playa de Muro', 'Cala Llombards', 'Alcúdia', 'Sóller tram', 'Favignana', 'Cefalù', 'Erice and the salt pans', 'Scopello and Zingaro'],
  },
  'calabria-sicily': {
    tickets: 2,
    pick: 'you want Calabria’s beach days without giving up Taormina and Ortigia',
    highlights: ['Tropea', 'Capo Vaticano', 'Scilla', 'Strait of Messina car ferry', 'Taormina', 'Etna', 'Four nights in Ortigia'],
  },
  'sicily-west': {
    tickets: 2,
    pick: 'you want a short arrival drive and more chances to fit in Favignana',
    highlights: ['Favignana', 'Cefalù', 'San Vito Lo Capo', 'Erice and the salt pans', 'Scopello and Zingaro', 'Three backup days for Favignana'],
  },
  'sicily-malta': {
    tickets: 3,
    pick: 'you want sandy swims from the first base and two boat days',
    highlights: ['Favignana', 'Cefalù', 'Comino’s Blue Lagoon', 'Golden Bay', 'Valletta', 'Scopello and Zingaro', 'Five nights by Għadira Bay'],
  },
  'venice-sicily': {
    tickets: 3,
    pick: 'you want three nights in Venice before the west-coast beaches',
    highlights: ['Favignana', 'Cefalù', 'San Vito Lo Capo', 'Erice and the salt pans', 'Scopello and Zingaro', 'Three nights in Venice'],
  },
  sicily: {
    tickets: 2,
    pick: 'you want Ortigia, Etna and Taormina, and can handle the longer arrival drive',
    highlights: ['Cefalù', 'Four nights in Ortigia', 'Etna', 'Taormina', 'Noto and Marzamemi'],
  },
};

const sandyBeaches = {
  'Playa de Muro': { name: 'Playa de Muro', source: 'https://www.illesbalears.travel/en/mallorca/beach-muro' },
  'Cala Llombards': { name: 'Cala Llombards', source: 'https://www.illesbalears.travel/en/mallorca/cove-llombards' },
  Tropea: { name: 'Tropea shore', note: 'choose a marina-side stay for easier beach access', source: 'https://calabriastraordinaria.it/en/places/beaches-tropea' },
  Mellieħa: { name: 'Għadira Bay', source: 'https://era.org.mt/era-project/pa01820-18/' },
  Cefalù: { name: 'Lungomare Giardina', source: 'https://www.visitcefalu.com/en/what-to-see/beaches/giardina-seafront-promenade/' },
  Trapani: { name: 'Mura di Tramontana', source: 'https://itineraridelgustotrapani.it/luoghi-di-interesse/mura-e-spiagge-di-tramontana-2' },
  'Castellammare del Golfo': { name: 'Cala Petrolo', note: 'sand and pebbles, deep entry', source: 'https://www.castellammaredelgolfo.sicilia.it/mare-e-spiagge/cala-petrolo/' },
  'Giardini Naxos': { name: 'Recanati', note: 'sand and pebbles', source: 'https://travelgiardininaxos.com/en/sea/beaches/recanati-beach' },
  Ortigia: {
    name: 'Aretusa',
    note: 'small harbor beach',
    source: 'https://www.plemmirio.eu/wp-content/uploads/2026/06/Allegato-1-Ordinanza-di-Sicurezza-Balneare-Capitaneria-di-porto-di-Siracusa-46-2025-con-modifica-2026-pdf.pdf#page=9',
  },
};
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
const duration = minutes => minutes == null ? 'time unknown' : `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`;
const listLabel = (count, names) => names.length ? `${count} (${names.join(', ')})` : String(count);

function compareRanges(a, b) {
  if (!a || !b) return 0;
  const low = a[0] - b[0];
  const high = a[1] - b[1];
  return low * high < 0 ? 0 : low + high;
}

const timeAndBudget = {
  nights: { label: 'Nights', prefer: 1 },
  pto: { label: 'PTO days', prefer: -1 },
  budget: {
    label: 'Estimated total for four',
    format: ({floorUsd,ceilUsd}) => `${usd.format(floorUsd)}–${usd.format(ceilUsd)}`,
    measure: trip => [trip.budget.floorUsd, trip.budget.ceilUsd], compare: compareRanges, prefer: -1,
  },
  airfare: { label: 'Recorded airfare for four', format: value => value == null ? 'Complete fare pending' : usd.format(value) + ' before optional charges', prefer: -1 },
  score: { label: 'Family-fit score', prefer: 1, format: n => `${n}/55` },
  moves: { label: 'Lodging moves', prefer: -1 },
  finalDays: { label: 'Full days in the final base', prefer: 1 },
};

const flightAndGround = {
  outbound: {
    label: 'Day 1 outbound',
    format: flight => flight.label,
    difference: (a, b) => {
      if ([a.departure, b.departure, a.wait, b.wait].some(value => value == null)) return 0;
      const later = a.departure - b.departure;
      const shorter = b.wait - a.wait;
      if (later > 0 && shorter > 0) return 1;
      if (later < 0 && shorter < 0) return -1;
      return 0;
    },
  },
  returnFlight: { label: 'Flight home and layover' },
  flightTime: { label: 'Total flight and layover time', format: value => value == null ? 'Full routing pending' : duration(value), prefer: -1 },
  connections: { label: 'Most connections on one journey' },
  tickets: { label: 'Separate flight tickets', prefer: -1 },
  regional: { label: 'Flights within the trip', measure: trip => trip.regionalMinutes, prefer: -1 },
  firstTransfer: { label: 'First airport-to-lodging transfer', sources: 'firstTransferSources', measure: trip => trip.firstTransferMinutes, compare: compareRanges, prefer: -1 },
  driving: { label: 'Driving time and scope', sources: 'drivingSources', measure: trip => trip.baseDriveMinutes, compare: compareRanges, prefer: -1 },
  effort: { label: 'Travel effort' },
  boats: { label: 'Return ferry and boat outings', format: boats => listLabel(boats.length, boats) },
};

const comparisonGroups = [
  ['Weather and crowds', {
    weather: { label: 'Typical air temperatures', sources: 'weatherSources' },
    water: {
      label: 'Typical water temperatures', sources: 'waterSources',
      measure: trip => trip.waterF, prefer: 1,
      compare: (a, b) => {
        const difference = compareRanges(a, b);
        return Math.abs(difference) >= 4 ? difference : 0;
      },
    },
    crowds: { label: 'Crowds and pinch points' },
  }],
  ['Flights and getting around', flightAndGround],
  ['Beaches, towns and nature', {
    beachDays: { label: 'Beach and swim days in the main plan', prefer: 1 },
    beaches: { label: 'Distinct beaches and swim spots', format: places => listLabel(places.length, places), measure: trip => trip.beaches.length, prefer: 1 },
    sand: { label: 'Nights within walking distance of sand', prefer: 1 },
    towns: { label: 'Distinct towns and resort villages', format: places => listLabel(places.length, places), measure: trip => trip.towns.length, prefer: 1 },
    nature: { label: 'Hikes and nature outings in the main plan', format: places => listLabel(places.length, places), measure: trip => trip.nature.length, prefer: 1 },
    options: { label: 'Optional swims and nature swaps' },
  }],
  ['Time and cost', timeAndBudget],
];

function getOutbound(main, legs, route) {
  const facts = main.itinerary.days[0].facts.map(fact => plain(fact.valueHtml)).join(' ');
  const timing = facts.match(/\bPIT (\d+):(\d+) ([AP]M)\s*→\s*([A-Z]{3})(?:\s*\((\d+)h(\d+)\))?/);
  if (!timing) return { label: route?.selectedFlightPlan?.[0] || 'Timing unavailable' };
  const [, hours, minutes, period, connection, waitHours, waitMinutes] = timing;
  const firstGround = legs.findIndex(([mode]) => mode !== 'air' && mode !== 'wait');
  const outbound = firstGround === -1 ? legs : legs.slice(0, firstGround);
  const waits = outbound.filter(([mode]) => mode === 'wait');
  const wait = waits.length ? waits.reduce((sum, leg) => sum + leg[2], 0)
    : waitHours ? Number(waitHours) * 60 + Number(waitMinutes) : null;
  const elapsed = outbound.length && outbound.every(leg => Number.isFinite(leg[2]))
    ? outbound.reduce((sum, leg) => sum + leg[2], 0) : null;
  return {
    departure: (Number(hours) % 12 + (period === 'PM' ? 12 : 0)) * 60 + Number(minutes),
    wait,
    label: `PIT ${hours}:${minutes} ${period} · ${duration(wait)} at ${connection} · ${duration(elapsed)} elapsed`,
  };
}

function getTrip(slug, trip) {
  const main = require(`./${slug}/main.json`);
  const evidence = require(`./${slug}/evidence.json`);
  const route = evidence.facts.find(fact => fact.id === 'route-readiness')?.value;
  const plan = routeDetails[slug];
  const legs = transport[slug] || [];
  const [start, end] = tripWindows[slug].map(day => Date.parse(day));
  const { pto, totalBaked, budget } = main.scorecard;
  const { bases } = tripRoute(main);
  const stays = bases.map((base, index) => ({
    ...base,
    color: baseColor(main, base, index),
    short: base.name.slice(0, 3),
  }));
  const sandStays = stays.filter(base => sandyBeaches[base.name]).map(base => ({
    ...sandyBeaches[base.name],
    nights: base.nights,
  }));
  const swims = Object.values(plan.swims);
  const returnLayover = legs.findLast(([mode]) => mode === 'wait');
  const homeTime = main.itinerary.days.at(-1).facts.map(fact => plain(fact.valueHtml)).join(' ')
    .match(/\bPIT (\d+:\d+ [AP]M)/)?.[1];
  const airlineMinutes = evidence.metrics.airElapsedHours;
  return {
    slug, name: trip.name, start, end, stays, budget,
    ...details[slug],
    ...plan,
    beachDays: swims.length, beaches: [...new Set(swims)],
    airfare: slug === 'mallorca-sicily' ? require('./mallorca-sicily/flightReview.json').routes[0].totalAirfareUsd : route?.listedFamilyFareUsd,
    connections: route?.maxConnections === 2 && !route.exact2027FlightsVerified ? 'Up to 2 in the draft. Needs a one-stop option.' : String(main.scorecard.facets.maxConnections),
    returnFlight: homeTime && returnLayover
      ? `${duration(returnLayover[2])} at ${returnLayover[1].replace(/ layover$/i, '')} · Pittsburgh ${homeTime}`
      : 'Catania → Pittsburgh pending. Historical JFK option had a 5h10 layover.',
    flightTime: Number.isFinite(airlineMinutes) ? Math.round(airlineMinutes * 60) : null,
    boats: legs.filter(([mode, route]) => mode === 'sea' && route.includes(' ↔ ')).map(([, route]) => route.split(' ↔ ')[1]),
    sandStays,
    sand: sandStays.reduce((sum, stay) => sum + stay.nights, 0),
    finalDays: Math.max(0, (stays.at(-1)?.nights || 0) - 1),
    outbound: getOutbound(main, legs, route),
    nights: pto.nights, pto: pto.days, score: totalBaked, moves: stays.length - 1,
  };
}

function cells(trip, dates) {
  return dates.map(day => {
    const base = trip.stays.find(stay => day >= stay.start && day < stay.start + stay.nights * nightMs);
    const travel = day >= trip.start && day <= trip.end;
    const name = base?.name || (travel ? (day === trip.end ? 'Fly home' : 'Outbound travel') : 'Outside trip dates');
    return {
      type: base ? 'base' : travel ? 'travel' : 'away',
      short: base?.short || (travel ? 'Fly' : '–'),
      color: base?.color,
      label: `${date.format(day)} · ${name}`,
    };
  });
}

function compare(left, right) {
  const start = Math.min(left.start, right.start);
  const dates = Array.from({ length: (Math.max(left.end, right.end) - start) / nightMs + 1 }, (_, i) => start + i * nightMs);
  const groups = comparisonGroups.map(([label, rules]) => ({
    label,
    rows: Object.entries(rules).map(([key, rule]) => {
      const a = left[key], b = right[key];
      const leftValue = rule.measure ? rule.measure(left) : a;
      const rightValue = rule.measure ? rule.measure(right) : b;
      const advantage = rule.compare ? rule.compare(leftValue, rightValue)
        : Number.isFinite(leftValue) && Number.isFinite(rightValue) ? leftValue - rightValue : 0;
      const difference = rule.difference ? rule.difference(a, b)
        : advantage * (rule.prefer || 0);
      const format = rule.format || String;
      const row = { label: rule.label, left: format(a), right: format(b), winner: difference > 0 ? 'left' : difference < 0 ? 'right' : null };
      if (rule.sources) {
        row.leftSources = left[rule.sources];
        row.rightSources = right[rule.sources];
      }
      return row;
    }),
  }));
  return { dates: dates.map(day => date.format(day)), leftCells: cells(left, dates), rightCells: cells(right, dates), groups };
}

module.exports = function () {
  const records = Object.fromEntries(Object.entries(trips).map(([slug, trip]) => [slug, getTrip(slug, trip)]));
  const list = Object.values(records);
  const cap = budget.preferredMaxUsd;
  const min = Math.floor(Math.min(cap, ...list.map(trip => trip.budget.floorUsd)) / 1000) * 1000;
  const max = Math.ceil(Math.max(cap, ...list.map(trip => trip.budget.ceilUsd)) / 1000) * 1000;
  const position = value => (value - min) / (max - min) * 100;
  for (const trip of list) {
    const { floorUsd, ceilUsd } = trip.budget;
    trip.range = { low: position(floorUsd), high: position(ceilUsd), label: `${usd.format(floorUsd)}–${usd.format(ceilUsd)}` };
  }
  const pages = {};
  for (const left of list) {
    const pairs = matchups.filter(match => match.left === left.slug || match.right === left.slug);
    const rivals = pairs.map(match => match.left === left.slug ? match.right : match.left);
    pages[left.slug] = [...new Set([...rivals, ...Object.keys(records)])].filter(slug => slug !== left.slug).map(slug => {
      const right = records[slug];
      const notes = pairs.find(match => match.left === slug || match.right === slug);
      const args = notes && (notes.left === left.slug ? notes : {
        left: left.slug, right: slug, leftCase: notes.rightCase, rightCase: notes.leftCase,
      });
      return {
        ...compare(left, right), left, right, args,
        leftOnly: (left.highlights || []).filter(item => !right.highlights?.includes(item)),
        rightOnly: (right.highlights || []).filter(item => !left.highlights?.includes(item)),
      };
    });
  }
  return { pages, scale: { min: usd.format(min), max: usd.format(max), cap: usd.format(cap), capPosition: position(cap) } };
};
