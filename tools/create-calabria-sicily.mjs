import fs from 'node:fs';
import { load } from 'cheerio';
import * as H from '../.codex/skills/travel-itinerary/scripts/itinerary-helpers.mjs';
import { deriveEvidenceConfidence } from './lib/evidence-confidence.mjs';

const slug = 'calabria-sicily';
const folder = 'src/_data/' + slug;
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const write = (name, value) => fs.writeFileSync(folder + '/' + name + '.json', JSON.stringify(value, null, 2) + '\n');
const east = read('src/_data/sicily/main.json');
const template = read('src/_data/sicily-west/main.json');
const plan = read('assets/img/' + slug + '/_photo-plan.json');
const title = 'Calabria + Eastern Sicily';
const dates = ['2027-06-08', '2027-06-20'];
const bases = [
  ['Tropea', 4, 'June 9–13', [170, 270], 'Tropea Marina for easier beach access, or the old town for evenings on foot. Confirm a parking space and air conditioning in the bedrooms.'],
  ['Giardini Naxos', 3, 'June 13–16', [200, 310], 'Stay by the sandy part of the bay with a path to dinner. Choose parking and an apartment within walking distance of the beach.'],
  ['Ortigia', 4, 'June 16–20', [210, 320], 'Stay close enough to the bridge to handle luggage easily. Ask the host where to park before entering the restricted traffic zone.'],
];
const returnListing = read('src/_data/sicily-coast-to-coast/flightReview.json').oneways.find(item => item.route === 'CTA–PIT' && item.date === dates[1]);
const urls = {
  coast: 'https://calabriastraordinaria.it/en/travel-tips/holidays-in-capo-vaticano-between-dream-beaches-and-sea',
  tropea: 'https://calabriastraordinaria.it/en/places/beaches-tropea',
  scilla: 'https://calabriastraordinaria.it/en/destinations/scilla',
  ferry: 'https://www.carontetourist.it/en/strait-messina',
  ferryFares: 'https://www.carontetourist.it/it/stretto-messina/tariffe-auto',
  ita: 'https://www.ita-airways.com/lhg/it/en/o-d/cy-cy/rome-lamezia-terme',
  reggio: 'https://www.ita-airways.com/lhg/it/en/o-d/cy-cy/rome-reggio-calabria',
  united: 'https://ir.united.com/static-files/535bcb38-b87a-4935-b7eb-e7e38050810e#page=3',
  outbound: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA4agcIARIDUElUcgcIARIDU1VGQAFAAUABQAJIAXABggELCP___________wGYAQI&hl=en-US&gl=US&curr=USD',
  home: returnListing.url,
  rental: 'https://www.sixt.com/rental-services/europe-car-rental/one-way-europe/',
  naxos: 'https://www.visitsicily.info/en/luogo/giardini-naxos/',
  swim: 'https://www.visitsicily.info/en/best-beaches-for-kids-in-sicily/',
  gorge: 'https://www.visitsicily.info/en/the-gorges-of-alcantara-and-gorges-tiberius/',
  etna: 'https://www.ct.ingv.it/',
  tropeaFood: 'https://www.alkarem.it/',
  bakery: 'https://www.pizzeriatropea.it/',
  naxosFood: 'https://travelgiardininaxos.com/en/sea/beach-clubs/lido-la-romantica-beach-club',
  sicilyFood: 'https://www.thefork.com/restaurant/vabbe-pizza-r803171/menu',
  ortigia: 'https://www.visitsicily.info/en/syracuse/',
  noto: 'https://whc.unesco.org/en/list/1024/',
  climate: 'https://www.parchimarinicalabria.it/images/PDF/Piani%20di%20Gestione/24.%20FONDALI%20CAPO%20VATICANO%20IT9340093.pdf#page=27',
  water: 'https://seatemperature.info/tropea-water-temperature.html',
};
const daysData = [
  ['preview', null, 'Pittsburgh → southern Italy', 'Overnight flight', 'Use a protected itinerary that reaches Calabria on Wednesday. Keep Wednesday dinner close to the stay.', 'Route preview', 38.677, 15.895, 'tropea'],
  ['arrival', 0, 'Land in Calabria and settle in Tropea', 'A short first drive', 'Allow roughly an hour from Lamezia after pickup. Leave time for a bag drop, groceries and a harbor-level stroll. A swim is a bonus.', 'Tropea from the coast', 38.677, 15.895, 'tropea'],
  ['tropea', 0, 'Tropea’s sandy shore and clifftop lanes', 'Beach first, old town later', 'Choose the sandy beach by the harbor or an equipped beach along the promenade. Go uphill once, for gelato and the old town in the evening.', 'Tropea beaches and old town', 38.681, 15.897, 'tropea'],
  ['vaticano', 0, 'Grotticelle and the Capo Vaticano headland', 'A full beach day', 'Drive to Grotticelle in the morning for the swim and an umbrella. Add the headland viewpoint if everyone still has energy. Take water shoes for rocky patches.', 'Capo Vaticano and Grotticelle', 38.6164, 15.8294, 'coast'],
  ['riaci', 0, 'Riaci or one more easy beach day', 'Keep a second chance for good water', 'Choose Riaci for sheltered-looking coves and snorkeling only when conditions suit. Swap this with Grotticelle, or keep the day simple on Tropea’s sand.', 'Riaci and the Coast of the Gods', 38.6677, 15.873, 'coast'],
  ['scilla', 1, 'Scilla, the Strait of Messina and Giardini Naxos', 'Short ferry with a lunch break', 'Leave Tropea after breakfast. Stop in Scilla for lunch if the timing works, then drive aboard at Villa San Giovanni. Budget 3–3½ hours of travel before lunch. In Naxos, check in and walk to dinner.', 'Scilla and the coast around the strait', 38.253, 15.719, 'scilla'],
  ['taormina', 1, 'Taormina early, Isola Bella after', 'Theatre and a pebble cove', 'Start with the Greek Theatre and a granita. Use the cable car to Mazzarò if running, or take a bus. Visit Isola Bella for the view and swim back at Naxos if the cove is crowded or choppy.', 'Taormina and the Ionian coves', 37.8528, 15.3011, 'naxos'],
  ['etna', 1, 'Etna, Alcantara or another swim', 'Pick one outing at breakfast', 'Choose the lower Silvestri craters if official access and visibility are good. For a shorter nature outing, choose Alcantara’s viewpoints when open. Keep the beach as the easy default.', 'Etna and the volcanic landscape', 37.698, 15.003, 'etna'],
  ['naxos', 2, 'A final Naxos swim, then Ortigia', 'Take the morning slowly', 'Allow roughly 1½ hours for the drive south. Use legal parking by the bridge, then see Piazza Duomo and the waterfront after check-in.', 'Giardini Naxos and arrival in Ortigia', 37.062, 15.294, 'ortigia'],
  ['ortigia', 2, 'Ortigia market and the sea walls', 'A full day on foot', 'Visit the market in the morning. Walk through Piazza Duomo and along Lungomare Alfeo toward Castello Maniace. Leave the afternoon open for a rest or the small Aretusa beach if conditions suit.', 'Ortigia’s market quarter and seafront', 37.064, 15.293, 'ortigia'],
  ['noto', 2, 'Fontane Bianche and Noto at golden hour', 'Sand before sandstone', 'Start with a swim and a picnic at Fontane Bianche. Change before continuing to Noto for the cathedral steps, side streets and an early dinner. Choose only the beach if everyone wants a slower day.', 'Fontane Bianche and the Baroque streets of Noto', 36.891, 15.071, 'noto'],
  ['marzamemi', 2, 'Marzamemi and a final swim', 'A flexible last day', 'Visit Marzamemi’s old fishing square early. Choose a short swim at San Lorenzo if the water is calm, or stay in Ortigia and take a long lunch. Pack before dinner.', 'Marzamemi and the southeastern shore', 36.742, 15.118, 'swim'],
  ['farewell', null, 'Catania → Pittsburgh', 'Sunday return', 'Allow about an hour for the drive to Catania plus fuel, rental return and airline check-in. Choose a same-day arrival in Pittsburgh on a protected ticket and keep June 21–23 clear.', 'Catania Airport', 37.468, 15.067, 'united'],
];
const baseNames = bases.map(([name]) => name);
const colors = { calabria: '#26736c', ionian: '#ad633d', ortigia: '#516d9a' };
const mapPoints = [
  H.point('Lamezia Terme Airport', 38.907, 16.245, 'calabria', 'flight'),
  H.point('Villa San Giovanni ferry', 38.216, 15.636, 'calabria', 'town'),
  H.point('Messina ferry port', 38.214, 15.568, 'ionian', 'town'),
  H.point('Giardini Naxos', 37.827, 15.2695, 'ionian', 'hotel'),
  H.point('Fontane Bianche', 36.965, 15.209, 'ortigia', 'beach'),
  H.point('San Lorenzo', 36.766, 15.104, 'ortigia', 'beach'),
  ...daysData.slice(1).map(([key, base, , , , name, lat, lng]) =>
    H.point(name, lat, lng, base === 0 ? 'calabria' : base === 1 ? 'ionian' : 'ortigia',
      key === 'farewell' ? 'flight' : ['tropea','vaticano','riaci','naxos'].includes(key) ? 'beach' : key === 'etna' ? 'hike' : 'town')),
];
const image = item => ({ ...item, src: item.src ?? '../../assets/img/' + slug + '/' + item.file });
const gallery = key => plan.carousels['calabria-' + key].map(image);
const photo = (key, index = 0) => gallery(key)[index];
const dayLabel = index => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 5, 8 + index)));
const link = (label, href) => '<a href="' + href.replaceAll('&', '&amp;') + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
const p = value => '<p>' + value + '</p>';
const days = daysData.map(([key, base, headline, feel, note, name, lat, lng, source], i) => {
  const nameOfStay = baseNames[base];
  const facts = nameOfStay ? [H.fact('Sleep', nameOfStay)] : [H.fact('Travel', i ? 'Return June 20 · itinerary pending' : 'June 8 departure · itinerary pending')];
  if (key === 'scilla') facts.push(H.fact('Drive + crossing', '3–3½ hr before the Scilla stop'));
  const day = base === null ? H.travelDay('day' + i, 'Travel', dayLabel(i), headline, feel, 'See Air Travel.', facts, note)
    : H.day('day' + i, 'c' + (base + 1), String(i), dayLabel(i), headline, feel, 'See the family budget.', facts, note, []);
  day.spots.push({
    name: key === 'farewell' ? 'Eastern Sicily farewell' : name, carouselId: 'calabria-' + key,
    images: gallery(key).map(({src,alt,captionTitle,credit})=>({src,href:src,alt,captionTitle,credit})), lat, lng,
    ...(base === null ? { photoOnly: true } : { exploreHtml: link('Visitor information', urls[source]), ...(i < 5 ? { climateLabel:'June context', climate:'Historical Tropea air mean 22°C / 72°F. Sea averages about 23°C / 74°F.' } : {}) }),
  });
  return day;
});

