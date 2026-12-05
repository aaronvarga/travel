# Repository instructions

## What this is

A static Eleventy site (GitHub Pages) with 48 fully-built family trip itineraries for a June 2027 vacation (family of 4 from Pittsburgh, kids 13 and 8): 28 ranked comparison plans, 9 excluded comparison references, and 11 short escapes.

## Git workflow

- Work directly on `main` by default.
- Never create or use a feature branch unless the user explicitly asks for one. Requests to implement changes, commit, or push do not authorize a feature branch.

## Itinerary photos

- Use the `travel-itinerary-photos` skill when changing an itinerary. Add professional, location-specific images for new or changed outings and label optional stops as alternatives.
- Start with Google Images for discovery. Follow results to the original source, check the photo and its crop, keep source and license details, and self-host the selected images. Check photo coverage on the rendered page.
- For new or refreshed location galleries, deliver 8–10 distinct, professional travel photos per location after rendering and deduplication. Reject ordinary snapshots, lone rocks without a recognizable setting, and repeated views. Keep each gallery geographically accurate, including arrival and departure previews.
- Photos: go for the "Wow!" factor — pro / viral / Instagram-worthy shots. Never Wikimedia or plain snapshots that look unprofessional. Never reuse the same image across days/cards. Photos are what the user decides on first.

## Family travel preferences

- Swimming is a priority. Prefer beaches with room to swim, practical access and an easy entry for the kids. Give popular beaches a worthwhile quieter option. Mix swim days with walkable old towns, good food, short scenic walks and hands-on activities for ages 13 and 8. Ancient ruins and architecture are lower priorities unless the family has a specific reason to go.
- Use a ferry or water bus when it gets the family somewhere they want to spend time, such as Favignana or the Three Cities. Treat boat tours as optional and avoid routine ferry transfers with luggage. Give wind- or crowd-sensitive days a land-based alternative the family would actually enjoy.
- For western Sicily, prioritize Favignana, Cefalù and time around Trapani. Treat Etna as optional. For Venice, keep at least two full days between arrival and departure and give the kids something to do beyond seeing the canals, such as a mask workshop or the Doge’s Palace escape story. For Malta, weigh the appeal of a new country alongside the everyday experience of staying near Għadira and visiting the harbor towns.
- Give independent recommendations and make a specific case for each serious contender. Look for lesser-known alternatives and credible firsthand family experiences. Explain the trade in usable time, check-ins, crowds, heat and route risk when it could change the choice.

## 2027 flights and dates

