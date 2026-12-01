import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from 'cheerio';
import * as H from '../.agents/skills/travel-itinerary/scripts/itinerary-helpers.mjs';

const slug = 'sardinia-sicily';
const dir = 'src/_data/' + slug;
const photosDir = 'assets/img/' + slug;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
const template = read('src/_data/sicily/main.json');
const mapTemplate = read('src/_data/sardinia-corsica/main.json');
const manifest = read('tools/scorecard.manifest.json');
const { carousels, hero, bases } = read(photosDir + '/_photo-plan.json');
const title = 'Sardinia + Sicily — June 2027';
const departure = '2027-06-09';
const home = '2027-06-21';
const nights = 11;
const pto = 8;
const checked = '2026-12-01';
const reprice = '2026-12-15';
const familyFare = 2448 + 179 + 2629;
const flightSources = {
  outbound: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA5agcIARIDUElUcgcIARIDT0xCQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD',
  crossing: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTE1agcIARIDQ0FHcgcIARIDQ1RBQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD',
  home: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTIxagcIARIDQ1RBcgcIARIDUElUQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD',
  laterHome: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTIyagcIARIDQ1RBcgcIARIDUElUQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD',
  laterOutbound: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTEwagcIARIDUElUcgcIARIDT0xCQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD',
  unitedOpenJaw: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA4agcIARIDUElUcgcIARIDT0xCGh4SCjIwMjctMDYtMjJqBwgBEgNDVEFyBwgBEgNQSVRAAUABQAFAAkgBcAGCAQsI____________AZgBAw&hl=en&curr=USD',
  palermo: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTE3agcIARIDQ0FHcgcIARIDUE1PQAFAAUABQAJIAXABggELCP___________wGYAQI&hl=en&curr=USD',
  cataniaOutbound: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTEwagcIARIDUElUcgcIARIDQ1RBQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD',
  olbiaHome: 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTIyagcIARIDT0xCcgcIARIDUElUQAFAAUABQAJIAXABggELCP___________wGYAQI&hl=en&curr=USD',
};
const suppliers = {
  baunei: ['Cala Goloritzé access', 'https://www.turismobaunei.eu/en/services/excursion-to-cala-goloritze'],
  permits: ['Baunei trail hours and reservation window', 'https://www.turismobaunei.eu/services/il-sentiero-per-cala-goloritze'],
  pedra: ['SardegnaTurismo · Pedra Longa', 'https://www.sardegnaturismo.it/en/explore/pedra-longa?page=2'],
  rocceRosse: ['SardegnaTurismo · Rocce Rosse', 'https://www.sardegnaturismo.it/en/explore/rocce-rosse?language=it'],
  boat: ['Mare Ogliastra sailings and rates', 'https://www.mareogliastra.com/'],
  halfBoat: ['Explorando Supramonte boat tour', 'https://www.trekkingbaunei.it/en/sardegna/boat-trip-baunei/'],
  agugliastra: ['Hotel Agugliastra rooms', 'https://www.hotelagugliastra.it/en/rooms-hotel-agugliastra-sardinia-santa-maria-navarrese/'],
  nicoletta: ['Hotel Nicoletta rooms', 'https://www.hotelnicoletta.info/en/rooms-hotel-nicoletta/'],
  cagliariStay: ['Holiday Inn Cagliari', 'https://www.ihg.com/holidayinn/hotels/us/en/cagliari/cglit/hoteldetail'],
  ortigiaStay: ['Alla Giudecca apartments', 'https://www.allagiudecca.it/'],
  cataniaStay: ['Catania International Airport Hotel', 'https://www.cataniainternationalairporthotel.com/'],
  cagliariCar: ['Cagliari Airport rental operators', 'https://www.sogaer.it/en/noleggio-auto/noleggiare'],
  cataniaCar: ['Catania Airport rental operators', 'https://aeroporto.catania.it/en/rent-a-car'],
  ortigia: ['Visit Sicily · Ortigia', 'https://www.visitsicily.info/en/attrazione/isola-di-ortigia/'],
  noto: ['Visit Sicily · Noto', 'https://www.visitsicily.info/en/noto/'],
  cataniaDuomo: ['Visit Sicily · Piazza del Duomo', 'https://www.visitsicily.info/en/attrazione/piazza-del-duomo-e-cattedrale-di-santagata/'],
  beach: ['Lido Fontane Bianche', 'https://www.lidofontanebianche.it/'],
  vendicari: ['Vendicari family admission', 'https://www.riserve-vendicari-cavagrande-pantalica.it/tariffe/'],
  beachRates: ['Fontane Bianche lido rates', 'https://www.lidofontanebianche.it/tariffe-2/'],
  beachFood: ['Fontane Bianche beach restaurant', 'https://www.lidofontanebianche.it/ristorante-sul-mare-fontane-bianche/'],
  etna: ['Parco dell’Etna · current access ordinances', 'https://parcoetna.it/ordinanze-sindaci/'],
  etnaFood: ['Rifugio Sapienza restaurant and pizzeria', 'https://www.rifugiosapienza.com/en/home'],
  cable: ['Funivia dell’Etna fares and hours', 'https://www.funiviaetna.com/tickets/'],
  taormina: ['Parco Naxos Taormina', 'https://parconaxostaormina.com/'],
  sardiniaFood: ['Hotel Santa Maria restaurant', 'https://www.albergosantamaria.it/en/restaurant-santa-maria/'],
  lungomare: ['Ristorante Lungomare', 'https://www.ristorantelungomare.com/la-cucina'],
  cagliariFood: ['Impasto Cagliari', 'https://impasto.me/'],
  borderi: ['Caseificio Borderi menu', 'https://www.multimenu.it/wp-content/uploads/clienti/caseificio-borderi/MENU02.pdf'],
  pizza: ['Schiticchio Ortigia menu', 'https://www.schiticchio.com/schitticchio-in-via-cavour-menu/'],
  sicilyPizza: ['Sicily Pizzeria Ortigia', 'https://www.sicilypizzeria.it/'],
  notoFood: ['Casa Matta pizzeria in Noto', 'https://casamattanoto.it/en/'],
};
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const a = (label, href) => '<a href="' + esc(href) + '" target="_blank" rel="noreferrer">' + esc(label) + '</a>';
const link = key => a(...suppliers[key]);
const usd = value => '$' + value.toLocaleString('en-US');
const band = (low, high) => usd(low) + '–' + usd(high);
const rel = file => '../../' + photosDir + '/' + file;
const section = (id, eyebrow, heading, intro, body = '') =>
  '<section id="' + id + '" class="divider">' + H.sectionLabel(eyebrow, heading, intro) + body + '</section>\n';
const panel = (heading, body) => H.card(heading, '<p>' + body + '</p>');
const grid = panels => '<div class="plan-grid">' + panels.join('') + '</div>';
const factRows = (...entries) => entries.map(([label, value]) => H.fact(label, value));

const items = [
  ['Flights · three purchases, seats and bags allowance', 5500, 6600],
  ['Santa Maria Navarrese · 4 nights', 950, 1560],
  ['Cagliari airport area · 1 night', 150, 300],
  ['Ortigia · 5 nights', 1100, 1550],
  ['Catania airport area · 1 night', 220, 310],
  ['Two automatic rentals, protection and one-way Sardinia fee', 1000, 1700],
  ['Fuel, parking and airport rides', 250, 400],
  ['Food · family groceries and casual dinners', 1200, 1700],
  ['Activities · Orosei boat, trail, and flexible Sicily outings', 450, 850],
  ['Insurance, documents and contingency', 450, 800],
];
const floor = items.reduce((sum, [, low]) => sum + low, 0);
const ceil = items.reduce((sum, [,, high]) => sum + high, 0);
const axes = { budget: 1, weather: 4, fireRisk: 3, swim: 4, variety: 5, ease: 2, food: 4, risk: 3, nights: 4, novelty: 5, pto: 3 };
const totalBaked = manifest.axes.reduce((sum, axis) => sum + axes[axis.id] * axis.weightDefault, 0);
const budget = { floorUsd: floor, ceilUsd: ceil, targetUsd: 12000, preferredMaxUsd: 15000 };
const scorecard = {
  displayName: 'Sardinia + Sicily',
  blurb: 'Two Italian islands with just two main bases',
  axes,
  weightDefaults: Object.fromEntries(manifest.axes.map(axis => [axis.id, axis.weightDefault])),
  budget,
  pto: { days: pto, nights },
  facets: { continent: 'europe', maxConnections: 1, swimTempF: [72, 75], noPassport: false, singleTicket: false, hasSwim: true },
  totalBaked,
};