const fmt = value => '$' + value.toLocaleString('en-US');
const band = ([low, high]) => fmt(low) + '–' + fmt(high);
const lodging = bases.reduce(([lo, hi], [, n, , [a, b]]) => [lo + n * a, hi + n * b], [0, 0]);
const costs = [
  ['Airfare for four with bags', [6800, 9000], 'Planning allowance. The dated Delta return was $4,351 for four, before bag and seat confirmation. The Calabria outbound is still open.'],
  ['11 nights of lodging', lodging, 'Refundable family room or two-bedroom apartment targets. No held inventory.'],
  ['Rental, fuel, tolls and parking', [900, 1550], 'One automatic with mainland pickup, Sicily drop and permission to use the ferry.'],
  ['Meals and groceries', [1250, 1780], 'Groceries and simple lunches, with dinner out most nights.'],
  ['Ferry, beaches and activities', [210, 540], 'Car crossing, beach gear and a few admissions. Optional Etna lift at the high end.'],
  ['Local taxes and contingency', [350, 650], 'City taxes and a buffer for transfers, fuel or itinerary changes.'],
];
const total = costs.reduce(([lo, hi], [, [a,b]]) => [lo+a, hi+b], [0,0]);
const scorecard = structuredClone(east.scorecard);
Object.assign(scorecard, { displayName:title, blurb:'Tropea beach days, a short car ferry, Taormina and four nights in Ortigia', pto:{ days:8, nights:11 } });
Object.assign(scorecard.axes, { budget:1, ease:2, risk:2, food:5, nights:4, pto:3 });
Object.assign(scorecard.facets, { maxConnections:2, swimTempF:[72,74], singleTicket:false });
Object.assign(scorecard.budget, { floorUsd:total[0], ceilUsd:total[1] });
scorecard.totalBaked = Object.entries(scorecard.axes).reduce((sum, [key, value]) => sum + value * scorecard.weightDefaults[key], 0);