- **Calendar and PTO.** Prefer June. The broad planning window is June 6 through August 15, 2027, with some earlier options already documented. The requested late-June and July search window is June 28 through August 2, inclusive. The family must be in Pittsburgh for the full days of June 24, 25 and 26. For an earlier trip, June 23 is the preferred return and an evening arrival is fine. Cap the trip at eight PTO days. June 18 and July 5 are paid days off. Count a weekday flight day as worked only if the family can actually work before departure or after return. Show both PTO counts when that depends on the schedule.
- **Airports and tickets.** Start and finish at Pittsburgh (PIT). Allow at most one flight connection per journey, including between destinations. Prefer nonstops where practical, keep connections on one protected ticket, and avoid airport changes or self-transfers. A separate regional flight can work when it is on its own trip day. Heathrow is acceptable on the selected Mallorca return. The earlier request to avoid London applied to the Malta routing under discussion.
- **Layovers.** Rule out connections around one hour as too tight. Avoid waits around five hours or longer. Use roughly two to three hours as a search target and check the actual airport, terminals, security, passport control and any baggage handling. A legal airline connection can still be too tight for this family. The selected 1h50 Heathrow return is acceptable for that routing. Show the exact layover on every option and flag any fallback outside the preferred range.
- **Timing and vacation time.** Prefer late-afternoon or evening departures when they allow working that day and give the kids a better chance to sleep. An earlier departure is worthwhile if it materially improves the connection or gives the family more usable time, as the selected June 29 noon flight does. Prefer a short first drive and fewer lodging moves. Estimate arrival at lodging after passport control, bags, rental pickup and the drive, and account for check-in or early bag drop. Ten or eleven hotel nights are fine if the full-family flights are materially cheaper or easier.
- **Rental cars and transfers.** Plan for four people, four carry-ons and four backpacks. Start with an automatic wagon or a midsize SUV. Confirm the trunk fits all eight bags with the rear seats upright, including on any “or similar” replacement. Check the car against parking limits and price that vehicle class when updating the budget. Give transfer operators the same passenger and luggage counts.
- **How to compare.** Check exact dates and at least a day or two on either side within the requested window. Compare realistic destination airports, both route orders when useful and fares for two adults and children aged 13 and 8. Use cash, include seat and bag charges and ground transfers, and label when a fare was observed and which costs still need confirmation. Verify the complete itinerary and ticket protection before calling an option bookable. Aim for $12,000 for the whole trip for four, with $15,000 as the strongly preferred ceiling. Explain the time lost or gained for each meaningful price difference.
- **Selected Mallorca + Western Sicily plan.** Fly United from PIT at noon June 29 via Newark (2h46), landing in Palma at 6:15 a.m. June 30. Keep the July 5 easyJet nonstop from Palma to Palermo at 12:35 p.m. Return July 11 via Heathrow (1h50), reaching PIT at 7:25 p.m. This is five hotel nights in Mallorca, six in Sicily and eight PTO days. Keep the July 10 return and July 6 island hop in Alternate dates. See the [dated flight review](src/_data/mallorca-sicily/flightReview.json) for the selected flights and alternatives.

## Commands

```bash
npm test          # semantic, evidence, scenario, ranking, and generated-parity tests
npm run build     # all validators -> summary/rank/image generation -> Eleventy -> payload audit
npm run serve     # eleventy dev server
npm run sync      # safely publish _site/index.html + _site/locations to the root Pages output
npm run sync:check
```

GitHub Pages serves root HTML, not `_site/`. Never copy by hand: `npm run sync` updates the deployable root output and `npm run sync:check` detects drift.

## Architecture

Two generated page layers, one canonical data graph:

1. **Decision hub** — `src/index.njk`, with the canonical scoreboard rendered by `src/_includes/hub/scoreboard.njk` from `src/_data/hub.js`. Progressive-enhancement JS reads `assets/trips-summary.json` for re-weighting, scenarios, evidence explanations, family fit, filters, comparison, and URL state. `index.html` is generated deploy output, not an editing source.
2. **Trip pages** — `src/itinerary.njk` paginates over `src/_data/trips.js`, rendering one page per `src/_data/<slug>/main.json` into `_site/locations/<slug>/index.html`.

**`src/_data/<slug>/main.json` is the per-trip source of truth** (pretty-printed, indent 2). Key fields:

- `parts[]` — ordered page sections. Most are `{t:"raw", html:"..."}` chunks; structured markers `{t:"entry"|"packing"|"itinerary"|"todo"}` are rendered by njk macros from data (`countries` + `shared/countries.json` drive the entry section; `preDepartureTodos` drives todo).
- `scorecard` — axes (1–5), `weightDefaults`, `budget` band, `pto`, `facets`, `totalBaked`.
- `recommended: true` — means the page has all required planning sections; it is a completeness gate, not the ranking verdict. `excluded: "<reason>"` sinks a trip to the unranked reference group.
- `evidence.json` — axis rationales, source links/tiers, direct-vs-proxy status, confidence, freshness, and explicit unknowns.
- `variants.json` — immutable `canonical` baseline plus additive shorter/cheaper alternatives when facts support them.

`tools/scorecard.manifest.json` is the axis contract; `tools/evidence.manifest.json` is the evidence contract. `tools/build-summary.mjs` merges scorecards, evidence, variants, and section status into `assets/trips-summary.json`. Server and browser ranking both use the shared engine in `tools/lib/recommendation-engine.mjs` / `assets/js/recommendation-engine.js`.