assert.equal((Date.parse(home) - Date.parse('2027-06-10')) / 86400000, nights);
assert.equal(axes.pto, manifest.ptoRubric[pto]);
const seaSardinia = 'Historical east-coast June sea around 72–75°F. On land, pack for roughly 63–84°F across the broader Sardinia route. Wind and cloud change how long kids stay in.';
const seaSicily = 'Historical Syracuse June air around 64–83°F, with Ionian water around 72–74°F. Check beach flags and give the kids time to warm up.';
const sardinianMeals = [
  link('sardiniaFood') + ' for local pasta. Ask for a small plain pasta.',
  link('lungomare') + ' for Sardinian first courses. Ask which pasta they can serve simply.',
  'Conad in Tortolì for fruit, bread, yogurt and the next day’s packed lunch.',
];
const sicilianMeals = [
  link('pizza') + ' in Via Cavour for margherita, burger and fries.',
  link('sicilyPizza') + ' for a second pizza option in Ortigia.',
  'Keep familiar groceries and breakfast in your apartment so nobody has to wait for a restaurant to open.',
];

const definitions = [
  ['c1', 'Santa Maria Navarrese waterfront', 39.9903, 9.6886, 'Public waterfront walk and beach access are free. Pay only for optional chairs or a snack.', seaSardinia, 'Make the arrival swim walkable and skip a second drive.', 'Choose a family room with a terrace or a pool.', sardinianMeals, ['Town beach and a gelato if jet lag wins.'], ['agugliastra']],
  ['c2', 'Pedra Longa and Tancau shore', 40.0270, 9.7075, 'The roadside viewpoint and public shoreline need no paid tour. Budget separately for any parking and beach services.', seaSardinia, 'See the limestone tower from land and swim at easier Tancau or the village beach.', 'Book a table by the water after the swim.', sardinianMeals, ['Stay at Tancau if the walk is exposed or the sea is rough.'], ['pedra']],
  ['c3', 'Gulf of Orosei boat day', 39.9933, 9.6932, 'Mare Ogliastra lists full-day excursions at €65–70 per person on its current public page. Confirm child fares and extras for four.', seaSardinia, 'Take a shared boat and bring water, sandwiches and water shoes.', 'Book a small-group trip from the village harbor with a flexible wind policy.', sardinianMeals, ['If wind cancels the boat, use June 13 and drop the long hike.'], ['boat','halfBoat']],
  ['c4', 'Cala Goloritzé trail or an easy local swim', 40.1089, 9.6904, 'Baunei lists a €7 ticket and a booking window opening three days before the walk. Check 2027 child rules and availability.', seaSardinia, 'Keep the beach alternative free. The steep climb back is optional.', 'Book a local hiking guide if the family wants the geology and route context.', sardinianMeals, ['Tancau or Santa Maria Navarrese if there is heat, tiredness or a late boat reschedule.'], ['baunei','permits']],
  ['c5', 'Cagliari evening near the airport', 39.2242, 9.1167, 'Castello lanes and the exterior bastions are free. Parking and dinner are separate.', 'Sardinia’s June coastal climate is generally warm. The city stop is an optional evening walk.', 'Stay in the airport area and skip city parking if the drive runs late.', 'Have a sit-down dinner before reducing the next morning to a transfer.', [link('cagliariFood') + ' for pizza.', link('cagliariStay') + ' has a restaurant. Confirm hours and children’s options.'], ['Check in, eat near the hotel and leave Castello for another trip.'], ['cagliariCar']],
  ['c6', 'Ortigia arrival on the Ionian coast', 37.0595, 15.2930, 'An evening harbor walk is free. Allow for paid parking and dinner.', seaSicily, 'Use the Talete car park or parking confirmed by lodging outside the ZTL.', 'Choose a kitchen apartment with a shaded terrace.', sicilianMeals, ['Keep the first Sicily evening to pizza and a short waterfront walk.'], ['ortigia','ortigiaStay']],
  ['c7', 'Ortigia lanes, piazza and waterfront', 37.0597, 15.2935, 'Outdoor lanes, Piazza Duomo and the public waterfront are free. Interior admission is optional.', seaSicily, 'Shop for lunch and explore the old town in the morning.', 'Book an early dinner near the water.', sicilianMeals, ['Choose a shaded market visit and rest during the hottest hours.'], ['ortigia']],
  ['c8', 'Noto’s baroque center', 36.8910, 15.0706, 'Corso Vittorio Emanuele and cathedral steps are free to explore. Price any palace or terrace visit separately.', seaSicily, 'Walk the public street and pick one granita stop. Return to Ortigia after lunch.', 'Have a long lunch or choose a single paid terrace if the family wants a view.', [link('notoFood') + ' lists pizza.', ...sicilianMeals.slice(0, 2)], ['If it is hot, visit Noto early or spend the entire day in Ortigia.'], ['noto']],
  ['c9', 'Fontane Bianche swim day', 36.9667, 15.2074, 'Use public sand for free. Lido rates vary by section and day. Quote four places directly if reserved shade matters.', seaSicily, 'Pack a picnic and arrive early to find public space.', 'Reserve umbrella shade for a full family beach day.', [link('beachFood') + ' for a beach lunch. Confirm current menu.', ...sicilianMeals.slice(0, 2)], ['Vendicari is a substitute if the family wants a coastal walk. The operator currently lists a €7 family ticket, payable by card.', 'Stay in Ortigia if the wind is wrong.'], ['beach','beachRates','vendicari']],
  ['c10', 'Etna south-side craters', 37.6994, 15.0006, 'The lower outing is a parking-and-walk plan if access allows. Cable-car and higher tours are optional paid upgrades. Check the operator’s current tariff.', 'The Etna parking area and exposed craters are cooler and windier than Syracuse. Bring layers and check local conditions before leaving.', 'Visit the lower craters only, while access is open, then return before dinner.', 'Choose a guided outing only if the family wants a longer volcano day.', [link('etnaFood') + ' has a pizzeria. Confirm opening hours.', ...sicilianMeals.slice(0, 2)], ['Taormina is an optional substitute. An Ortigia or swim day has the least driving.'], ['etna','cable']],
  ['c11', 'Taormina and Isola Bella · substitute for Etna', 37.8504, 15.3014, 'The public viewpoint and beach have free options. Theatre and transport are optional paid extras.', seaSicily, 'Pick either the old town or the beach. Avoid doing both if the family wants a slower day.', 'Take the theatre visit if it is the day’s priority.', sicilianMeals, ['Keep Ortigia as your base. Skip the drive entirely on a high-heat or tired day.'], ['taormina']],
  ['c12', 'Catania’s Piazza del Duomo · optional last stroll', 37.5023, 15.0873, 'The public piazza is free. A city stop adds parking or a taxi and is optional.', 'Coastal Sicily is warm in June. Leave the last afternoon uncommitted until the car is returned.', 'Leave Ortigia after an easy morning, return the car and go directly to the airport-area lodging.', 'Take a taxi into Catania for dinner only if the car and morning transfer are settled.', [link('cataniaStay') + ' lists a hotel restaurant. Confirm hours.', 'Pack familiar snacks from Ortigia for an early airport morning.'], ['Go straight to the hotel if ash, traffic or a slow car return affects the afternoon.'], ['cataniaCar']],
];