const section = (id, eye, heading, body, intro='') => '<section id="' + id + '" class="divider">' + H.sectionLabel(eye, heading, intro) + body + '</section>';
const grid = rows => '<div class="plan-grid">' + rows.map(([heading, body]) => H.card(heading,body)).join('') + '</div>';
const img = (item, cls='') => '<img' + (cls ? ' class="' + cls + '" style="display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;object-position:center 34%;border-radius:12px"' : '') + ' loading="lazy" src="' + item.src + '" alt="' + item.alt.replaceAll('"','&quot;') + '">';
const { headBody, navToMain } = H.sliceChrome(template.parts[0].html, title + ' — June 2027');
const hero = H.preview({ kicker:'Southern Italy · June 8–20, 2027', h1Main:title, h1Sub:'Tropea, Taormina & Ortigia',
  lead:'Swim below Tropea’s cliffs, take the car ferry across the Strait of Messina, then finish with Sicily’s Greek theatre, volcanic slopes and stone waterfronts.',
  stats:[['11','nights'],['8','PTO days'],['3','bases'],['1','car ferry']], split:[[55,'Water','s-water'],[30,'Towns','s-town'],[15,'Nature','s-nature']],
  images: plan.hero.map((item, index) => { const pic = image(item); return [pic.src, ['Calabria','Strait of Messina','Ionian coast','Mount Etna'][index], pic.captionTitle, '']; }) });
const overview = section('overview', 'Overview', 'Beach days first, Ortigia last',
  '<div class="tldr"><b>11 nights, 8 PTO days, three bases.</b> Leave Tuesday, June 8, land Wednesday, and aim to be home Sunday, June 20. The beach days fit without crossing western Sicily. Price the Calabria arrival before choosing this over Sicily-only.</div>' +
  grid([['Calabria · four nights',p('Tropea’s sand, Capo Vaticano’s coves and a spare swim day. Use Scilla as a transfer stop.')],
    ['Ionian coast · three nights',p('Make Taormina and Isola Bella one day and let the forecast choose between Etna, Alcantara and the beach.')],
    ['Ortigia · four nights',p('Give the market, Noto and the southern beaches time. Keep Saturday easy before the flight home.')]]));
const why = section('why-this-trip', 'The family trade', 'Choose Calabria for the beach half', grid([
  ['Why pick it',p('Get two coastlines and keep eastern Sicily’s old towns. Four nights in Tropea give the first half room for a sea-state swap.')],
  ['What you give up',p('Favignana, Scopello and Cefalù go off this route. Sicily-only wins when its one-stop flights save a long connection or an airport night.')],
  ['What would make it work',p('A protected outbound reaching Calabria June 9 and a one-way automatic that can cross the strait.')],
]));
const lodgingLeads = [
  ['Tropea Family Rooms', 'https://www.tropearooms.com/en-home', 'Lists a two-bedroom option and parking. Ask whether the apartment’s AC reaches both sleeping areas.'],
  ['Villa Liliana, Recanati', 'https://www.villa-liliana.it/en/residence/', 'Beach-side apartments with air conditioning advertised. Confirm beds and parking for your unit.'],
  ['Palazzo Li Greci', 'https://www.booking.com/hotel/it/palazzo-li-greci-ortigia-holidays.html', 'Lists a family suite for four. Confirm the actual bed layout and park outside the ZTL.'],
];
const stays = section('stays','Where we stay','Three bases and two moves', grid(bases.map(([base,n,window,range,note],i) =>
  [base + ' · ' + n + ' nights', img(image(plan.bases[i]), 'bimg') + H.prow('Dates',window) + H.prow('Target per night',band(range)) + p(note) + p(link(lodgingLeads[i][0],lodgingLeads[i][1]) + ' · ' + lodgingLeads[i][2])])));
const calendar = H.calendarGrid({ window:[2027,6,8,6,20], intro:'June 18 is a paid holiday. Time blocks are planning windows in local time.',
  tripDays: daysData.map(([key,base,heading],i) => ({date:[6,8+i], blocks:[{act:[0,12].includes(i)?'air':[5,8].includes(i)?'car':key==='etna'?'hike':key==='ortigia'?'town':'water',start:i===0?13:9,end:i===0?22:15,label:heading}]})) });
