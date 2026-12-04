const { tripRoute, plain, nightMs } = require('../../tools/lib/trip-route.cjs');
const { baseColor } = require('../../tools/lib/trip-days.cjs');
const { tripWindows, budget } = require('./decisionProfile.json');
const { trips, matchups } = require('./round2Decisions.json');
const transport = require('./transportLegs.json');

const details = {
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

const criteria = {
  nights: { label: 'Nights', prefer: 1 },
  pto: { label: 'PTO days', prefer: -1 },
  score: { label: 'Family-fit score', prefer: 1, format: n => `${n}/55` },
  tickets: { label: 'Separate flight tickets', prefer: -1 },
  flights: { label: 'Flights within the trip', prefer: -1, format: flights => listLabel(flights.length, flights.filter(Boolean)) },
  boats: { label: 'Boat days', prefer: 1, format: boats => listLabel(boats.length, boats) },
  sand: { label: 'Nights within walking distance of sand', prefer: 1 },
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
    same: (a, b) => a.label === b.label,
  },
  finalDays: { label: 'Full days in the final base', prefer: 1 },
};

function getOutbound(main, legs) {
  const facts = main.itinerary.days[0].facts.map(fact => plain(fact.valueHtml)).join(' ');
  const timing = facts.match(/\bPIT (\d+):(\d+) ([AP]M)\s*→\s*([A-Z]{3})(?:\s*\((\d+)h(\d+)\))?/);
  if (!timing) return { label: 'Timing unavailable' };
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
  const flights = main.itinerary.days.slice(1, -1).flatMap(day => day.facts
    .filter(fact => fact.label === 'Flight')
    .map(fact => {
      const route = plain(fact.valueHtml).match(/\b([A-Z]{3})\s+\d+:\d+ [AP]M\s*→\s*([A-Z]{3})\b/);
      return route ? `${route[1]} → ${route[2]}` : null;
    }));
  return {
    slug, name: trip.name, start, end, stays, flights, budget,
    ...details[slug],
    boats: legs.filter(([mode, route]) => mode === 'sea' && route.includes(' ↔ ')).map(([, route]) => route.split(' ↔ ')[1]),
    sandStays,
    sand: sandStays.reduce((sum, stay) => sum + stay.nights, 0),
    finalDays: Math.max(0, (stays.at(-1)?.nights || 0) - 1),
    outbound: getOutbound(main, legs),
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
  const rows = [];
  const hidden = [];
  for (const [key, rule] of Object.entries(criteria)) {
    const a = left[key], b = right[key];
    const count = value => Array.isArray(value) ? value.length : value;
    const match = rule.same ? rule.same(a, b) : count(a) === count(b);
    if (match) {
      hidden.push(rule.label);
      continue;
    }
    const difference = rule.difference ? rule.difference(a, b)
      : a == null || b == null ? 0 : (count(a) - count(b)) * rule.prefer;
    const format = rule.format || (value => value == null ? 'Unknown' : String(value));
    rows.push({ label: rule.label, left: format(a), right: format(b), winner: difference > 0 ? 'left' : difference < 0 ? 'right' : null });
  }
  return { dates: dates.map(day => date.format(day)), leftCells: cells(left, dates), rightCells: cells(right, dates), rows, hidden };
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