## Scoring rules (decisions already made — don't relitigate)

- Total is **/55**: Budget ×2 + Weather, Fire safety, Swim, Variety, Ease, Food, Risk, Nights, Novelty (each /5). **PTO has weightDefault 0** (slider-only, not in the total).
- Budget is scored against a **$12k target / $15k strongly preferred maximum** using each page's own "Grand total" rollup. Budget remains double-weighted, and a planning range above $15k stays visibly cautioned, but cost alone never hides or excludes an itinerary. The preferred maximum can change as quotes, trip length, or the family budget changes.
- Nights rubric: 12+→5, 11→4, 10→3, 9→2, ≤8→1. Novelty rubric: overlap vs the visited-places list in `scorecard.manifest.json`.
- Default tie-breaks (in order): within-preference budget band when Budget has nonzero weight → PTO days → budget ceiling → floor. Encoded in the shared recommendation engine; static hub output must reproduce it.
- **Albania, Balkans, California, Canary Islands, Croatia, Italy: Salento-Amalfi, Southern France, Spain, and Turkish Riviera are excluded** by family decision. Croatia is the documented 2026 repeat; all nine remain visible as unranked "EX" references.
- The Portugal/Italy preference bias is **retired** from ranking; novelty expresses it via data.
- Use the calendar and PTO rules in [2027 flights and dates](#2027-flights-and-dates) when comparing or scoring itineraries. The Spain and Hawaii references depart June 3 and June 5, respectively.

## Invariants (things that break silently if ignored)

- `verify-summary.mjs` asserts every trip's `totalBaked` matches the manifest-weighted axes. Change any axis → recompute `totalBaked`, rebuild, and update any editorial prose citing scores/ranks.
- Live JS sort must equal the static card order at default weights. After scoring changes, simulate: sort trips by (excluded, -weighted total, crosses-preferred-maximum, pto days, ceil, floor) and compare against card hrefs.
- `assets/js/urlstate.js` has a hardcoded `AXES` array + `DEFAULT_W` that must match the manifest's axis order and default weights exactly (URL weight vectors are positional).
- `recommended: true` requires all 17 sections (lint-sections gate fails the build otherwise). Section detection = `<section id="...">` anchors in part html + structured part markers. `tools/sections.manifest.json` lists required sections.
- Each ranked trip page carries a TL;DR box (injected into the `overview` section html) that may cite its rank and score — rank shifts require updating these across affected trips.
- A root-scoped service worker (`sw.js`) keeps documents network-first, isolates photos in a bounded 80-entry image cache, and caches an itinerary only when the visitor chooses “Save trip offline.” Hard-refresh (or clear CacheStorage) after a cache-version change.
- `node tools/optimize-images.mjs --check` enforces responsive derivative dimensions/bytes; archival `assets/img/` originals are inputs and are not copied into deployed output.

## Editing notes

- `main.json` files are 150–400KB; edit via targeted string replacement (script), not full reads. Keep the indent-2 pretty-printed format.
- Edit the generated hub in `src/index.njk` and its hub includes/data, never in root `index.html`.
- `docs/ux-upgrade-plan.md` is the phased plan behind the interactive hub features (Phases 1–8: board engine, re-weighting, URL state, filters, compare, meters, print, service worker).

## Travel Itineraries / Project Conventions

- Always build travel itineraries in the repo-native Eleventy/JSON format integrated into `index.html` — never as standalone HTML or Dropbox docs.
- Match the existing custom map panel pattern, not a generic Leaflet component.

## Verification / Workflow

- After any bulk edit, script injection, or extract/transform script, verify in-browser and check for regressions (duplicated blocks, clobbered fields, duplicate images/cards) before committing.
- Use browser verification over `curl` — `curl` triggers anti-bot false-negatives.