const mapDoc = load(template.parts[2].html);
const map = mapDoc('#map').first();
map.find('h2').text('Calabria to Ortigia across the strait');
map.find('.mapbtns button').not('[data-region="all"]').remove();
for (const [key, name] of [['calabria','Calabria'],['ionian','Taormina coast'],['ortigia','Ortigia and the southeast']]) {
  map.find('.mapbtns button[data-region="all"]').before('<button data-region="' + key + '"><span class="sw" style="background:' + colors[key] + '"></span>' + name + '</button>');
}
const air = section('air-travel','Air Travel','Into Calabria, home from Catania', grid([
  ['June 8 · Pittsburgh to Lamezia Terme',p('Start with SUF. A likely routing uses a U.S. gateway and Rome, then ITA’s Rome–Lamezia leg. Reggio Calabria is the backup if the connection or arrival time is better.') + p(link('Check June 8 for four',urls.outbound) + ' · ' + link('ITA Rome–Lamezia',urls.ita) + ' · ' + link('ITA Rome–Reggio',urls.reggio))],
  ['June 20 · Catania to Pittsburgh',p('The December 2 search displayed Delta at $4,351 for four, with a scheduled 9:55 a.m. Catania departure on DL245, 2:20 p.m. JFK arrival, 5h10 at JFK, and DL4995 from 7:30 p.m. to 9:26 p.m. Pittsburgh. Times are local. That is a dated listing before bag and seat confirmation. Search United via Newark for a shorter connection. Allow enough time for U.S. entry and bag recheck.') + p(link('Check June 20 for four',urls.home) + ' · ' + link('United summer 2027 announcement',urls.united))],
  ['Booking threshold',p('Take this route if Calabria works without an overnight connection and if the return gets everyone to Pittsburgh on the agreed date. Exact outbound flights, live fares and baggage-inclusive totals are open. The Calabria search did not return usable results, so the itinerary carries no selected outbound times.')],
]));
const ground = section('getting-around','Getting Around','One automatic rental and one car ferry',grid([
  ['Arrival',H.prow('Lamezia → Tropea','About 1 hr')+p('Allow pickup, passport control and bags before starting the drive.')],
  ['June 13 · Cross the strait',H.prow('Tropea → Villa San Giovanni','About 1 hr 25 min')+H.prow('Car ferry','About 20 min aboard, plus queues')+H.prow('Messina → Giardini Naxos','About 50 min')+p('The published service normally leaves every 40 minutes. Recent historical reference: €43.20 for one car and up to five people, September 2026.')+p(link('Operator timetable',urls.ferry)+' · '+link('Car fares',urls.ferryFares))],
  ['June 16–20 · Eastern Sicily',H.prow('Naxos → Ortigia','About 1½ hr')+H.prow('Ortigia → Catania Airport','About 55 min')+p('Reserve a one-way automatic wagon or midsize SUV with ferry permission and check after-hours return. Confirm that four carry-ons and four backpacks fit in the trunk with the rear seats up. Request legal parking and luggage instructions from the host.')+p(link('Example operator terms',urls.rental))],
]));
const health = section('health-check','Plan health-check','Choose calm water and keep Etna flexible',grid([
  ['Confirm the Calabria arrival',p('Check the full flight time and car permission before paying.')],
  ['Sea and shade',p('Tropea’s historical June water average is roughly 74°F. Check flags at each beach, take shade, and keep the kids away from rocky entries in swell.')+p(link('Historical Tropea water temperatures',urls.water))],
  ['Etna and Catania',p('Check advisories before the Etna day and airline alerts before departure. Keep June 21–23 clear for rebooking if ash disrupts Catania.')+p(link('INGV monitoring',urls.etna))],
  ['June 18 is already paid',p('June 8–20 uses eight PTO days and returns three full days before the June 24 commitment.')],
]));
const fire = section('wildfire-evidence','Wildfire evidence','Use regional alerts before outdoor days',
  p('Historical Sicilian records provide context for June. There is no route-specific June forecast for Calabria or Sicily. Follow regional alerts and any trail or road closures.')+
  p(link('Sicily fire history','https://nhess.copernicus.org/articles/23/2937/2023/#Ch1.F5')+' · '+link('Calabria Civil Protection','https://www.regione.calabria.it/protezione-civile/')+' · '+link('Sicily Civil Protection','https://www.protezionecivilesicilia.it/')));