const daySpecs = [
  ['c0','Pittsburgh to JFK and overnight to Olbia','Outbound red-eye · no hotel night', [['Depart','Pittsburgh 11:49 AM local time on Delta'],['Connect','JFK 5h04'],['Sleep','In the air. The 11 Italy nights start tomorrow.']], 'Keep the two Delta segments on one through itinerary. Have dinner before boarding if the terminal has the kids’ preferred options.', []],
  ['c1','Arrive in Olbia and drive to Ogliastra','Land at 9:00 AM · one task after the drive', [['Sleep','Santa Maria Navarrese · night 1 of 4'],['Car','Pick up an automatic at Olbia'],['Drive','Allow about 2–2½ hours on the road after the airport']], 'Shop once, settle in, and walk to the water if everyone still has energy.', ['c1']],
  ['c1','Pedra Longa and an easy beach','Limestone views and a swim from shore', [['Sleep','Santa Maria Navarrese · night 2 of 4'],['Plan','Short Pedra Longa viewpoint and an easy village or Tancau swim']], 'Make this a low-mileage day before the boat. Have lunch in town or bring a picnic.', ['c2']],
  ['c1','Gulf of Orosei boat day','The big Sardinia water day', [['Sleep','Santa Maria Navarrese · night 3 of 4'],['Board','Use the village harbor'],['Backup','June 13 if the operator moves the boat']], 'Choose an operator that visits Cala Mariolu and other accessible coves according to the wind. View Cala Goloritzé from the water without counting on a beach landing.', ['c3']],
  ['c1','Cala Goloritzé or a short swim day','A real hike only if everyone wants the climb', [['Sleep','Santa Maria Navarrese · night 4 of 4'],['Permit','Check June 10 for June 13 access'],['Keep flexible','The boat takes priority if moved from yesterday']], 'The return climb is exposed. If the kids have had enough, choose a local swim and skip the timed hike.', ['c4']],
  ['c2','Ogliastra morning and drive to Cagliari','Move the long drive off the flight morning', [['Sleep','Cagliari airport area · 1 night'],['Drive','Allow about 2–2½ hours from Santa Maria Navarrese'],['Optional','Castello only if there is time after the drive']], 'Confirm next morning’s CAG rental-return hours. Choose a hotel where a quick dinner is easy.', ['c5']],
  ['c3','Nonstop to Sicily and settle into Ortigia','The island flight gets its own day', [['Sleep','Ortigia · night 1 of 5'],['Fly','Ryanair CAG 11:50 AM → CTA 1:05 PM'],['Car','Return the Sardinia rental at CAG. Collect the Sicily rental in Catania.']], 'Allow about one hour on the road after baggage and pickup. Check parking and ZTL access with your lodging before driving in.', ['c6']],
  ['c3','Walk Ortigia from your door','Market lanes, shade and an easy evening', [['Sleep','Ortigia · night 2 of 5'],['Plan','Piazza Duomo, old lanes and the waterfront on foot']], 'Use the kitchen and keep the car parked. Swap a long sightseeing list for a rest after lunch.', ['c7']],
  ['c3','Noto before the heat','Baroque streets and one long lunch', [['Sleep','Ortigia · night 3 of 5'],['Drive','Plan about 45 minutes each way and park outside the center']], 'Keep the outing to one town and return for the evening. If Noto gets hot, cut the paid interiors before cutting the lunch break.', ['c8']],
  ['c3','Fontane Bianche and a free afternoon','Juneteenth observed · swim and reset', [['Sleep','Ortigia · night 4 of 5'],['Plan','Sandy beach or a no-driving day in Ortigia']], 'Bring a picnic or choose reserved shade. Protect this slower day so the trip still has room for a weather swap.', ['c9']],
  ['c3','Choose Etna, Taormina or another swim','One optional outing on the final full day', [['Sleep','Ortigia · night 5 of 5'],['Option','Etna lower craters if open, or Taormina as a single replacement'],['Fallback','Another easy day near Ortigia']], 'Do not stack Etna and Taormina. Pick the outing once you know the visibility, access and family energy.', ['c10','c11']],
  ['c4','Return the car and sleep near Catania Airport','Move fuel, desk and luggage work off flight day', [['Sleep','Catania airport area · 1 night'],['Drive','Allow about an hour from Ortigia, plus fuel and handover'],['Ride','Confirm a taxi or shuttle for the early start']], 'If the car is returned early and everyone wants one last outing, take a taxi to Piazza del Duomo. The airport hotel is the priority.', ['c12']],
  ['c0','Catania to JFK to Pittsburgh','Home two days before the first required full day', [['Depart','Catania 9:55 AM on Delta'],['Connect','JFK 5h10 for entry, bag recheck and security'],['Home','Pittsburgh 9:26 PM, June 21']], 'Aim to be at CTA around 7:00 AM. Check flight status and any Etna ash disruption June 20. June 22 and 23 remain free if the return moves.', []],
];

assert.equal(new Set(Object.values(carousels).flat().map(photo => photo.file)).size, Object.values(carousels).flat().length,
  'A day carousel photo may appear in only one day carousel');
const spots = Object.fromEntries(definitions.map(([id, name, lat, lng, cost, climate, save, splurge, restos, alts, refs]) => {
  assert.ok(carousels[id]?.length >= 2, 'Expected at least two curated photos for ' + id);
  return [id, H.mkSpot({ name: esc(name), carouselId: id, images: carousels[id].map(({ file, alt, captionTitle, credit }) => ({ ...H.img(rel(file), captionTitle, credit), alt })), lat, lng, cost, climate, save, splurge,
    restos, alts, blogs: refs.map(key => ({ label: suppliers[key][0], href: suppliers[key][1] })) })];
}));
const days = daySpecs.map(([color, heading, feel, facts, note, ids], i) => {
  const when = new Date(Date.UTC(2027, 5, 9 + i));
  const eyebrow = when.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }) + ' · Jun ' + (9 + i);
  return H.day('day' + i, color, String(i), eyebrow, esc(heading), esc(feel), '', factRows(...facts), esc(note), ids.map(id => spots[id]),
    color === 'c0' ? 'Flights only' : null);
});
assert.equal(days.filter(day => day.facts.some(fact => fact.label === 'Sleep' && / · (?:night \d+ of \d+|1 night)$/.test(fact.valueHtml))).length, nights);

const layout = [
  ['air',11,22,'Pittsburgh → JFK → Olbia'],
  ['car',9,15,'Olbia arrival, rental, drive south'],['water',16,19,'Easy local swim'],
  ['hike',9,12,'Pedra Longa viewpoint'],['water',13,18,'Tancau or the village beach'],
  ['water',8,18,'Gulf of Orosei boat'],
  ['hike',8,14,'Cala Goloritzé or the moved boat'],['rest',15,18,'Rest or village swim'],
  ['water',9,12,'Easy Ogliastra morning'],['car',13,18,'Drive to Cagliari'],
  ['air',10,14,'Cagliari → Catania'],['car',14,17,'Rental, drive to Ortigia'],
  ['town',9,13,'Piazza Duomo and Ortigia lanes'],['rest',15,18,'Waterfront and rest'],
  ['town',9,14,'Noto and lunch'],['rest',15,18,'Return to Ortigia'],
  ['water',9,16,'Fontane Bianche'],
  ['hike',8,15,'Etna or Taormina or a swim'],
  ['car',12,17,'Fuel, car return and airport hotel'],
  ['air',8,22,'Catania → JFK → Pittsburgh'],
];
const blockCounts = [1,2,2,1,2,2,2,2,2,1,1,1,1];
let offset = 0;
const tripDays = blockCounts.map((count, i) => {
  const blocks = layout.slice(offset, offset + count).map(([act,start,end,label]) => ({ act,start,end,label }));
  offset += count;
  return { date: [6,9+i], blocks };
});
assert.equal(offset, layout.length);
const calendar = H.calendarGrid({ window: [2027,6,9,6,21], tripDays,
  intro: 'The June 9 red-eye is separate from the 11 lodging nights. The grid shows local times in broad blocks. See Air Travel for exact departures.' });
