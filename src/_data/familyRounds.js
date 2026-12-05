const fs = require('fs');
const path = require('path');
const hub = require('./hub.js');
const shortTrips = require('./shortTrips.js');
const roundSlugs = [
  ['sicily', 'sicily-west', 'venice-rome-sicily', 'venice-sicily', 'sicily-rome', 'portugal-sicily', 'madeira-sicily', 'portugal-algarve-sicily', 'sicily-malta', 'short-sicily', 'madeira-mallorca', 'sardinia-corsica', 'sardinia-sicily', 'sicily-coast-to-coast'],
  ['sicily', 'venice-sicily', 'sicily-malta', 'sicily-west', 'calabria-sicily', 'mallorca-sicily'],
  ['sicily-malta', 'sicily-west', 'venice-sicily', 'mallorca-sicily'],
];
module.exports = () => {
  const roundMembers = new Set(roundSlugs.flat());
  const ranked = hub().activeTrips.filter(trip => roundMembers.has(trip.slug));
  const short = shortTrips().filter(trip => roundMembers.has(trip.slug)).map(trip => {
    const evidence = JSON.parse(fs.readFileSync(path.join(__dirname, trip.slug, 'evidence.json'), 'utf8'));
    return { ...trip, short: true, totalBaked: trip.shortScore, cardImageAlt: trip.heroAlt,
      cardSummary: trip.shortVerdict, evidence, completeness: { complete: 17, total: 17 },
      display: { fireChance: trip.fireRisk.chanceBand } };
  });
  const trips = [...ranked, ...short];
  return roundSlugs.map((slugs, index) => ({
    id: 'round-' + (index + 1),
    label: 'Round ' + (index + 1),
    slugs,
    trips: trips.filter(trip => slugs.includes(trip.slug)),
  }));
};
module.exports.roundSlugs = roundSlugs;