const timing = section('timing','Best time','Two dates fit the PTO cap',H.table(['Window','PTO','Nights','Trade'],[
  ['June 8–20','8','11','Four Ortigia nights and three full days at home before June 24.'],
  ['June 9–20','7','10','Keep four nights in Tropea and three each in Naxos and Ortigia. Recheck flights before choosing.'],
]));
const budget = section('budget','Family budget','A cash planning range for four',H.table(['Item','Allowance','Basis'],costs.map(([name,range,basis])=>[name,band(range),basis])));
const totals = section('totals','Total Trip Cost','Grand total for the trip',H.table(['Category','Family of four'],[...costs.map(([name,range])=>[name,band(range)]),['Grand total',band(total)]],'budget-tbl grand'));
const tips = section('tips','Travel Tips','Protect the good days',grid([
  ['Before checking in',p('Ask each property about bed layout, air conditioning in bedrooms, parking and early luggage storage.')],
  ['At the beach',p('Take shade, a refillable bottle and water shoes. Swim at the sandy entries when the water is calm.')],
  ['On the long transfer',p('Put swim gear where you can reach it without opening all the luggage. Keep a picnic and decide on the Scilla stop after breakfast.')],
]));
const reports = [
  ['Tropea and the crossing','Someone who traveled through Calabria and Sicily in July picked Tropea’s beaches and the clear water as highlights.','Use Tropea for repeat swims and keep the crossing day open after arrival.','https://www.reddit.com/r/travel/comments/1x7ncn4/calabria_sicily_southern_italy_trip/'],
  ['Giardini Naxos with children','A visitor who watched families at the bay highlighted sand and easy buses to Taormina. The same thread describes days with surf at Fontane Bianche.','Use Naxos for the easy repeated swim and check sea conditions for Fontane Bianche.','https://www.reddit.com/r/sicily/comments/1wwge57/where_to_go_for_beaches_with_a_baby/'],
  ['Give Ortigia an unplanned day','People who spent several nights in Ortigia reported enjoying the lanes, food and waterfront without doing everything they had listed.','Keep the final day optional so Marzamemi can give way to a day on foot.','https://www.reddit.com/r/sicily/comments/1vbxxyj/ortigia_itinerary/'],
];
const social = section('social','Local guidance','What travelers found useful',grid(reports.map(([name,summary,advice,source])=>[name,p(summary)+p('<strong>For this trip.</strong> '+advice)+p(link('Read the travel discussion',source))]))+p('Calabria’s destination guides distinguish the equipped promenade beaches from coves reached by paths or boat. Start with a serviced beach for a first swim. Save Riaci for calm conditions and Scilla for a walk through Chianalea.')+p(link('Tropea beach guide',urls.tropea)+' · '+link('Scilla visitor guide',urls.scilla)));
const balance = section('balance','Day math','Beach time with room for towns',H.table(['Activity','Share of sightseeing and leisure time'],[['Water and beach','About 55%'],['Towns and food','About 30%'],['Nature and viewpoints','About 15%']]));
const status = section('status','Settled & Open','What to decide before booking',grid([
  ['Settled in this plan',p('June 8–20. Four nights in Tropea, three in Giardini Naxos and four in Ortigia.')],
  ['Still open',p('Four seats on protected itineraries, one-way rental terms, refundable lodging, and seasonal operating hours. Do not rely on a precise home arrival clock until the ticket is confirmed.')],
]));
const main = {
  slug, title:title+' — June 2027', lang:'en', countries:['italy'], recommended:true, mapPoints, mapColors:colors,
  scorecard, hasPhotoGuide:true, hasFoodGuide:true, packingTags:template.packingTags,
  overrides:{ packing:['Water shoes for rocky coves and a small pack for the ferry deck.','Bring a sun hat and closed shoes for Etna or Alcantara.'] },
  itinerary:{ ...template.itinerary, labelHtml:H.sectionLabel('Day by day','From Tropea to Ortigia','June 8–20, 2027'),days },
  parts:[
    {t:'raw',html:headBody+hero+navToMain+overview+why+stays+calendar},{t:'itinerary'},
    {t:'raw',html:map.toString()+air+ground},{t:'entry'},{t:'raw',html:health+timing},{t:'todo'},
    {t:'raw',html:budget+totals+tips},{t:'packing'},{t:'photoGuide'},{t:'foodGuide'},
    {t:'raw',html:social+balance+status+fire+'<footer><p>Calabria + Eastern Sicily · December 2026 research</p></footer>'},
    template.parts.find(part=>part.t==='lib'),{t:'raw',html:H.mapScripts(template.parts.at(-1).html,mapPoints,colors)},
  ],
  preDepartureTodos:{...template.preDepartureTodos,blocks:[
    {when:'Before booking',title:'Verify flights and the car for four',items:['Check June 8 to Lamezia or Reggio and June 20 from Catania. Confirm checked bags, connection protection and same-day Pittsburgh arrival.','Get a one-way automatic quote and written ferry permission.']},
    {when:'When choosing lodging',title:'Make the bedrooms and parking work',items:['Hold refundable stays with air conditioning where everyone sleeps, real beds and a legal parking approach.']},
    {when:'In the final week',title:'Check water, volcano and driving conditions',items:['Recheck ferry notices and flags, ZTL arrival instructions, Etna access and Catania flight alerts.']},
  ]},
};
fs.mkdirSync(folder,{recursive:true});
write('main',main);