const regions = { ogliastra: '#1f6f78', cagliari: '#c25a3a', ortigia: '#3f7d4e', catania: '#3a6ea5' };
const mapPoints = [
  H.point('Olbia Airport',40.8996,9.5176,'ogliastra','flight'),
  H.point('Santa Maria Navarrese harbor',39.9933,9.6932,'ogliastra','town'),
  H.point('Pedra Longa',40.027,9.7075,'ogliastra','view'),
  H.point('Cala Goloritzé',40.1089,9.6904,'ogliastra','hike'),
  H.point('Cala Mariolu',40.1247,9.6817,'ogliastra','beach'),
  H.point('Tancau beach',39.9796,9.6833,'ogliastra','beach'),
  H.point('Castello, Cagliari',39.2242,9.1167,'cagliari','town'),
  H.point('Cagliari Airport',39.2515,9.053,'cagliari','flight'),
  H.point('Piazza Duomo, Ortigia',37.0597,15.2935,'ortigia','town'),
  H.point('Noto',36.891,15.0706,'ortigia','town'),
  H.point('Fontane Bianche',36.9667,15.2074,'ortigia','beach'),
  H.point('Etna south',37.6994,15.0006,'catania','hike'),
  H.point('Taormina',37.8504,15.3014,'catania','town'),
  H.point('Catania Airport',37.4668,15.0664,'catania','flight'),
  H.point('Piazza del Duomo, Catania',37.5023,15.0873,'catania','town'),
];
const shell = H.sliceChrome(template.parts[0].html, title);
assert.match(shell.headBody, /<title>Sardinia \+ Sicily — June 2027<\/title>/);
const chrome = shell.headBody.replace('</head>', `<style>
@media (min-width:900px) { #stays .bases { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:680px) {
  .pvcar .track figcaption { padding-bottom:72px; }
  .pvcar .nav { top:32%; }
  .pvcar .dots { display:none; }
}
</style></head>`);
const nav = shell.navToMain
  .replace(/<a href="#(?:best-window|points|flight-details)">[^<]*<\/a>\s*/g, '')
  .replace('<a href="#stays">', '<a href="#kids-favorites">Kids’ Favorites</a><a href="#stays">');
const preview = H.preview({
  kicker: 'Family trip · June 9–21, 2027',
  h1Main: 'Sardinia + Sicily',
  h1Sub: 'Ogliastra coves · Ortigia lanes · Etna',
  lead: 'Five nights in Sardinia and six in Sicily, all on land. Spend four nights by the boat harbor in Santa Maria Navarrese, then five in walkable Ortigia. Put the two airport stays at the edges of the early flights.',
  stats: [['11','Nights in Italy'],['2','Main bases'],['8','PTO days'],['Jun 9–21','2027']],
  split: [[45,'Water','water'],[30,'Towns & food','town'],[25,'Nature','nature']],
  images: hero.map(({ file, day, alt, captionTitle, credit }) => [rel(file), 'Day ' + day + ' · ' + days[day].eyebrow, esc(captionTitle), esc(alt.replace(/[.!?]$/, '') + '. ' + credit)]),
});
assert.ok(hero.length >= 10 && bases.length === 4, 'Expected a full hero selection and four base photos');

const overview = section('overview','The Plan at a Glance','Two islands and two long stays','June 9–21, 2027. June 9 is the flight overnight. All eleven hotel nights are in Italy, starting June 10.',
  '<div class="tldr" data-audit-rank="0"><b>Sardinia + Sicily · ' + totalBaked + '/55.</b> ' + band(floor,ceil) + ' family planning range. Airfare listed at ' + usd(familyFare) + ' before extras.</div>' +
  '<div class="overview">' + [
    ['Sardinia','4 nights Santa Maria Navarrese + 1 Cagliari area','Start on the east coast and move to Cagliari the afternoon before the island flight.'],
    ['Sicily','5 nights Ortigia + 1 Catania Airport area','Walk Ortigia, swim at Fontane Bianche, and choose one big day out.'],
    ['Flights','One stop each way through JFK','June 15 is a 1h15 island flight. June 21 is the flight home.'],
    ['Recovery','June 22 and 23 are free','The island flight and the last airport night are separated by five days.'],
  ].map(([name, h, p]) => '<div class="ocard"><p class="eyebrow">' + name + '</p><h4>' + h + '</h4><p>' + p + '</p></div>').join('') + '</div>');
const why = section('why-this-trip','Why This Trip','A boat coast and a walkable old town','Both islands earn a different kind of day.',
  grid([panel('Ogliastra','Walk to the boat harbor. Spend the best-weather day at the coves, with a second day available if the sea turns.'),
    panel('Ortigia','Keep one apartment for the old town, beach and Noto. Use Etna or Taormina as an optional outing from the same room.'),
    panel('Effort','Two short airport stays take the long drive and car return off the early flight mornings. There are still two rentals and a separate island flight.')]));
const favorites = section('kids-favorites','Kids’ Favorites','Four days to protect','Keep slack around these so they stay fun.',
  grid([[3,'Orosei boat and pebble coves'],[7,'Ortigia granita and seafront'],[9,'Fontane Bianche beach day'],[10,'Choose a volcano or a swim']].map(([i, name]) => panel(name, '<a href="#day' + i + '">' + days[i].eyebrow + '</a>'))));
const stays = [
  ['4 nights · Jun 10–14','Santa Maria Navarrese','Ogliastra · 4 nights',band(950,1560),link('agugliastra') + ' and ' + link('nicoletta') + ' are leads. Confirm a four-person room or two rooms, AC and parking.'],
  ['1 night · Jun 14–15','Cagliari Airport area','Sardinia transfer night',band(150,300),link('cagliariStay') + ' is a lead. Confirm four beds, dinner hours and morning time to the return lot.'],
  ['5 nights · Jun 15–20','Ortigia','Sicily main base',band(1100,1550),link('ortigiaStay') + ' is an apartment lead. Confirm real beds, AC and legal access or parking outside the ZTL.'],
  ['1 night · Jun 20–21','Catania Airport area','Sicily departure night',band(220,310),link('cataniaStay') + ' is a lead. Confirm room configuration and a ride that reaches CTA around 7:00 AM.'],
];
const baseCards = section('stays','Where We Are Staying','Two main bases and two airport nights','Rates are family planning allowances. These properties are leads for a four-person quote.',
  '<div class="bases">' + stays.map(([dates, name, area, range, details], i) => '<div class="base b' + (i + 1) + '"><div class="band"></div><img class="bimg" src="' + rel(bases[i].file) + '" alt="' + esc(bases[i].alt) + '"><div class="bbody"><span class="nights">' + dates + '</span><h4>' + name + '</h4><p class="dates">' + area + '</p><p>' + range + ' total for the stay.</p><p class="book">' + details + '</p></div></div>').join('') + '</div>');
const map = mapTemplate.parts.find(part => part.html?.includes('<section id="map"')).html.match(/<section id="map"[\s\S]*?<\/section>/)[0]
  .replace(/<div class="mapbtns">.*?<\/div>/s, '<div class="mapbtns">' +
    [['ogliastra','Ogliastra and Olbia'],['cagliari','Cagliari'],['ortigia','Ortigia and Noto'],['catania','Catania and Etna']].map(([id,text]) =>
      '<button data-region="' + id + '"><span class="sw" style="background:' + regions[id] + '"></span>' + text + '</button>').join('') +
    '<button data-region="all">Whole trip</button></div>');
