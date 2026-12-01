/**
 * trips.js — pagination index for src/itinerary.njk.
 * Reads the per-trip sidecar files written by tools/extract.mjs:
 *   src/_data/<slug>/main.json   (required)
 *   src/_data/<slug>/photoGuide.json / foodGuide.json (optional)
 *   src/_data/<slug>/evidence.json / variants.json (recommendation sidecars)
 * Returns an array of { slug, main, photoGuide?, foodGuide?, evidence?, variants? }.
 */
const fs = require('fs');
const path = require('path');
const scoreManifest = require('../../tools/scorecard.manifest.json');
const flightAudits = require('./flightAudits.json');
const {readiness} = require('../../assets/js/recommendation-engine.js');

module.exports = function () {
  const dir = __dirname; // src/_data
  const ignored = new Set(['smoketest']);
  const slugs = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !ignored.has(name))
    .filter((name) => fs.existsSync(path.join(dir, name, 'main.json')))
    .sort();

  return slugs.map((slug) => {
    const base = path.join(dir, slug);
    const readJson = (f) => JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));
    const main = readJson('main.json');
    const flightAudit = flightAudits.trips[slug]
      ? {
          ...flightAudits.trips[slug],
          reviewedAt: flightAudits.trips[slug].reviewedAt || (main.tripCategory === 'short'
            ? flightAudits.reviewedAt
            : (flightAudits.fullTripsReviewedAt || flightAudits.reviewedAt)),
        }
      : null;
    const trip = { slug, main, flightAudit };
    if (fs.existsSync(path.join(base, 'photoGuide.json'))) trip.photoGuide = readJson('photoGuide.json');
    if (fs.existsSync(path.join(base, 'foodGuide.json'))) trip.foodGuide = readJson('foodGuide.json');
    if (fs.existsSync(path.join(base, 'evidence.json'))) {
      trip.evidence = readJson('evidence.json');
      trip.routeFact = trip.evidence.facts.find((fact) => fact.id === 'route-readiness');
      trip.fireFact = trip.evidence.facts.find((fact) => fact.id === 'wildfire-exposure');
      trip.evidence.limitingAxes = scoreManifest.axes
        .filter((axis) => axis.weightDefault > 0 && trip.evidence.axes?.[axis.id]?.confidence === trip.evidence.overallConfidence)
        .map((axis) => axis.label);
    }
    if (fs.existsSync(path.join(base, 'variants.json'))) trip.variants = readJson('variants.json');
    trip.readiness = readiness({
      excluded: main.excluded,
      routeReadiness: trip.routeFact?.value?.status,
      bookingStatus: trip.variants?.bookingStatus,
      evidence: trip.evidence,
    });
    return trip;
  });
};