const observed = '2026-12-03';
const expiry = '2027-01-03';
const sourceDefinitions = {
  'calabria-coast': ['Calabria’s Tropea and Capo Vaticano coast', urls.coast, 'Regione Calabria', 'official'],
  'calabria-air-ita': ['Rome to Lamezia routes', urls.ita, 'ITA Airways', 'operator'],
  'calabria-delta-cta-jfk': ['June 2027 Delta Catania to JFK schedule','https://flyteam.jp/en/airline_route/cta_jfk/flight_schedule/2027/06','FlyTeam (OAG)','secondary'],
  'calabria-delta-jfk-pit': ['Delta JFK to Pittsburgh schedule','https://info.flightmapper.net/route/Delta_Air_Lines_DL_JFK_PIT','FlightMapper','secondary'],
  'calabria-delta-return': ['June 20 Catania to Pittsburgh listing',returnListing.url,'Google Flights','observed-quote'],
  'calabria-air-united': ['Summer 2027 network announcement', urls.united, 'United Airlines', 'operator'],
  'calabria-ferry': ['Strait of Messina vehicle ferry', urls.ferry, 'Caronte & Tourist', 'operator'],
  'calabria-ferry-fares': ['Strait of Messina car fares', urls.ferryFares, 'Caronte & Tourist', 'operator'],
  'calabria-climate': ['Tropea station historical monthly means', urls.climate, 'Parchi Marini Calabria', 'historical-dataset'],
  'calabria-water': ['Historical Tropea sea temperatures', urls.water, 'SeaTemperature.info', 'historical-dataset'],
  'calabria-family-menu': ['Tropea pizzeria menu', urls.tropeaFood, 'AlKarem', 'operator'],
  'calabria-sicily-family-menu': ['Giardini Naxos beach restaurant menu', urls.naxosFood, 'Travel Giardini Naxos', 'secondary'],
  'calabria-sicily-routing': ['Tropea to Giardini Naxos via the Strait', 'https://www.google.com/maps/dir/Tropea,+Italy/Villa+San+Giovanni,+Italy/Messina,+Italy/Giardini+Naxos,+Italy', 'Road routing', 'secondary'],
  'calabria-sicily-family-beaches': ['Child-friendly sandy beaches in Sicily', urls.swim, 'Visit Sicily', 'official'],
};
const sourceFile = 'src/_data/shared/evidenceSources.json';
const sourceCatalog = read(sourceFile);
for (const [id,[label,url,publisher,tier]] of Object.entries(sourceDefinitions)) sourceCatalog[id] = {label,url,publisher,tier,scope:id==='calabria-delta-return' ? 'Dated December 2 four-person listing. Fare and availability can change.' : label + '. Supports planning only. Confirm date-specific conditions where applicable.'};
fs.writeFileSync(sourceFile, JSON.stringify(sourceCatalog,null,2)+'\n');
const fact = (id, category, value, sourceLocators, confidence='medium', proxyStatus='derived', expiresAt=expiry) => ({
  id,category,value,sourceLocators,sourceRefs:Object.keys(sourceLocators),confidence,proxyStatus,
  claimType:proxyStatus==='derived'?'derived':'proxy',verifiedAt:observed,expiresAt,
});
const budgetLocators = {'internal-itinerary':'Cash table for all eleven hotel nights, two through directions, family meals and the vehicle crossing.'};
const evidence = {
  schemaVersion:1,slug,reviewedAt:observed,
  evidenceBasis:'June 2027 family calendar, current operator pages, historical climate and estimated road travel. Flight and lodging totals are allowances.',
  confidenceBasis:'The calendar is fixed for this plan. Gateway connections, the car booking and all estimates require a date-specific quote.',
  metrics:{ childActivityFit:{age13:'fits',age8:'fits'}, airHours:null, airElapsedHours:null, connectionHours:null, groundHours:10, timeZones:6, baseMoves:2, longestTransferHours:3.5, fallbackDays:3 },
  facts:[
    fact('budget-band','budget',{lowUsd:total[0],highUsd:total[1],paymentBasis:'cash'},budgetLocators,'low'),
    fact('trip-window','dates',{depart:dates[0],return:dates[1],hotelNights:11,ptoDays:8,juneteenthObserved:'2027-06-18',recoveryDaysAtHome:3},
      {'decision-profile':'June 18 is recorded as paid leave. June 24–26 must be spent in Pittsburgh.'},'high','derived',null),
    fact('climate-proxy','climate',{tropeaJuneMeanC:22.4,siracusaJuneHighF:83},
      {'calabria-climate':'Page 27: monthly historic Tropea station chart shows a June average near 22.4°C.',...read('src/_data/sicily/evidence.json').facts.find(f=>f.id==='climate-proxy').sourceLocators},'medium','current-proxy','2027-05-01'),
    fact('swim-conditions','swim',{temperatureF:[72,74],hasSwim:true,scheduledSwimDays:5},
      {'calabria-water':'June row reports an estimated ten-year average of 23.4°C at Tropea.',
        'calabria-sicily-family-beaches':'Official family swim list includes both Giardini Naxos and Fontane Bianche.'},'medium','current-proxy','2027-05-01'),
    {...read('src/_data/sicily/evidence.json').facts.find(f=>f.id==='wildfire-exposure'),value:{score:3,level:'Moderate',outcome:'Historical Sicily planning context. Exact-route exposure in Calabria remains unquantified.'}},
    fact('itinerary-structure','itinerary',{hotelNights:11,nights:11,bases:3,baseMoves:2,components:bases.map(([name,n])=>name+' · '+n+' nights')},
      {'internal-itinerary':'Daily Sleep facts run June 9 through June 19 across three bases.'},'high','derived',null),
    fact('operational-load','logistics',{bases:3,baseMoves:2,internalFlights:0,rentalCars:1,maxConnections:2,singleTicket:false,longestTransferHours:3.5},
      {'calabria-ferry':'Operator describes a 20-minute vehicle crossing, with normal 40-minute service intervals.',
        'calabria-ferry-fares':'September 2026 ordinary daytime reference: €43.20 for a car and up to five passengers.',
        'calabria-sicily-routing':'Road legs checked at 84 minutes to Villa San Giovanni and 49 minutes from Messina to Naxos.'},'medium','current-proxy'),
    fact('family-food-coverage','food',{plainFoodRequired:true,coveredBases:baseNames},
      {'calabria-family-menu':'Tropea menu lists Margherita, marinara and sausage-and-fries pizza.',
        'calabria-sicily-family-menu':'Lido La Romantica listing documents wood-fired pizza and waterfront meal service.',
        'internal-itinerary':'Food Guide lists plain pizza and sandwiches for every base.'}),
    fact('route-readiness','route',{status:'current-proxy',maxConnections:2,singleTicket:false,exact2027FlightsVerified:false,protectionVerified:false,
      selectedFlightPlan:['June 8 PIT to Lamezia Terme, or Reggio Calabria if connections are better.','June 20 Catania to Pittsburgh, preferably via Newark.'],
      historicalReturnFareUsd:4351, returnElapsedHours:17+31/60, historicalHomeArrival:'2027-06-20T21:26:00-04:00',
      bookingGate:'Verify a protected itinerary for four on each direction and a one-way rental with ferry permission.'},
      {'calabria-air-ita':'ITA lists Rome–Lamezia service. The Pittsburgh itinerary and seats are still open.',
        'calabria-delta-cta-jfk': ['June 2027 Delta Catania to JFK schedule','https://flyteam.jp/en/airline_route/cta_jfk/flight_schedule/2027/06','FlyTeam (OAG)','secondary'],
  'calabria-delta-jfk-pit': ['Delta JFK to Pittsburgh schedule','https://info.flightmapper.net/route/Delta_Air_Lines_DL_JFK_PIT','FlightMapper','secondary'],
  'calabria-delta-return': ['June 20 Catania to Pittsburgh listing',returnListing.url,'Google Flights','observed-quote'],
  'calabria-air-united':'Quarterly report announces scheduled summer 2027 Catania service subject to approval.',
        'calabria-delta-return':'December 2 listing for June 20: $4,351 for four via JFK, 5h10 connection, 9:26 p.m. Pittsburgh arrival.',
        'calabria-delta-cta-jfk':'June schedule lists DL245 daily, 09:55 Catania to 14:20 JFK local, duration 10h25.',
        'calabria-delta-jfk-pit':'Schedule lists DL4995 at 19:30 JFK to 21:26 PIT local, duration 1h56.'},'medium','current-proxy'),
    {...read('src/_data/sicily/evidence.json').facts.find(f=>f.id==='etna-travel-disruption')},
    fact('visited-overlap','novelty',{score:5,overlap:[]},{'decision-profile':'Calabria and eastern Sicily are outside the recorded recent family trip overlap.'},'high','derived',null),
  ],
  axes:{},
};
const axisReasons = {
  budget:['budget-band','The high planning case passes the preferred ceiling. The range includes bags and a one-way automatic.'],
  weather:['climate-proxy','Historical June conditions favor beach days. Plan early starts for exposed lanes and crater walks.'],
  fireRisk:['wildfire-exposure','Sicily has moderate historical exposure. Calabria’s precise June route exposure is still open.'],
  swim:['swim-conditions','Four nights by Tropea and sandy options in Naxos and southeast Sicily. Day order can change with surf and wind.'],
  variety:['itinerary-structure','Two coastlines, an old-town stay, and a choice of volcanic or gorge scenery.'],
  ease:['operational-load','Two lodging moves and a vehicle ferry. The Calabria flight may take two connections.'],
  food:['family-food-coverage','Current plain-pizza choices and practical fallback meals across the three bases.'],
  risk:['route-readiness','The open Calabria gateway, cross-strait car rental and Catania ash exposure need a verified booking plan.'],
  nights:['trip-window','Eleven hotel nights meet the shared 4/5 rubric.'],
  novelty:['visited-overlap','Both regions are outside the recorded recent family destinations.'],
  pto:['trip-window','Eight covered weekdays after deducting the June 18 paid holiday.'],
};
for (const [axis,[id,rationale]] of Object.entries(axisReasons)) evidence.axes[axis] = {score:scorecard.axes[axis],rationale,evidence:axis==='risk'?[id,'etna-travel-disruption']:[id]};
const confidence = deriveEvidenceConfidence(evidence,read('tools/scorecard.manifest.json'));
evidence.overallConfidence=confidence.overall;
for (const [axis,grade] of Object.entries(confidence.axes)) evidence.axes[axis].confidence=grade;
write('evidence',evidence);