const flights = [
  ['June 9 · Delta outbound', 'PIT 11:49 AM → JFK (5h04) → Olbia 9:00 AM June 10', '$2,448 listed for four', flightSources.outbound],
  ['June 15 · Ryanair island flight', 'Cagliari 11:50 AM → Catania 1:05 PM nonstop', '$179 listed for four', flightSources.crossing],
  ['June 21 · Delta home', 'Catania 9:55 AM → JFK (5h10) → PIT 9:26 PM', '$2,629 listed for four', flightSources.home],
];
const flightComparison = [
  ['Reverse the trip order', 'Start in Catania, take Ryanair to Cagliari and finish in Ogliastra. The December 1 searches showed a $3,644 Delta Catania outbound on June 10 and a $2,629 Delta return from Olbia on June 22. The two international directions already cost $6,273 for four. The exact island hop and all-in fare still need pricing.',
    [a('June 10 Catania outbound', flightSources.cataniaOutbound), a('Ryanair Catania–Cagliari', 'https://www.ryanair.com/gb/en/flights/flights-from-catania-to-cagliari'), a('June 22 Olbia return', flightSources.olbiaHome)]],
  ['Change the airports', 'The June 17 Cagliari–Palermo nonstop showed $253 for four. Choose it if you want Palermo or Cefalù as the Sicily base. Keeping Ortigia would add a cross-island drive and retaining the Catania return would mean another one-way rental.',
    [a('June 17 Palermo flight', flightSources.palermo)]],
  ['Try different dates', 'The June 22 Delta return adds a Sicily night and one PTO day at the same $5,256 listed airfare total. The ten-night June 10–21 plan totals $5,556, with 7h20 at Heathrow and an 8:35 PM arrival in Olbia. June 8–22 adds two nights and came to $6,162 with United Basic Economy or $7,122 with United Economy, before Ryanair extras.',
    [a('June 22 Delta return', flightSources.laterHome), a('June 10 British Airways outbound', flightSources.laterOutbound), a('June 8–22 United open jaw', flightSources.unitedOpenJaw)]],
  ['Remove a flight or hotel move', 'Stay in Sardinia and fly home from Olbia to remove the island flight and the second car rental. If both islands matter, keep the two airport nights and cut an outing. June 14 absorbs the drive to Cagliari and June 20 absorbs the car return in Catania.',
    [a('Olbia outbound', flightSources.outbound), a('Olbia return search', flightSources.olbiaHome)]],
];
const air = section('air-travel','Air Travel','One stop each way and a midday island hop','Searches for four travelers on December 1, 2026.',
  '<article class="flight-audit-card" id="travel-tuesday-flights"><strong>' + usd(familyFare) + ' for four at listed fares</strong><p>Three dated Google Flights listings. Buy each Delta direction as a through itinerary. Check an open-jaw Delta quote, seat and baggage terms, and final checkout totals. Ryanair’s fare is before carry-on, checked bags and seat extras.</p></article>' +
  grid(flights.map(([h, detail, price, url]) => panel(h, detail + '. ' + price + '. ' + a('Repeat the search',url)))) +
  '<p class="note">The separate June 15 ticket is an island transfer with six hotel nights before the flight home. If it changes, reprice and rebook the affected leg without sacrificing the Catania airport night.</p>' +
  '<details class="verification-log" id="flight-alternatives"><summary>Compare the other flight plans</summary><div class="flight-audit-card"><ul>' +
  flightComparison.map(([heading, description, links]) => '<li><b>' + heading + '</b><p>' + description + '</p><p>' + links.join(' · ') + '</p></li>').join('') +
  '</ul></div></details>');
const ground = section('getting-around','Getting Around','Two rentals and two simple return mornings','Book automatic cars, booster fit and counter schedules before committing to lodging.',
  grid([panel('Olbia to Santa Maria Navarrese','Allow 2–2½ hours after pickup. Use a car with luggage room for four and a parking space at the first lodging.'),
    panel('Cagliari car return','Drive south on June 14. On June 15, return the first rental before the 11:50 AM flight. ' + link('cagliariCar')),
    panel('Catania to Ortigia','Allow about one hour after pickup. Arrange parking outside Ortigia’s ZTL and leave your bags inside the car only while unloading with someone present.'),
    panel('Airport overnight','Return the Sicily rental at Catania June 20 during desk hours. Confirm a hotel taxi or shuttle for the 9:55 AM flight. ' + link('cataniaCar'))]));
const health = section('health-check','Health Check','Keep the high-output days flexible','The boat and the volcano depend on local conditions.',
  grid([panel('Boat and hike','Move the boat first if the operator changes it. The plan holds an easy shore swim if the long Cala Goloritzé climb is too hot.'),
    panel('Etna access','Check park ordinances and operating status before driving up. Volcanic ash can also affect the Catania flight. ' + link('etna')),
    panel('Swim safety','Use marked, calm beaches or choose the lodging pool. Use water shoes at pebble coves and carry layers for the windy boat or crater outing.')]));
const timing = section('timing','Timing','Eleven hotel nights and eight PTO days','Depart Pittsburgh Wednesday June 9, land Thursday June 10 and return Monday June 21. Friday June 18 is the observed Juneteenth holiday. June 22 and 23 remain free before the required Pittsburgh days June 24–26.');
const bestWindow = section('best-window','Best Time to Go','Keep June 9–21 for two days at home',
  'The June 21 return protects both recovery days. June 22 adds a Sicily night at the same listed airfare, with one more PTO day and one less day at home. The tested ten-night plan also cost more and landed later in Olbia.',
  '<p><a href="#flight-alternatives">See the date and flight comparisons</a></p>');
const budgetRows = items.map(([name, low, high]) => [name, band(low,high)]);
const moneySection = section('budget','Budget','Family cash planning range',band(floor,ceil) + '. Observed airfare is separate from estimates for rooms, rentals and activities.',
  grid([panel('Where the money goes','The three flight listings total ' + usd(familyFare) + '. The air allowance includes room for family baggage, seat choices and repricing.'),
    panel('Protect flexibility','Hold cancellable lodging and reserve the shared boat only with terms you can live with. Use the Cagliari and Catania nights for ease.'),
    panel('Keep costs down','Use kitchens, picnic lunches and the public beaches. Keep the Etna cable car and paid beach furniture optional.')]));
const totals = section('totals','Bottom Line','Itemized family trip estimate','',
  H.table(['Category','Family USD'], [...budgetRows, ['Grand total · cash',band(floor,ceil)]], 'budget-tbl grand').replace('<tr><td>Grand total', '<tr class="total"><td>Grand total'));
const tips = section('tips','Travel Tips','Small details that remove friction','',
  grid([panel('Groceries before the boat','Pack lunch, extra water, dry bags, sun protection and water shoes the night before.'),
    panel('Parking in Ortigia','Get written driving or parking instructions from the property. Leave the car parked for the old-town day.'),
    panel('Finish near the airport','Sort bags the night before. Give the JFK connection time for U.S. entry and baggage recheck.')]));
const social = section('social','Take It at Your Pace','Easy swaps when plans change','',
  grid([panel('Ogliastra','The shoreline and village harbor make a good day without a second long drive. Keep Pedra Longa as a short view.'),
    panel('Sicily','Start Noto early. If it is hot or the kids are worn out, use Fontane Bianche or repeat an easy afternoon in Ortigia.')]));
const balance = section('balance','Trip Balance','More water days than driving days','Water gets roughly 45% of the activity time. Towns and food take about 30%, and nature takes 25%. Transfer days have light or optional outings.',
  grid([panel('Water','Orosei boat, Tancau, Cala Goloritzé if the hike fits, and Fontane Bianche.'), panel('Towns','Ortigia does most of the work. Noto is a half day. Cagliari, Taormina and Catania are optional.'), panel('Nature','Pedra Longa, the Gulf of Orosei cliffs and one optional Etna outing.')]));
const status = section('status','Decisions','What is set and what needs a quote','',
  grid([panel('Selected route','June 9–21. Eleven lodging nights plus the outbound overnight flight. Four Santa Maria Navarrese, one Cagliari, five Ortigia and one Catania.'),
    panel('Open before booking','Final airline totals and protection, two automatic car quotes, four-person rooms and the Catania morning ride.'),
    panel('Open until travel','Cala Goloritzé reservations, sea conditions for the boat, and Etna access.')]));