const canonicalId = 'calabria-east-jun8-20';
write('variants',{schemaVersion:1,slug,canonicalId,variants:[{
  id:canonicalId,canonical:true,status:'documented-needs-live-quotes',label:'Tropea 4, Giardini Naxos 3, Ortigia 4 · June 8–20',
  nights:11,ptoDays:8,budget:{lowUsd:total[0],expectedUsd:null,highUsd:total[1],distribution:'planning-band',chanceUnderPreferredMax:null},
  removedExperiences:[],notes:'Eight PTO days with June 18 paid. Exact flights, rental and lodging are open.',
  confidence:'low',claimType:'derived',sourceRefs:['internal-itinerary','decision-profile'],
  sourceLocators:{...budgetLocators,'decision-profile':'June 18 observed holiday and June 24–26 Pittsburgh requirement.'},
}],alternateStatus:'not-needed',alternateNotes:'June 9–20 is a calendar fallback only until flights are checked.'});

const photographers = [
  ['tropea', 'Tropea and Santa Maria dell’Isola', 'Go to the town belvedere for a wide composition or work from the beach below the limestone cliff.', 'Late light on the town. Stay for blue hour if dinner timing works.', urls.tropea, 'Santa Maria dell’Isola Tropea'],
  ['vaticano', 'Capo Vaticano and Grotticelle', 'Use the signed viewpoint and then shoot from the beach to show the water and rock at eye level.', 'Go early for quieter shores or wait for side light over the headland.', urls.coast, 'Grotticelle Beach Ricadi'],
  ['scilla', 'Scilla and Chianalea', 'Frame the village from the waterfront or use the castle and beach together from Marina Grande.', 'Morning before the ferry for streets, or later if changing to a day trip.', urls.scilla, 'Chianalea Scilla'],
  ['taormina', 'Taormina and Isola Bella', 'Work from above the cove to show the islet, or frame Etna through the theater arches if visible.', 'Go early before the busy part of the day.', urls.naxos, 'Isola Bella Taormina'],
  ['etna', 'Mount Etna’s lower craters', 'Use a walking figure against the dark ridges for scale and keep to open trails.', 'Choose clear weather and check access before the drive.', urls.etna, 'Crateri Silvestri Etna'],
  ['ortigia', 'Ortigia’s waterfront', 'Look for reflections, the ramparts and warm limestone. Use the sea wall to lead into the frame.', 'Late afternoon on stone. Walk the Lungomare again after sunset.', urls.ortigia, 'Lungomare Alfeo Ortigia'],
  ['noto', 'Noto’s cathedral and side streets', 'Start at the cathedral steps and look up at the balconies on Via Nicolaci.', 'Late light for the honey-colored facades.', urls.noto, 'Noto Cathedral'],
  ['marzamemi', 'Marzamemi’s fishing square', 'Go to Piazza Regina Margherita, then frame the sea from the harbor wall.', 'Early morning makes the small piazza easier to photograph.', urls.swim, 'Piazza Regina Margherita Marzamemi'],
];
write('photoGuide',{html:section('photo-guide','Photography','Photographer Guide',
  '<link rel="stylesheet" href="../../assets/css/photo-guide.css?v=20261202"><details class="photo-detail-guide"><summary><strong>Photo spots, light and viewpoints</strong></summary><div class="photo-guide-body">'+
  photographers.map(([key,name,where,light,source,query])=>{
    const pic=photo(key);
    const place=encodeURIComponent(query);
    return '<article class="pg-spot"><div class="pg-spot-head"><h3>'+name+'</h3></div><div class="pg-gallery photo-reference-gallery"><figure class="pg-gitem photo-reference-figure"><a href="'+pic.src+'" target="_blank" rel="noopener noreferrer">'+img(pic).replace('<img ', '<img data-guide-transfer ')+'</a></figure></div><div class="pg-reference-notes"><div class="pg-grid"><section><h4>Where to stand</h4>'+p(where)+'</section><section><h4>Best light</h4>'+p(light)+'</section><section><h4>Access</h4>'+p(link('Visitor information',source))+'</section></div></div><aside class="pg-meta-side"><div class="pg-map-embed">'+'<a class="pg-map" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query='+place+'">Open in Maps</a>'+'<iframe loading="lazy" title="Map of '+name+'" src="https://www.google.com/maps/embed?origin=mfe&amp;pb=!1m3!2m1!1s'+place+'!6i13"></iframe></div><div class="pg-inspiration-links">'+'<h4>Pro Inspiration Searches</h4>'+link('Google Images','https://www.google.com/search?tbm=isch&q='+place)+link('Instagram','https://www.instagram.com/explore/tags/'+({tropea:'tropea',vaticano:'capovaticano',scilla:'chianalea',taormina:'isolabellataormina',etna:'etna',ortigia:'ortigia',noto:'notosicilia',marzamemi:'marzamemi'}[key])+'/')+link('500px','https://500px.com/search?q='+place+'&type=photos')+link('Flickr','https://www.flickr.com/search/?text='+place)+'</div></aside></article>';
  }).join('')+'</div></details>')});
const meals = [
  ['Tropea','AlKarem', 'Plain Margherita (€7 in the displayed menu) and pizzas with simple toppings.',urls.tropeaFood],
  ['Tropea','Premiata Forneria', 'Margherita or marinara. Take pizza back to the apartment if the kids run out of steam.',urls.bakery],
  ['Giardini Naxos','Lido La Romantica', 'Wood-fired pizza by the shore. Check kitchen opening hours before heading over.',urls.naxosFood],
  ['Giardini Naxos','Picnic at the beach', 'Pick up bread, fruit and plain pastries on the way. Save a gelato stop for the walk home.',urls.naxos],
  ['Ortigia','Market lunch', 'Get bread, fruit and a plain sandwich at the market before choosing anything more elaborate.',urls.ortigia],
  ['Ortigia','Vabbè Pizza, mainland Syracuse', 'A Margherita dinner away from the island. Keep it for a day when you already have the car.',urls.sicilyFood],
];
const foodTemplate = load(read('src/_data/sicily-west/foodGuide.json').html);
write('foodGuide',{html:section('food-guide','Food Guide','What to eat in each base',
  '<style>'+foodTemplate('style').first().html()+'</style><details class="fg-wrap"><summary><span class="fg-sum-txt"><strong>Family meals, picnic stops and pizza</strong></span></summary><div class="fg-body">'+
  H.table(['Base','Where','What works'],meals.map(([base,name,description,source])=>[base,link(name,source),description]))+'</div></details>')});
const experience = (title,place,description,family,visit,dayId,fit) => ({
  title,place,description,family,visit,dayId,fit,traveler:{label:'Visitor information',url:visit},
});
write('experienceGuide',{intro:'Choose one of these on the day it fits. Build the swim days around sea conditions.',experiences:[
  experience('Swim beneath the Capo Vaticano headland','Grotticelle, Ricadi','Spend a full morning at the coves below the headland and walk to a viewpoint if the family wants another look.','Start on the sand and save rocky areas for calm water.',urls.coast,'day3','June 11 · Capo Vaticano'),
  experience('Walk Chianalea before crossing the strait','Scilla, Calabria','Follow the foot lanes between houses built at the water’s edge. Add the castle view or lunch before the ferry.','If the transfer is running late, stay at the waterfront and trim the stop.',urls.scilla,'day5','June 13 · Strait transfer'),
  experience('Walk Etna’s volcanic slopes with a guide','Mount Etna, Sicily','Choose a lower-elevation family outing when the terrain is open and the weather cooperates.','Confirm the distance, age limits and local access before booking. Keep Naxos as the fallback.','https://etnaforkids.it/en','day7','June 15 · Optional Etna outing'),
  experience('Take a small boat around Ortigia','Ortigia, Syracuse','See the city walls and sea caves from the water on an operator-led outing when conditions suit.','Ask about life jackets and choose a short sailing if the kids want an easy day.','https://ortigiatour.it/en/boat-tour-of-ortigia/','day9','June 17 · Ortigia on foot or by boat'),
]});