const mapLink = (label, query) => a(label, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query));
const photoAreas = [
  ['Sardinia', [
    ['c1', 'June 10–13 · optional stop from the base', 'Ogliastra’s shore and the red rocks at Arbatax', 'Rocce Rosse Arbatax', 'Use the shore near the base for sea-level frames. For the red rock formations, go to Rocce Rosse by the Arbatax harbor.', 'Go early for calm water or wait for low light to bring out the reds on the rocks.', 'Shoot across the shallows to show their color, then use a low viewpoint to set red porphyry against blue water.', link('rocceRosse')],
    ['c2', 'June 11', 'Pedra Longa', 'Pedra Longa Baunei', 'Start at the roadside viewpoint and take a short walk along the coast.', 'Early morning for definition on the limestone and fewer people.', 'Use the curve of the coast as a leading line. A longer lens isolates the pinnacle from the hills.', link('pedra')],
    ['c3', 'June 12', 'Cala Luna and Cala Mariolu', 'Cala Luna Baunei', 'Frame the sea from the edge of a Cala Luna cave. At Cala Mariolu, shoot from shore or from the seated boat.', 'Around midday for bright water. The cave mouth supplies shade.', 'Meter for the sunlit water and let the cave go dark. From the boat, use a fast shutter for the cliff passes.', link('boat')],
    ['c4', 'June 13 · optional hike', 'Cala Goloritzé', 'Cala Goloritzé trailhead Su Porteddu Baunei', 'Use a safe spot on the marked trail or compose low from the shore.', 'Start the hike early. Photograph the cove when the sun clears the cliffs.', 'Pair a wide frame of the pinnacle and cove with a close detail of pale pebbles under the water.', link('permits')],
    ['c5', 'June 14 · optional stop', 'Cagliari’s Castello', 'Bastione di Saint Remy Cagliari', 'Use the Bastione terrace for the skyline and the lanes around the cathedral for street scenes.', 'Late light warms the stone. Stay through blue hour if the airport check-in is settled.', 'Photograph the dome from the lanes, then use a longer lens to stack rooftops from the terrace.', '<a href="#day5">June 14 itinerary</a>'],
  ]],
  ['Sicily', [
    ['c6', 'June 15–16', 'Ortigia waterfront and Castello Maniace', 'Fonte Aretusa Siracusa', 'Walk the public waterfront from Fonte Aretusa toward the castle.', 'Try late afternoon or blue hour. Use the waterfront early if dinner takes priority.', 'Frame a small boat against the seawall. Bring a longer lens for the castle across the water.', link('ortigia')],
    ['c7', 'June 16', 'Piazza Duomo and the Ortigia lanes', 'Piazza Duomo Siracusa', 'Walk from the cathedral square to Piazza Archimede and the Fountain of Diana.', 'Go before the square fills. Come back after dinner for lit façades.', 'Step back for clean verticals at the cathedral. Use a shaded side lane to frame people crossing a bright square.', link('ortigia')],
    ['c8', 'June 17', 'Noto Cathedral and Corso Vittorio Emanuele', 'Cattedrale di San Nicolò Noto', 'Use the street below the cathedral steps and the side lanes off the Corso.', 'Shoot early with the family. The stone warms in late light if you choose to stay.', 'Use a doorway or arch in the foreground, then look for people on the steps to give the façade scale.', link('noto')],
    ['c9', 'June 18', 'Fontane Bianche or Vendicari', 'Fontane Bianche beach Siracusa', 'Work from the shore. If you choose Vendicari, photograph the watchtower and old tuna fishery from the public path.', 'Arrive early for quieter sand. Higher sun makes the shallows more colorful.', 'Shoot across the bay from beach level. At Vendicari, use the stone openings to frame the sea.', link('beach') + ' · ' + link('vendicari')],
    ['c10', 'June 19 · optional outing', 'Etna’s lower craters', 'Crateri Silvestri Rifugio Sapienza Nicolosi', 'Use the marked public paths near Rifugio Sapienza when access is open.', 'Go early for a chance at a clear ridge before the day clouds in.', 'Use people on the signed trail for scale. Frame one slope tightly to show the red cinders and black lava.', link('etna')],
    ['c11', 'June 19 · alternative to Etna', 'Taormina and Isola Bella', 'Belvedere di Isola Bella Taormina', 'Use the public Isola Bella overlook or choose the Ancient Theatre in town.', 'Try early morning for the theatre or higher sun for color in the bay.', 'Shoot the island from the overlook, or frame the coast through the theatre’s stone openings.', link('taormina')],
    ['c12', 'June 20 · optional stop', 'Catania’s Piazza del Duomo and skyline', 'Piazza del Duomo Catania', 'Start at the edge of the square and walk around the Elephant Fountain for angles on the cathedral.', 'Use late light on the façades. Stay into blue hour if the rental return and airport hotel are settled.', 'Put the fountain in the foreground for a wide view. Use a longer lens if Etna is visible beyond the rooftops.', link('cataniaDuomo')],
  ]],
];
const offSubject = new Set([
  'google_sardinia_tavolara_shallows.jpg',
  'google_sardinia_tortoli_sailboat.jpg',
  'google_sardinia_cagliari_sella_evening.jpg',
]);
const guideExtras = {
  c3: ['google_sardinia_mariolu_hero_cliff.jpg'],
  c5: ['google_sardinia_cagliari_castello_day.jpg'],
  c6: ['sicily-ortigia-peninsula-aerial.jpg'],
  c8: ['sicily-noto-baroque-overlook.jpg'],
  c10: ['sicily-etna-summit-evening-glow.jpg', 'sicily-etna-village-pink-horizon.jpg'],
  c11: ['sicily-isola-bella-headlands.jpg'],
  c12: ['sicily-catania-rooftops-etna-dusk.jpg'],
};
const heroByFile = new Map(hero.map(photo => [photo.file, photo]));
const references = Object.fromEntries(photoAreas.flatMap(([, stops]) =>
  stops.map(([id]) => [id, [
    ...carousels[id].filter(photo => !offSubject.has(photo.file)),
    ...(guideExtras[id] ?? []).map(file => heroByFile.get(file)),
  ]]),
));
const referenceCount = Object.values(references).reduce((total, photos) => total + photos.length, 0);
const photoTemplate = load(read('src/_data/sicily/photoGuide.json').html);
const photoGuide = {
  html: section('photo-guide', 'Photographer Guide', 'Where to shoot on both islands', 'Map pins, reference photos and light for the places already on the route.',
    photoTemplate.html(photoTemplate('#photo-guide > style')) +
    '<details class="pg-wrap"><summary><span class="pg-sum-ico" aria-hidden="true">📸</span><span class="pg-sum-txt"><h3>Open the photographer guide</h3><p>' + referenceCount + ' reference photos from the Gulf of Orosei to the Ionian coast.</p></span><span class="pg-chev" aria-hidden="true">▾</span></summary><div class="pg-body">' +
    photoAreas.map(([area, stops]) => '<div class="pg-area"><div class="pg-area-head"><h2>' + area + '</h2></div>' +
      stops.map(([id, date, name, pin, position, light, shot, access]) => '<article class="pg-spot"><div class="pg-spot-head"><p class="pg-tag">' + date + '</p><h3>' + name + '</h3>' +
        mapLink('Open map', pin).replace('<a ', '<a class="pg-map" ') + '</div><div class="pg-gallery" data-gallery>' +
        references[id].map(({file, alt, captionTitle, credit}) => '<button class="pg-gitem" type="button" data-full="' + rel(file) + '" data-cap="' + esc(captionTitle + ' · ' + credit) + '" aria-label="Enlarge ' + esc(captionTitle) + '"><img src="' + rel(file) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async"></button>').join('') +
        '</div><div class="pg-grid"><section><h4>Where to stand</h4><p>' + position + '</p></section><section><h4>Best light</h4><p>' + light + '</p></section><section><h4>Shot plan</h4><p>' + shot + '</p></section><section><h4>Access</h4><p>' + access + '</p></section></div></article>').join('') +
      '</div>').join('') +
    '</div></details>' + photoTemplate.html(photoTemplate('#pg-lightbox')) + photoTemplate.html(photoTemplate('#photo-guide > script'))),
};

const foodAreas = [
  ['Santa Maria Navarrese', 'June 10–14', [
    ['Santa Maria restaurant', 'Sardinian cooking', 'Reserve for an easy dinner in the village. Ask whether the set menu is available to non-guests.', 'Ask about a small portion of plain pasta.', 'Hotel Santa Maria Santa Maria Navarrese', 'sardiniaFood'],
    ['Ristorante Lungomare', 'Seafood', 'Choose this for a dinner after the shore day. The kitchen specializes in Sardinian seafood.', 'Ask what simple pasta is available and request sauce on the side.', 'Ristorante Lungomare Santa Maria Navarrese', 'lungomare'],
  ]],
  ['Cagliari transfer night', 'June 14', [
    ['Impasto', 'Fresh pasta and pizza', 'Pick this if you are already going into central Cagliari. Check kitchen hours before the drive.', 'Look for a simple pizza or ask what plain fresh pasta they can offer.', 'Impasto Cagliari', 'cagliariFood'],
    ['Holiday Inn Cagliari', 'Airport-area dinner', 'Use the hotel restaurant if the drive runs late or the family wants to skip city parking.', 'Confirm the kitchen hours and simple options when booking the room.', 'Holiday Inn Cagliari', 'cagliariStay'],
  ]],
  ['Ortigia', 'June 15–20', [
    ['Schiticchio on Via Cavour', 'Pizza and burgers', 'A short first-night dinner plan after getting settled. The Via Cavour branch has its own menu.', 'The menu lists margherita, burgers and potato sticks.', 'Schiticchio Via Cavour Siracusa', 'pizza'],
    ['Caseificio Borderi', 'Market sandwiches', 'Pair the Ortigia market walk with a sandwich lunch. Order before a beach outing if the line is manageable.', 'The menu lists ham and mozzarella. Ask for a simple sandwich without extras.', 'Caseificio Borderi Mercato di Ortigia', 'borderi'],
    ['Sicily Pizzeria', 'Pizza', 'A second pizza dinner near the apartment. The website currently lists Thursday as its closing day, so use June 16 or 19 and recheck.', 'Choose a simple pizza from the menu.', 'Sicily Pizzeria Lounge Bar Ortigia', 'sicilyPizza'],
  ]],
  ['Sicily outings and the airport night', 'June 17–20', [
    ['CasaMatta, Noto', 'Pizza', 'Check opening hours before counting on it for the early Noto day. Return to Ortigia for lunch if the kitchen opens later.', 'Look for a familiar pizza before choosing the more elaborate toppings.', 'CasaMatta Noto', 'notoFood'],
    ['Lido Fontane Bianche restaurant', 'Beach lunch', 'A shaded lunch stop on the swim day. The restaurant says it serves people spending the day on the public beach, too.', 'Ask about the day’s hot dishes. The lido bar lists granita and gelato.', 'Lido Fontane Bianche', 'beachFood'],
    ['Rifugio Sapienza', 'Etna café and pizzeria', 'Use the refuge for an easy meal if the family chooses Etna. Pack a picnic if the schedule is uncertain.', 'The refuge has a pizzeria. Check whether it will be serving when you arrive.', 'Rifugio Sapienza Nicolosi', 'etnaFood'],
    ['Catania International Airport Hotel', 'Airport-area dinner', 'Eat at the hotel if you stay there after returning the car. Confirm the dinner and shuttle hours separately.', 'Ask for something simple and save a familiar snack for the early departure.', 'Catania International Airport Hotel', 'cataniaStay'],
  ]],
];
const foodTemplate = load(read('src/_data/sicily/foodGuide.json').html);
const foodGuide = {
  html: section('food-guide', 'Food Guide', 'Where to eat on the Sardinia and Sicily route', 'Menus and map pins for every base, with familiar options for the kids. Confirm hours and reservations before the trip.',
    foodTemplate.html(foodTemplate('#food-guide > style')) +
    '<details class="fg-wrap"><summary><span class="fg-sum-ico" aria-hidden="true">🍽️</span><span class="fg-sum-txt"><h3>Open the food guide</h3><p>Quick stops and sit-down options from Ogliastra to Catania.</p></span><span class="fg-chev" aria-hidden="true">▾</span></summary><div class="fg-body">' +
    foodAreas.map(([area, date, places]) => '<div class="fg-hub"><div class="fg-hub-head"><h2>' + area + '</h2><span class="fg-hub-days">' + date + '</span></div><div class="fg-list">' +
      places.map(([name, type, why, kids, pin, supplier]) => '<article class="fg-spot"><div class="fg-spot-main"><div class="fg-spot-top"><h3>' + name + '</h3><span class="fg-tag">' + type +
        '</span></div><p class="fg-why">' + why + '</p><p class="fg-meta"><strong>For the kids</strong> ' + kids + '</p><div class="fg-link-buttons">' +
        mapLink('Map', pin).replace('<a ', '<a class="fg-map" ') + ' ' + a('Menu or website', suppliers[supplier][1]).replace('<a ', '<a class="fg-web" ') +
        '</div></div></article>').join('') + '</div></div>').join('') + '</div></details>'),
};

const preDepartureTodos = {
  labelHtml: '<p class="eyebrow">Pre-Departure To-Do</p><h2>Book in the right order</h2>',
  blocks: [
    { when: 'First', title: 'Reprice all three flights', tone: 'hot', items: ['Compare Delta’s open jaw with the two listed directions. Make sure each connection is on one ticket.', 'Quote Ryanair for the same four travelers, including bags and seats.'] },
    { when: 'After flights', title: 'Protect the two airport mornings', tone: 'watch', items: ['Hold refundable rooms and both automatic rentals. Use CAG for the Sardinia return and CTA for the Sicily return.', 'Verify Ortigia parking, the CAG opening time, and a 7:00 AM ETA for Catania Airport.'] },
    { when: 'Three days before the hike', title: 'Check wind and reserve Cala Goloritzé', tone: 'watch', items: ['Keep June 13 as the boat backup. Reserve the hike only if weather and family energy make it a good day.', 'Verify passports, Italian driving documents and EU entry rules from the Entry section.'] },
    { when: 'June 20', title: 'Check the return and settle the car', tone: 'watch', items: ['Confirm Delta and Catania Airport updates before heading to the airport hotel.', 'Return the rental in daylight and confirm the morning ride.'] },
  ],
  callout: 'Leave June 22 and 23 clear as travel recovery days.',
};
const main = {
  recommended: true, slug, lang: 'en', title, countries: ['italy'], packingTags: ['beach','hiking','heat'],
  hasPhotoGuide: true, hasFoodGuide: true, mapPoints, mapColors: regions, scorecard, preDepartureTodos,
  itinerary: { className: 'divider', labelHtml: '<p class="eyebrow">Day by Day</p><h2>Eleven nights on the islands</h2><p>June 9 is the outbound red-eye. June 10 through June 20 are the eleven nights slept in Italy.</p>', daysClass: 'days', days },
  parts: [
    { t: 'raw', html: chrome + preview + nav + overview + why + favorites + baseCards + calendar },
    { t: 'itinerary' },
    { t: 'raw', html: map + air + ground },
    { t: 'entry' },
    { t: 'raw', html: health + timing + bestWindow },
    { t: 'todo' },
    { t: 'raw', html: moneySection + totals + tips },
    { t: 'packing' },
    { t: 'photoGuide' },
    { t: 'foodGuide' },
    { t: 'raw', html: social + balance + status },
    mapTemplate.parts.find(part => part.t === 'lib'),
    { t: 'raw', html: H.mapScripts(mapTemplate.parts.at(-1).html, mapPoints, regions) },
  ],
};

const sid = 'google-flights-2026-12-01-family-search';
const internal = 'internal-itinerary';
const routeLocators = {
  [sid]: flights.map(([head, timing, price, url]) => head + ', ' + timing + ', ' + price + '. ' + url).join(' '),
  'sardinia-sicily-ryanair': 'Public Cagliari–Catania operator page lists June 2027 service. The dated family quote and times are from Google Flights.',
};
const f = (id, category, proxyStatus, confidence, sourceLocators, value, expiresAt = null, verifiedAt = checked) => ({
  id, category, proxyStatus, confidence, sourceRefs: Object.keys(sourceLocators), sourceLocators, value, verifiedAt, expiresAt,
  claimType: proxyStatus === 'derived' ? 'derived' : proxyStatus === 'confirmed' ? 'observed' : 'proxy',
});
const corsicaEvidence = read('src/_data/sardinia-corsica/evidence.json');
const sicilyEvidence = read('src/_data/sicily/evidence.json');
const fireFacts = [corsicaEvidence, sicilyEvidence].map(e => e.facts.find(x => x.id === 'wildfire-exposure'));
const fireProfiles = fireFacts.flatMap(x => x.value.routeProfiles.filter(p => p.id !== 'corsica-june'));
const routeValue = {
  status: 'confirmed', singleTicket: false, maxConnections: 1, exact2027FlightsVerified: true, exactTripQuoteObserved: true,
  singleAirlineCheckoutVerified: false, protectionVerified: false, homeArrivalDate: home, homeArrival: '2027-06-21T21:26:00-04:00',
  listedFamilyFareUsd: familyFare,
  quoteStage: 'Three dated listings with optional airline extras and exact checkout still open.',
  selectedFlightPlan: flights.map(([leg, timing, amount]) => leg + ' · ' + timing + ' · ' + amount),
  bookingGate: 'Verify the Delta per-direction ticket protection, baggage and seats, and the Ryanair fare for four. Keep June 22 and 23 free. Confirm on-airport rentals and the CTA hotel transfer.',
};
const facts = [
  f('budget-band','budget','derived','medium', { [internal]: 'Itemized cash allowances in #totals. Lodging and cars still require supplier quotes.', [sid]: 'Separate four-passenger dated fare listings total $5,256 before extras.' },
    { lowUsd: floor, highUsd: ceil, targetUsd: 12000, preferredMaxUsd: 15000, distribution: 'planning-band', observedFlightQuoteUsd: familyFare,
      paymentBasis: 'cash', lineItems: items.map(([label, lowUsd, highUsd]) => ({ label, lowUsd, highUsd })) }, reprice),
  f('trip-window','dates','derived','high', { 'decision-profile': 'June 9–21; no travel June 24–26. Count the Wednesday midday departure and Monday return, with June 18 observed.' },
    { depart: departure, return: home, hotelNights: nights, ptoDays: pto, overnightFlights: 1, sardiniaNights: 5, sicilyNights: 6 }),
  f('climate-proxy','climate','current-proxy','medium', { 'copernicus-climate': 'June land normals for Sardinia core stops, inherited from Sardinia & Corsica.', 'weather-atlas-sicily-june': 'Historical Syracuse June low and high, inherited from Sicily only.' },
    { score: axes.weather, sardiniaHistoricalF: [63,84], syracuseF: [64,83], forecast: false }, '2027-04-01', '2026-07-16'),
  f('wildfire-exposure','wildfire','current-proxy','medium', Object.fromEntries(
    fireFacts.flatMap(x => Object.entries(x.sourceLocators).filter(([source]) => source !== 'france-forest-fire' && source !== 'effis-2024-fire-report'))),
    { ...fireFacts[1].value, routeProfiles: fireProfiles }, '2027-05-15', '2026-07-22'),
  f('swim-conditions','swim','current-proxy','medium', { 'noaa-oisst': 'Sardinia plan OISST June Ogliastra and Cagliari coastal cells, roughly 72–75°F.', 'seatemperature-sicily-june': 'Syracuse June mean proxy about 73°F and east Sicily around 72–74°F.', 'sardinia-goloritze': 'Cala Goloritzé access and motorboat limits.' },
    { score: axes.swim, temperatureF: [72,75], hasSwim: true, forecast: false }, '2027-05-15', '2026-07-16'),
  f('itinerary-structure','itinerary','derived','high', { [internal]: 'Day-by-day and stays: four Santa Maria Navarrese, one Cagliari area, five Ortigia and one Catania Airport area.' },
    { score: axes.variety, hotelNights: nights, bases: 4, baseMoves: 3, modes: ['water','towns','nature'] }),
  f('operational-load','logistics','derived','medium', { [internal]: 'One stop each way; Cagliari–Catania separate nonstop; two automatic rentals; four lodgings. Drive times are estimates.' },
    { easeScore: axes.ease, maxConnections: 1, singleTicket: false, bases: 4, baseMoves: 3, plannedGroundHours: 12 }, '2027-03-01'),
  f('family-food-coverage','food','current-proxy','medium', { 'conad-tortoli': 'Tortolì grocery fallback before boat and hiking days.',
    'sardinia-sicily-dining': 'Santa Maria restaurant for local first courses. The itinerary links named pizza and grocery fallbacks for both islands.' },
    { score: axes.food, plainFoodRequired: true, options: ['Conad Tortolì','Sitari','Schiticchio','Sicily Pizzeria','Casa Matta'] }, '2027-04-01'),
  f('route-readiness','route','confirmed','medium', routeLocators, routeValue, reprice),
  f('visited-overlap','novelty','derived','high', { 'decision-profile': 'The family history lists Puglia and Amalfi Coast. Core stops in Sardinia and eastern Sicily are new.', 'scorecard-contract': '5 means no meaningful documented core destination overlap.' },
    { score: axes.novelty, overlap: [] }),
  f('cove-access-and-boat','reservation','current-proxy','medium',
    { 'sardinia-sicily-baunei-permits': 'Baunei access page lists €7. The official trail page gives the three-day release; verify 2027 rules.',
      'sardinia-sicily-mare-ogliastra': 'Current full-day excursions list €65–70 per person by route. Child and date-specific fares are open.' },
    { hikeTicketEur: 7, bookingDaysBefore: 3, fullBoatRateEur: [65,70], dated2027Quote: false }, '2027-04-01'),
];
const axisNotes = {
  budget: ['budget-band', 'The itemized upper case exceeds $15,000. Room and car allowances have not reached checkout.'],
  weather: ['climate-proxy', 'Coastal June conditions are generally comfortable, with exposed heat on the hike and wind on the boat.'],
  fireRisk: ['wildfire-exposure', 'Two Mediterranean island regions carry moderate June disruption exposure in the existing route profiles.'],
  swim: ['swim-conditions', 'The itinerary includes frequent natural swimming in protected or public coves, with June water around 72–75°F.'],
  variety: ['itinerary-structure', 'Baunei cliff hikes and boat, Ortigia and Noto, and Etna or Taormina give three strong trip modes.'],
  ease: ['operational-load', 'The island hop, two rentals, three lodging moves and two airport nights remain substantial even with two main bases.'],
  food: ['family-food-coverage', 'Both main bases and Noto have simple family meals or grocery options. Confirm airport hotel dinner hours.'],
  risk: ['route-readiness', 'Wide JFK connections, six Sicily nights after the separate island flight and two recovery days at home mitigate risk. Etna ash and weather can still disrupt air or boat travel.'],
  nights: ['trip-window', 'Eleven hotel nights slept in Italy. The outbound overnight flight is separate.'],
  novelty: ['visited-overlap', 'The family’s listed Italy trips were in other regions. Ogliastra, Ortigia, and Noto are new.'],
  pto: ['trip-window', 'Eight PTO days, including Wednesday departure and Monday arrival home, with June 18 observed.'],
};
const evidence = {
  schemaVersion: 1, slug, reviewedAt: checked, overallConfidence: 'medium',
  axes: Object.fromEntries(manifest.axes.map(({id}) => {
    const [factId, rationale] = axisNotes[id];
    return [id, { score: axes[id], rationale, confidence: facts.find(fact => fact.id === factId).confidence, evidence: [factId] }];
  })),
  facts,
  metrics: { airHours: 23.7, airElapsedHours: 33.95, connectionHours: 10.23, groundHours: 12, timeZones: 6, baseMoves: 3, longestTransferHours: 2.5, highOutputDayStreak: 2, fallbackDays: 3,
    childActivityFit: { age13: 'fits', age8: 'fits' },
    childActivityNotes: { age13: 'Boat, swimming, and a volcano or Taormina choice.', age8: 'Reserve the hike only if the child wants the return climb. Use the public beach if it is too hot.' },
    lodgingComfort: { airConditioning: 'required', kitchen: 'preferred at both main bases', laundry: 'preferred', realBeds: 'required and still to confirm' },
    waterSafety: 'Choose marked swim areas, respect flags and bring water shoes for pebble coves.',
    crowdingPressure: 'Capped Baunei hike and limited parking in Ortigia and at popular beaches.',
    medicalAccess: 'Ogliastra is more remote. Ortigia and Catania have city services; confirm insurance for boat and hiking days.',
  },
};
const canonicalBand = {
  lowUsd: floor, expectedUsd: null, highUsd: ceil, distribution: 'planning-band', chanceUnderPreferredMax: null,
};
const variants = {
  schemaVersion: 1, slug, canonicalId: 'canonical',
  variants: [{
    id: 'canonical', label: '11 nights in Italy · June 9–21', canonical: true, status: 'documented', nights, ptoDays: pto,
    budget: canonicalBand, removedExperiences: [],
    notes: 'Five nights in Sardinia and six in Sicily, plus the outbound red-eye on June 9.',
    confidence: 'high', claimType: 'derived', sourceRefs: [internal],
    sourceLocators: { [internal]: 'Dates in #overview and daily sleep facts. Cash estimate in #totals.' },
  }],
  alternateStatus: 'not-yet-evidence-backed',
  alternateNotes: 'A June 22 Delta return appeared at the same listed fare. One extra night would need fresh lodging quotes and a reconciled total.',
};

fs.mkdirSync(dir, { recursive: true });
write(dir + '/main.json', main);
write(dir + '/photoGuide.json', photoGuide);
write(dir + '/foodGuide.json', foodGuide);
write(dir + '/evidence.json', evidence);
write(dir + '/variants.json', variants);
