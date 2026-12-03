import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as H from '../.agents/skills/travel-itinerary/scripts/itinerary-helpers.mjs';

const slug = 'sardinia-sicily';
const dir = 'src/_data/' + slug;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
const peer = name => read('src/_data/' + name + '/main.json');
const west = peer('sicily-west');
const mapTemplate = peer('sardinia-corsica');
const title = 'Sardinia + Sicily — June 2027';
const nights = 12;
const pto = 9;
const departure = '2027-06-09';
const home = '2027-06-22';
const checked = '2026-12-02';
const reviewBy = '2026-12-16';
const variantId = 'palau-trapani-palermo-jun9-22';
const internal = 'internal-itinerary';

const link = (label, href) => '<a href="' + href.replaceAll('&', '&amp;') + '" target="_blank" rel="noreferrer">' + label + '</a>';
const section = (id, label, heading, intro, body = '') =>
  '<section id="' + id + '" class="divider">' + H.sectionLabel(label, heading, intro) + body + '</section>';
const card = (heading, body) => H.card(heading, '<p>' + body + '</p>');
const grid = (...cards) => '<div class="plan-grid">' + cards.join('') + '</div>';
const usd = value => '$' + value.toLocaleString('en-US');
const band = (lo, hi) => usd(lo) + '–' + usd(hi);
const sources = {
  boat: 'https://www.petagus.it/en/boat-trips-la-maddalena-from-palau/',
  gipsy: 'https://www.lamaddalenaboatexcursions.it/en/itinerari.html',
  smallBoat: 'https://exoduslamaddalena.com/en/excursions/',
  ferry: 'https://delcomar.it/en/la-maddalena-palau/',
  overnight: 'https://www.grimaldi-lines.com/en/route/palermo-cagliari/',
  ryanair: 'https://www.ryanair.com/it/it/flights/voli-da-cagliari-a-palermo',
  volotea: 'https://www.volotea.com/pt/ofertas-de-voos/para-palermo/departure-olbia/maio/',
  aeroitalia: 'https://www.aeroitalia.com/en/transparency/legal-info-v3',
  heathrow: 'https://www.britishairways.com/content/information/airport-information/flight-connections',
  terminal5: 'https://mediacentre.britishairways.com/factsheet/details/86/21/11',
  united: 'https://united.mediaroom.com/2026-08-25-United-Adds-10-International-Cities-for-2027,-Largest-Expansion-in-Airlines-History',
  palauStay: 'https://hotelpalau.it/en/hotel-room/servizi-hotel-la-vecchia-fonte/',
  trapaniStay: 'https://www.lagancia.com/en/staying-in-trapani/',
  palermoStay: 'https://www.palazzosantamarina.com/',
  palauFood: 'https://www.cuppulata.it/',
  palauGuide: 'https://museipalau.com/info-visite.html',
  trapaniFood: 'https://www.pizzeriacalvino1946.it/',
  palermoFood: 'https://www.palazzosantamarina.com/assud-a-santamarina/',
  segesta: 'https://parchiarcheologici.regione.sicilia.it/segesta/en/biglietti/',
  erice: 'https://www.funiviaerice.it/it/page/tariffe/',
  saline: 'https://www.visitsicily.info/en/trapani-and-paceco-salt-pans/',
  west: 'https://www.visitsicily.info/en/itinerario/scopello-san-vito-lo-capo-marsala-and-their-surroundings/',
  monreale: 'https://www.duomochiostromonreale.it/en/visita/orari-e-biglietti/',
  airportBus: 'https://www.aeroportodipalermo.it/en/at-the-airport/reach-the-airport/by-bus/',
};

const flights = [
  ['June 9 · Delta to Olbia', 'PIT 11:49 AM → JFK (5h04) → Olbia 9:00 AM June 10', 2448, 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA5agcIARIDUElUcgcIARIDT0xCQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],
  ['June 15 · Aeroitalia to Palermo', 'Olbia 12:50 PM → Rome Fiumicino (2h10) → Palermo 5:10 PM', 582, 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTE1agcIARIDT0xCcgcIARIDUE1PQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],
  ['June 22 · British Airways to Pittsburgh', 'Palermo 12:15 PM → London Heathrow (1h40) → Pittsburgh 7:25 PM', 2811, 'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTIyagcIARIDUE1PcgcIARIDUElUQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],
];
const familyFare = flights.reduce((total, flight) => total + flight[2], 0);
const comparisons = [
  ['Reverse the trip order', 'June 8 United to Palermo via Newark ($3,484, 1h36 at EWR), June 16 Palermo to Olbia via Rome ($641, 2h15 at FCO) and June 22 Delta home via JFK ($2,620, 4h30 at JFK) totals $6,745. It gives seven nights in Sicily and six in Palau. June 11 British Airways outbound via Heathrow, the same island flight and June 22 Delta home totals $6,209 for ten nights, with only four in Sicily.',
    [['June 8 United outbound','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA4agcIARIDUElUcgcIARIDUE1PQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],['June 16 island flight','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTE2agcIARIDUE1PcgcIARIDT0xCQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],['June 22 Delta home','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTIyagcIARIDT0xCcgcIARIDUElUQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD']]],
  ['Change the airports', 'June 14 Ryanair Cagliari–Palermo ran 2:35–3:35 PM and listed $310 for four. With the same long-haul flights it totals $5,569, but you swap a Palau night for Sicily, drive south for about 3½–4 hours and need a one-way rental. June 17 Ryanair showed 3:45–4:45 PM on the airline’s dated feed. Volotea’s first Olbia–Palermo nonstop found was June 26, after the family must be home.',
    [['June 14 nonstop','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTE0agcIARIDQ0FHcgcIARIDUE1PQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],['Ryanair route',sources.ryanair],['Volotea calendar',sources.volotea]]],
  ['Try different dates', 'June 21 had a cheap overnight Heathrow stop that gets home June 22. June 23 British Airways listed $2,640, arriving 7:25 PM, but its 75-minute Heathrow connection leaves less margin and no full day at home before June 24. June 23 United via Newark listed $5,936 with 2h05 for U.S. entry and bag recheck. June 8 or 10 United can get to Olbia in 11h05, but the 50-minute Newark connection and $3,860 or $4,540 fares make Delta the better family pick. A June 8–22 British Airways open jaw displayed $5,348 from its outbound results, with 7h20 at Heathrow and an 8:35 PM Olbia arrival. The preferred plan’s three separate fares had a comparable total and a morning arrival.',
    [['June 23 return','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTIzagcIARIDUE1PcgcIARIDUElUQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],['June 8 United or BA','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA4agcIARIDUElUcgcIARIDT0xCQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD'],['June 10 outbound','https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTEwagcIARIDUElUcgcIARIDT0xCQAFAAUABQAJIAXABggELCP___________wGYAQM&hl=en&curr=USD']]],
  ['Remove a flight or hotel move', 'Grimaldi’s 2027 passenger schedule shows Cagliari to Palermo Thursday 7:00 PM to Friday 5:30 AM, and Palermo to Cagliari Friday 10:00 AM to 8:30 PM. Both also entail the drive between Palau and Cagliari. The Rome flight avoids the southern drive and preserves two island stays. To remove a hotel move, put all seven Sicily nights in Trapani and allow 60–75 minutes to reach Palermo Airport before check-in.',
    [['June 22 flight home',flights[2][3]],['Grimaldi 2027 timetable',sources.overnight],['Palermo Airport ground transport',sources.airportBus]]],
];

const items = [
  ['Flights · listed fares, seats, bags and repricing allowance', 6150, 7200],
  ['Palau · five nights', 1100, 1750],
  ['Trapani · five nights', 850, 1450],
  ['Palermo · two nights', 380, 720],
  ['Two automatic rentals with protection', 850, 1500],
  ['Fuel, parking and airport rides', 250, 430],
  ['Groceries and casual meals', 1200, 1750],
  ['Shared boat and Sicily activities', 380, 750],
  ['Insurance and contingency', 450, 800],
];
const low = items.reduce((total, [, lo]) => total + lo, 0);
const high = items.reduce((total, [,, hi]) => total + hi, 0);
const budget = { floorUsd: low, ceilUsd: high, targetUsd: 12000, preferredMaxUsd: 15000 };
const manifest = read('tools/scorecard.manifest.json');
const axes = { budget: 1, weather: 4, fireRisk: 3, swim: 4, variety: 5, ease: 2, food: 4, risk: 3, nights: 5, novelty: 5, pto: 2 };
const weightDefaults = Object.fromEntries(manifest.axes.map(axis => [axis.id, axis.weightDefault]));
const scorecard = {
  displayName: 'Sardinia + Sicily',
  blurb: 'La Maddalena by boat, western Sicily by road',
  axes, weightDefaults, budget, pto: { days: pto, nights },
  facets: { continent: 'europe', maxConnections: 1, swimTempF: [70, 73], noPassport: false, singleTicket: false, hasSwim: true },
  totalBaked: manifest.axes.reduce((sum, axis) => sum + axes[axis.id] * axis.weightDefault, 0),
};

const picture = (file, title, alt, credit) => ({ ...H.img('../../assets/img/' + file, title, credit), alt });
const palau = picture('sardinia-sicily/palau-marina-molendys.jpg', 'Palau marina', 'An aerial view of Palau’s marina and shoreline', 'Kamil Molendys · Unsplash License');
const maddalena = peer('dolomites-sardinia').itinerary.days.flatMap(day => day.spots.flatMap(spot =>
  spot.images.filter(image => image.src.includes('maddalena_flickr'))));
const westSpot = (day, index = 0) => west.itinerary.days[day].spots[index];
const itinerarySpot = (day, index = 0) => {
  const stop = westSpot(day,index);
  return { ...stop, images:stop.images.slice(0,2) };
};
const palermoPhotos = [
  picture('sicily-malta/google_palermo_cathedral_01.jpg', 'Palermo Cathedral', 'Palermo Cathedral and its stone towers', 'TravelPlanner Palermo gallery'),
  picture('sicily-malta/google_monreale_golden_mosaics_02.jpg', 'Monreale mosaics', 'Gold mosaics inside the Cathedral of Monreale', 'TravelPlanner Monreale gallery'),
];
const ranges = {
  palau: 'June planning norm: daytime highs roughly in the upper 70s °F. Wind can cool the boat and change the route.',
  sicily: 'June planning norm: daytime highs roughly in the low 80s °F. Start before the hottest part of the day.',
};
const pizzaPalau = link('Cuppulata', sources.palauFood) + ' for wood-fired pizza.';
const pizzaTrapani = link('Pizzeria Calvino', sources.trapaniFood) + ' for a simple pizza in the old town.';
const pizzaPalermo = link('Assud A Santamarina', sources.palermoFood) + ' for pizza in the historic center.';
const spot = ({ id, name, images, lat, lng, cost, area, save, splurge, food, refs, alts }) =>
  H.mkSpot({ name, carouselId: id, images, lat, lng, cost, climate: ranges[area], save, splurge,
    restos: food, alts, blogs: refs.map(([label, href]) => ({ label, href })) });
const palauSpot = spot({ id:'palau', name:'Palau marina and town beach', images:[palau], lat:41.1804, lng:9.3837,
  cost:'Harbor walk and public beach are free.', area:'palau', save:'Shop for boat snacks and picnic supplies in town.',
  splurge:'Choose a harbor-side dinner after the first afternoon.', food:[pizzaPalau, link('Pasta e Vino and other local options',sources.palauGuide)],
  refs:[['Palau visitor information',sources.palauGuide]] });
const boatSpot = spot({ id:'maddalena', name:'La Maddalena by shared boat', images:maddalena, lat:41.240, lng:9.348,
  cost:'Petagus June 2026 benchmark: €55 ages 11+, €35 ages 5–10, plus €5 for each traveler over seven. €220 for this family at those rates, before lunch.',
  area:'palau', save:'Book seats, walk to the pier and bring water and a picnic if your operator allows it.',
  splurge:'Exodus lists €120 ages 12+ and €60 ages 4–11 with lunch, or €1,200 for a private June departure. Check the 2027 terms.',
  food:[pizzaPalau], alts:['If the skipper calls off the tour, ask to move it to the open day. Choose a town day or sheltered shore outing as conditions allow.'],
  refs:[['Gipsy and Vivì · small-group route',sources.gipsy],['Petagus boat itinerary and rates',sources.boat],['Exodus small-group rates',sources.smallBoat]] });
const segesta = spot({ id:'segesta', name:'Segesta’s Greek temple and theater', images:[], lat:37.9414, lng:12.8328,
  cost:'Check park admission, youth eligibility and the optional theater shuttle at the official ticket office.',
  area:'sicily', save:'Choose the temple and skip the hill climb if it is hot.', splurge:'Add the theater and shuttle if the group wants a longer visit.',
  food:[pizzaTrapani], alts:['Stop in Scopello only if the kids still want another outing.'],
  refs:[['Segesta official tickets',sources.segesta],['Scopello and western Sicily',sources.west]] });
const palermo = spot({ id:'palermo', name:'Palermo’s markets and cathedral', images:[palermoPhotos[0]], lat:38.1146, lng:13.3562,
  cost:'Street markets and the old-town walk are free. Paid visits and food are separate.', area:'sicily',
  save:'Choose Ballarò or Capo and keep the rest of the walk short.', splurge:'Spend the late afternoon in an Arab-Norman palace or church if time and energy allow.',
  food:[pizzaPalermo, 'Grab simple arancine or bread and picnic supplies in the market.'],
  refs:[['Palermo visitor information','https://turismo.comune.palermo.it/']] });
const monreale = spot({ id:'monreale', name:'Monreale Cathedral and cloister', images:[palermoPhotos[1]], lat:38.0823, lng:13.2914,
  cost:'Cathedral and cloister ticket combinations are listed separately. Check entry times around services.',
  area:'sicily', save:'See the mosaics first and make the cloister optional.', splurge:'Use a taxi each way if bus timing takes too much of the day.',
  food:[pizzaPalermo], refs:[['Monreale tickets and hours',sources.monreale]] });

const specs = [
  [0,'Pittsburgh to Olbia via JFK','An Italian red-eye after one U.S. connection','Fly PIT 11:49 AM → JFK → Olbia', 'Delta’s 5h04 layover gives room for a meal. Pack for the overnight leg.', [], 'air',11,23],
  [1,'Land in Olbia and settle in Palau','A short drive after the overnight flight','Drive 45–60 minutes after collecting the rental', 'Olbia arrival is 9:00 AM. Drop bags if the room is early, then walk to the marina for a light afternoon.', [palauSpot], 'car',9,14],
  [1,'Boat day around La Maddalena','Spargi coves and turquoise water','Board a shared, crewed boat at Palau marina', 'First choice: a shared 10–12 guest trip on Gipsy or Vivì, subject to a family quote. Their 2026 schedule was roughly 9:30 AM–5:30 PM. Check shade, a toilet and a beach landing. Stops depend on the skipper and sea conditions. Budelli’s Pink Beach is viewed from the boat.', [boatSpot], 'water',10,18],
  [1,'Ferry to La Maddalena or a beach near Palau','An easy day with a late start','Walk on to the Delcomar ferry if the kids want town time', 'The ferry is about 20 minutes. If the shared tour already gave you enough town time, spend the day on the shore near Palau.', [], 'town',10,16],
  [1,'Hold a second day for the boat','A weather buffer that still works as a vacation day','Stay near Palau or try Capo d’Orso', 'If Friday’s sailing moved, take it today or Monday. Otherwise use a short Bear Rock viewpoint visit and an easy afternoon. Check the operator’s Sunday route before accepting a move.', [], 'rest',10,16],
  [1,'One last slow day in Palau','Room for the boat or a shore day','Pick a short outing around the local beaches or Monte Altura', 'Keep the day free if the boat has moved. Pack tonight for the airport, with swim gear and wet items separated from flight bags.', [], 'rest',10,16],
  [2,'Fly Olbia to Palermo via Rome','A midday move straight into western Sicily','Fly OLB 12:50 PM → FCO → PMO 5:10 PM', 'Return the Sardinia rental at Olbia. Book both Aeroitalia legs together through Rome. At Palermo collect the Sicily car, allow about an hour to Trapani and confirm late check-in.', [itinerarySpot(8)], 'air',11,18],
  [2,'Take the cable car to Erice','Stone lanes and sea views','Ride the cable car if it is operating', 'Start with the old town, castle views and a pastry. If the cable car closes for wind, drive up or move Erice to the spare day.', [itinerarySpot(11)], 'town',9,15],
  [2,'See Segesta, then decide on Scopello','A Greek temple morning with time to stop','Drive to Segesta early and see the temple', 'Add the shuttle to the theater or lunch in Scopello if the group has energy. Keep the rest optional.', [segesta], 'town',9,14],
  [2,'Swim at San Vito Lo Capo','The main Sicily sand day','Drive early for parking and easy beach access', 'Keep this as a single unhurried swim day. Pick the public beach or pay for shade if it is useful.', [itinerarySpot(10)], 'water',9,16],
  [2,'Trapani lanes and a salt-pan sunset','A slow morning and a different kind of coast','Walk in Trapani and drive to the salt pans late', 'Use the morning as an Erice or beach swap if weather moved either one. Favignana is optional, preferably in place of the San Vito day.', [itinerarySpot(11,1)], 'nature',11,20],
  [3,'Return the car and spend the afternoon in Palermo','City time on foot','Return the car at Palermo Airport and take the airport coach or a taxi to town', 'Stay in the walkable center. Get a first market snack or see the cathedral before a simple pizza dinner.', [palermo], 'town',11,18],
  [3,'See the mosaics at Monreale','A short outing before the last evening','Take a taxi or the local bus to Monreale', 'Go early for the mosaics, then spend the afternoon in Palermo. Pack for the midday flight home.', [monreale], 'town',9,15],
  [0,'Palermo to Pittsburgh via Heathrow','Home Tuesday evening','Fly PMO 12:15 PM → LHR → Pittsburgh 7:25 PM', 'Use a single British Airways ticket, verify the terminals, and follow the Flight Connections signs at Heathrow. The next day is fully at home.', [], 'air',10,20],
];

const baseNames = ['', 'Palau', 'Trapani', 'Palermo'];
const baseLengths = [0,5,5,2];
const nightCount = [0,0,0,0];
const days = specs.map(([base, heading, feel, action, note, spots], index) => {
  const date = new Date(Date.UTC(2027,5,9+index));
  const eyebrow = date.toLocaleDateString('en-US', { weekday:'short', timeZone:'UTC' }) + ' · Jun ' + (9+index);
  const sleep = base ? baseNames[base] + ' · night ' + (++nightCount[base]) + ' of ' + baseLengths[base] : index ? 'Home in Pittsburgh' : 'On the red-eye';
  const actionLabel = [0,6,13].includes(index) ? 'Fly' : 'Plan';
  return H.day('day'+index, 'c'+base, String(index), eyebrow, heading, feel, '',
    [H.fact('Sleep',sleep), H.fact(actionLabel,action)], note, spots);
});
assert.deepEqual(nightCount, baseLengths);
const calendar = H.calendarGrid({ window:[2027,6,9,6,22], tripDays:specs.map((spec,i) =>
  ({ date:[6,9+i], blocks:[{ act:spec[6] === 'nature' ? 'hike' : spec[6], start:spec[7], end:spec[8], label:spec[4] }] })),
  intro:'Local-time planning blocks. June 9 is the outbound overnight flight. See Air Travel for exact departures.' });

const regions = { sardinia:'#1f6f78', trapani:'#3f7d4e', palermo:'#a24854' };
const mapPoints = [
  H.point('Olbia Airport',40.8996,9.5176,'sardinia','flight'),
  H.point('Palau marina',41.1804,9.3837,'sardinia','town'),
  H.point('La Maddalena old town',41.2135,9.4073,'sardinia','town'),
  H.point('Cala Corsara, Spargi',41.225,9.344,'sardinia','beach'),
  H.point('Capo d’Orso',41.1721,9.4164,'sardinia','view'),
  H.point('Trapani old town',38.016,12.503,'trapani','town'),
  H.point('Erice',38.036,12.586,'trapani','town'),
  H.point('Segesta',37.942,12.833,'trapani','town'),
  H.point('San Vito Lo Capo',38.177,12.737,'trapani','beach'),
  H.point('Trapani salt pans',37.989,12.501,'trapani','view'),
  H.point('Palermo Airport',38.1792,13.091,'palermo','flight'),
  H.point('Palermo historic center',38.115,13.356,'palermo','town'),
  H.point('Monreale Cathedral',38.0823,13.2914,'palermo','town'),
];
const shell = H.sliceChrome(peer('sicily').parts[0].html,title);
const nav = shell.navToMain.replace(/<a href="#(?:points|flight-details)">[^<]*<\/a>\s*/g,'');
const hero = [maddalena[0], palau, westSpot(8).images[0], westSpot(11).images[0], palermoPhotos[0]];
const preview = H.preview({ kicker:'Family trip · June 9–22, 2027', h1Main:'Sardinia + Sicily',
  h1Sub:'La Maddalena · Trapani · Palermo',
  lead:'Five nights in Palau for the La Maddalena archipelago, five in Trapani for Erice and western Sicily, and two in Palermo for markets and Monreale.',
  stats:[['12','Nights in Italy'],['3','Bases'],['9','PTO days'],['Jun 9–22','2027']],
  split:[[35,'Water','water'],[45,'Towns & food','town'],[20,'Nature','nature']],
  images:hero.map(image => [image.src,'June 2027',image.captionTitle,image.alt]) });
const overview = section('overview','The Plan at a Glance','La Maddalena and western Sicily','June 9 is the outbound red-eye. Sleep in Italy June 10–21 and arrive home June 22.',
  '<div class="tldr" data-audit-rank="0"><b>Sardinia + Sicily · '+scorecard.totalBaked+'/55.</b> '+band(low,high)+' family planning range. Three dated fare listings total '+usd(familyFare)+' for four before optional extras.</div>' +
  grid(card('Palau · 5 nights','Make the shared archipelago boat the main water day and keep a weather backup.'),
    card('Trapani · 5 nights','Erice, Segesta and the salt pans give the west coast a different pace. San Vito Lo Capo is the one planned Sicily beach day.'),
    card('Palermo · 2 nights','Drop the car before the city stay. Walk the markets and make a short trip to Monreale.')));
const why = section('why-this-trip','Why This Trip','Two islands with different jobs','',
  grid(card('Why we’d pick it','The archipelago is the best reason to add northern Sardinia. Western Sicily gives you hill towns, temples, markets and a final stretch on foot.'),
    card('Why we’d pass','Three separately purchased directions and two cars. The island flight has a connection and the booking still needs to be checked.')));
const stays = [
  ['June 10–15 · 5 nights','Palau','Marina and Via Fonte Vecchia','$1,100–$1,750',palau,
    link('La Vecchia Fonte',sources.palauStay)+' is a location lead. Compare two rooms or a two-bedroom apartment, and confirm parking and air conditioning where both kids sleep.'],
  ['June 15–20 · 5 nights','Trapani','Old town near the harbor','$850–$1,450',westSpot(8).images[1],
    link('Residence La Gancia',sources.trapaniStay)+' is a kitchen lead. Ask for the exact bed setup, late arrival and legal parking outside the restricted zone.'],
  ['June 20–22 · 2 nights','Palermo','Historic center near Quattro Canti','$380–$720',palermoPhotos[0],
    link('Palazzo Santamarina',sources.palermoStay)+' is a walkable location lead. Compare a family apartment with separate beds and confirm sleeping-area air conditioning.'],
];
const baseCards = section('stays','Where We Are Staying','Three bases for twelve nights','Amounts are planning allowances. These properties are leads until dates, beds and the family total are confirmed.',
  '<div class="bases">'+stays.map(([dates,name,area,price,image,details],i)=>
    '<div class="base b'+(i+1)+'"><div class="band"></div><img class="bimg" src="'+image.src+'" alt="'+image.alt+'"><div class="bbody"><span class="nights">'+dates+'</span><h4>'+name+'</h4><p class="dates">'+area+'</p><p>'+price+' for the stay.</p><p class="book">'+details+'</p></div></div>').join('')+'</div>');
const map = mapTemplate.parts.find(part=>part.html?.includes('<section id="map"')).html.match(/<section id="map"[\s\S]*?<\/section>/)[0]
  .replace(/<div class="mapbtns">.*?<\/div>/s, '<div class="mapbtns">'+Object.entries(regions).map(([id,color])=>
    '<button data-region="'+id+'"><span class="sw" style="background:'+color+'"></span>'+({sardinia:'Palau and La Maddalena',trapani:'Trapani and the west',palermo:'Palermo and Monreale'})[id]+'</button>').join('')+
    '<button data-region="all">Whole trip</button></div>');
const air = section('air-travel','Air Travel','June 9–22 is the best family fit','Each direction has one connection and an itinerary listed for all four travelers.',
  '<article class="flight-audit-card" id="travel-tuesday-flights"><strong>'+usd(familyFare)+' for four at listed fares</strong><p>Checked '+checked+'. The three directions are separate purchases. Fares include listed taxes and mandatory charges. Optional bags, seat fees and ticketing terms still need an airline checkout check.</p></article>'+
  grid(...flights.map(([heading,detail,price,url])=>card(heading,detail+'. '+usd(price)+' for four. '+link('Repeat this four-traveler search',url))))+
  grid(card('Rome connection', 'Use one Aeroitalia booking for both flights and confirm baggage through-check at Olbia. '+link('Aeroitalia connecting-flight terms',sources.aeroitalia)),
    card('Heathrow connection','Use one British Airways booking. Both cities appear on BA’s Terminal 5 list. Confirm terminals and bag handling at checkout. '+link('Terminal 5 airport list',sources.terminal5)+' · '+link('British Airways connection guidance',sources.heathrow)))+
  '<details class="verification-log" id="flight-alternatives"><summary>Compare the other flight plans</summary><div class="flight-audit-card"><ul>'+
  comparisons.map(([heading,description,links])=>'<li><b>'+heading+'</b><p>'+description+'</p><p>'+links.map(([label,url])=>link(label,url)).join(' · ')+'</p></li>').join('')+'</ul></div></details>');
const ground = section('getting-around','Getting Around','Two rentals and a car-free finish','Reserve an automatic with luggage room for four and confirm the child seat or booster needs.',
  grid(card('Olbia ↔ Palau','Allow 45–60 minutes each way after the rental counter. Return to the same airport on June 15.'),
    card('Palermo Airport ↔ Trapani','Allow 60–75 minutes after pickup. Get a legal parking and unloading route from the lodging. Reserve a transfer if arriving after the rental desk closes.'),
    card('Palermo without the car','Return the Sicily car on June 20 at Palermo Airport and take a coach or prebooked ride into the city. Use the coach, airport train or taxi for the return. '+link('Palermo Airport coaches',sources.airportBus))));
const health = section('health-check','Health Check','Let weather choose the boat day','A calm sea matters more than the exact order of the Palau outings.',
  grid(card('Shared tour','Check life jacket sizes, shade, toilet, boarding, wind policy and eligibility for any swim from the boat. The June 11 target leaves three days to move it.'),
    card('June swimming','Sea temperatures use a regional June planning proxy. Use marked swim areas and follow skipper and beach flags. Pack a layer for windy crossings.')));
const timing = section('timing','Timing','Twelve nights and nine PTO days','Depart Wednesday June 9. The estimate assumes Friday June 18 is observed for Juneteenth. Return Tuesday June 22 and keep June 23 free before the June 24–26 Pittsburgh commitment.');
const bestWindow = section('best-window','Best Time to Go','June 22 gives the return more margin','June 23 saves $171 in the listed return fare but leaves 75 minutes at Heathrow and uses the full travel window. June 22 gives 100 minutes there and a full day at home.',
  '<p><a href="#flight-alternatives">Compare the dates, airports and ferry</a></p>');
const budgetRows = items.map(([name,lo,hi])=>[name,band(lo,hi)]);
const money = section('budget','Budget','Family cash planning range',band(low,high)+'. Flights were looked up for the exact dates. All other figures are planning allowances until suppliers quote them.');
const totals = section('totals','Bottom Line','Itemized family trip estimate','',
  H.table(['Category','Family USD'],[...budgetRows,['Grand total · cash',band(low,high)]],'budget-tbl grand').replace('<tr><td>Grand total','<tr class="total"><td>Grand total'));
const tips = section('tips','Travel Tips','Before you pay','',
  grid(card('Verify the connections at checkout','Buy each connecting direction as one ticket. Reprice all three directions together once the bag count, cabin and four seats are selected.'),
    card('Check the boat tour terms','Reserve seats on the shared boat only after checking dates, child rates, landing fee and who pays if the trip moves.'),
    card('Read the rental and parking conditions','Match both car desks to flight hours. For Trapani, get the legal unloading route in writing.')));
const social = section('social','Traveler & Local Tips','Leave one day open on each island','',
  grid(card('Palau','Use the town ferry for a quiet visit. It runs between the ports and does not serve the outer coves. '+link('Delcomar timetable',sources.ferry)),
    card('Trapani','Use Favignana only as a swap for the main Sicily beach day if everyone wants more time on the water. '+link('West coast options',sources.west))));
const balance = section('balance','Trip Balance','Boat coves, hill towns and markets','Water is concentrated in Palau, with one dedicated beach day in Sicily. The rest of Sicily covers historic towns, archaeology, salt pans and food.');
const status = section('status','Decisions','What still needs checking','',
  grid(card('Selected route','Palau five nights, Trapani five and Palermo two. Fly home June 22.'),
    card('Open before booking','Airline ticket protection and four-seat checkout, exact lodging prices and beds, rental prices and exact 2027 boat availability.')));
const preDepartureTodos = { labelHtml:H.sectionLabel('To Do','What to check before paying'), blocks:[
  { when:'Flights',title:'Confirm all four seats and the connections',tone:'hot',items:['Verify both connecting directions and the Rome island transfer on through tickets. Confirm bags, seats and terminal details.'] },
  { when:'After flights',title:'Hold three family stays and two automatic cars',tone:'watch',items:['Confirm sleeping-area air conditioning, real beds, cancellation, desk hours and legal parking.'] },
  { when:'Boat and sightseeing',title:'Reserve the shared boat with a weather fallback',tone:'watch',items:['Target June 11 and leave June 12–14 movable. Verify exact 2027 departure, landing charge and child rates.'] },
], callout:'Arrive in Pittsburgh June 22. Keep June 23 free and stay home June 24–26.' };
const main = {
  recommended:true, slug, lang:'en', title, countries:['italy'], packingTags:['beach','hiking','heat'],
  hasPhotoGuide:true, hasFoodGuide:true, mapPoints, mapColors:regions, scorecard, preDepartureTodos,
  itinerary:{ className:'divider',labelHtml:H.sectionLabel('Day by Day','Twelve nights on the islands','The June 9 red-eye is separate from the twelve lodging nights.'),daysClass:'days',days },
  parts:[
    {t:'raw',html:shell.headBody+preview+nav+overview+why+baseCards+calendar}, {t:'itinerary'},
    {t:'raw',html:map+air+ground}, {t:'entry'}, {t:'raw',html:health+timing+bestWindow}, {t:'todo'},
    {t:'raw',html:money+totals+tips}, {t:'packing'}, {t:'photoGuide'}, {t:'foodGuide'},
    {t:'raw',html:social+balance+status}, mapTemplate.parts.find(part=>part.t==='lib'),
    {t:'raw',html:H.mapScripts(mapTemplate.parts.at(-1).html,mapPoints,regions)},
  ],
};

const photoReferences = [westSpot(8).images[4], westSpot(11).images[3], westSpot(11,1).images[3]];
const photoGuide = { html:section('photo-guide','Photo Guide','Where to take photos','',
  '<div class="pg-gallery">' + photoReferences.map(image =>
    '<figure class="pg-gitem"><img loading="lazy" src="' + image.src + '" alt="' + image.alt + '"><figcaption>' +
    image.captionTitle + '</figcaption></figure>').join('') + '</div>' +
  grid(card('Palau and La Maddalena','Walk the marina late in the day. On the boat, shoot across the coves from your seat and use the late-afternoon light returning to Palau.'),
    card('Trapani and Erice','Look back across the town from Torre di Ligny, use the castle walls for a wide view from Erice, and stay at the salt pans until the light drops.'),
    card('Palermo and Monreale','Go early for quiet cathedral lanes. At Monreale look up at the mosaics from the nave and check photography rules at the door.'))) };
const foodGuide = { html:section('food-guide','Food Guide','Pizza, markets and easy meals','',
  grid(card('Palau',pizzaPalau+' '+link('Pasta e Vino and the museum’s restaurant directory',sources.palauGuide)+' offer other options. Bring lunch and snacks to the marina if your tour allows them.'),
    card('Trapani',pizzaTrapani+' Try busiate with pesto trapanese and ask for plain pasta for the kids. Pick up groceries before the first day trip.'),
    card('Palermo',pizzaPalermo+' Ballarò or Capo works for arancine and a short lunch. Keep the market outing early if you want more time for Monreale.'))) };
const travelerLinks = [
  'https://www.tripadvisor.com/AttractionProductReview-g612430-d15135674-La_Maddalena_Archipelago_Boat_Tour_from_Palau-La_Maddalena_Maddalena_Islands_Provi.html',
  'https://www.tripadvisor.com/Attraction_Review-g194757-d2294078-Reviews-Funierice_Erice_Cableway-Erice_Province_of_Trapani_Sicily.html',
  'https://www.tripadvisor.com/Attraction_Review-g1081442-d10689194-Reviews-Parco_Archeologico-Calatafimi_Segesta_Province_of_Trapani_Sicily.html',
  'https://www.tripadvisor.com/Attraction_Review-g494955-d3452140-Reviews-Riserva_Naturale_Saline_Di_Trapani_E_Paceco-Trapani_Province_of_Trapani_Sicily.html',
  'https://www.tripadvisor.com/Attraction_Review-g666663-d4470498-Reviews-Duomo_di_Monreale_Cattedrale_di_Monreale-Monreale_Province_of_Palermo_Sicily.html',
];
const experienceGuide = {
  intro:'One big boat day in Sardinia, then Sicily’s stone towns, temples and food.',
  photos: [westSpot(10).images[2],picture('sicily-malta/google_monreale_palermo_overlook_02.jpg','View from Monreale','The view from Monreale over the Palermo basin','TravelPlanner Monreale gallery')].map(image=>({src:image.src.replace('../../',''),alt:image.alt,caption:image.captionTitle})),
  experiences:[
    ['Spend a day on the La Maddalena water','Palau marina','Ask Gipsy or Vivì for four seats on their 10–12 guest boat. The skipper picks stops for the sea state. Confirm the boat has shade and a beach landing.','Check child life jackets, the 2027 fare, and wind rebooking.',sources.gipsy,'day2','June 11 target with multiple days to move it'],
    ['Ride the cable car up to Erice','Trapani to Erice','See the castle views and stone lanes, then stop for a pastry.','Use the car or move the visit if wind closes the lift.',sources.erice,'day7','From the Trapani base'],
    ['Find the Greek temple at Segesta','Segesta archaeological park','See the temple first. Add the hilltop theater or stop in Scopello if everyone feels up to it.','Start early for heat and check shuttle tickets.',sources.segesta,'day8','From the Trapani base'],
    ['Go to the salt pans for sunset','Trapani and Paceco reserve','Follow the salt ponds and windmills outside Trapani as the light drops.','Check opening hours for any private visit. A short roadside stop still works.',sources.saline,'day10','After an easy Trapani morning'],
    ['Look up at Monreale’s mosaics','Monreale Cathedral','Take a short trip from Palermo to see the cathedral mosaics and decide on the cloister on arrival.','Check public visit times around services.',sources.monreale,'day12','From the Palermo base'],
  ].map(([title,place,description,family,visit,dayId,fit],index)=>({title,place,description,family,visit,dayId,fit,
    traveler:{label:'Tripadvisor traveler reports',url:travelerLinks[index]}})),
};

const shared = 'src/_data/';
const update = (file, change) => {
  const data = read(shared+file);
  change(data);
  write(shared+file,data);
};
// The compact transport files keep one leg or airport entry per line.
const updateCompact = (file, value) => {
  const path = shared+file;
  const text = fs.readFileSync(path,'utf8');
  const next = Array.isArray(value) ? '[\n'+value.map(leg=>'    '+JSON.stringify(leg)).join(',\n')+'\n  ]' : JSON.stringify(value);
  const entry = new RegExp('^  "'+slug+'": (?:\\[\\n[\\s\\S]*?^  \\]|\\{.*\\})','m');
  assert.match(text,entry);
  fs.writeFileSync(path,text.replace(entry,'  "'+slug+'": '+next));
};
const fareRef = 'sardinia-sicily-family-fares-dec2';
const travelerNotes = [
  [0, 'Take the shared boat that fits the kids', 'Passengers described both beach landings and swims from the boat during the full-day archipelago tour.',
    'Ask about the group cap, shade and how you get from the boat onto the beach. Keep a second day open in case the skipper moves the trip.'],
  [2, 'Do the Segesta temple first', 'Visitors found the temple easy to combine with the theater, but described the theater walk as a steep climb in the heat.',
    'Do the temple first and treat the shuttle and theater as a choice.'],
  [3, 'Go to the Trapani salt pans late', 'Several travelers highlight sunset reflections, and some made the salt museum a separate part of the visit.',
    'Give the sunset its own stop. Add the museum only if its hours work.'],
];
const sourceRecords = {
  ...Object.fromEntries(travelerNotes.map(([index,title])=>['sardinia-sicily-traveler-'+index,
    [title,'anecdotal','Tripadvisor traveler reports',travelerLinks[index],'Firsthand visitor reports used for planning decisions. Prices and conditions may differ.']])),
  [fareRef]: ['June 2027 exact-date family fares','observed-quote','Google Flights',flights[0][3],'Economy listings for three adults and one child, checked December 2. The itinerary links each date and direction. Optional fees and checkout are open.'],
  'sardinia-sicily-olbia-transfer': ['Aeroitalia connecting flight terms','official','Aeroitalia',sources.aeroitalia,'General conditions section 6.4. Use a single booking for both Rome segments and verify through-check arrangements.'],
  'sardinia-sicily-heathrow': ['British Airways Terminal 5 airports','official','British Airways',sources.terminal5,'Palermo and Pittsburgh appear on the Terminal 5 airport list. Check the terminals on the specific ticket.'],
  'sardinia-sicily-palau-boat': ['Palau shared archipelago boat and published rates','official','Petagus',sources.boat,'Shows route, vessel features, June 2026 tickets and landing fees, and wind and cancellation terms. June 2027 inventory was not checked.'],
  'sardinia-sicily-palau-food': ['Cuppulata in Palau','official','Cuppulata',sources.palauFood,'Official restaurant site shows pizza and location.'],
  'sardinia-sicily-trapani-food': ['Pizzeria Calvino in Trapani','official','Pizzeria Calvino',sources.trapaniFood,'Official restaurant site lists pizza and its menu.'],
  'sardinia-sicily-palermo-food': ['Assud A Santamarina in Palermo','official','Palazzo Santamarina',sources.palermoFood,'Official restaurant site lists pizza and the historic-center location.'],
  'sardinia-sicily-palau-water': ['Palau offshore June temperature grid cell','secondary','Sea Temperature Today','https://seatemperaturetoday.com/palau/','Reports NOAA 1991–2020 mean for offshore cell 41.5°N, 9.5°E. A historical proxy for cove conditions.'],
};
update('shared/evidenceSources.json',data=>Object.assign(data,Object.fromEntries(Object.entries(sourceRecords)
  .map(([id,[label,tier,publisher,url,scope]])=>[id,{label,tier,publisher,url,scope}]))));
const fact = (id,category,proxyStatus,confidence,sourceLocators,value,expiresAt=null) => ({
  id,category,proxyStatus,confidence,sourceRefs:Object.keys(sourceLocators),sourceLocators,value,verifiedAt:checked,expiresAt,
  claimType:proxyStatus==='derived'?'derived':proxyStatus==='confirmed'?'observed':'proxy',
});
const originalEvidence = read(dir+'/evidence.json');
const route = {
  status:'current-proxy',singleTicket:false,maxConnections:1,exact2027FlightsVerified:true,exactTripQuoteObserved:true,
  singleAirlineCheckoutVerified:false,protectionVerified:false,homeArrivalDate:home,homeArrival:home+'T19:25:00-04:00',
  listedFamilyFareUsd:familyFare,quoteStage:'Exact-date fare listings for four. Airline checkout, fare terms and optional extras still open.',
  selectedFlightPlan:flights.map(([leg,timing,price])=>leg+' · '+timing+' · '+usd(price)+' for four'),
  bookingGate:'Confirm an airline-issued through ticket for each connecting direction, baggage and four seats.',
};
const structure = {score:5,hotelNights:nights,bases:3,baseMoves:2,modes:['water','towns','nature']};
const facts = [
  fact('budget-band','budget','derived','medium',{[internal]:'Itemized cash allowances in #totals. All lodging and car totals still need quotes.',[fareRef]:'Three separate four-passenger listings total $5,841 before optional bag and seat charges.'},
    { lowUsd:low,highUsd:high,targetUsd:12000,preferredMaxUsd:15000,distribution:'planning-band',observedFlightQuoteUsd:familyFare,paymentBasis:'cash',
      lineItems:items.map(([label,lowUsd,highUsd])=>({label,lowUsd,highUsd})) },reviewBy),
  fact('trip-window','dates','derived','high',{'decision-profile':'June 9–22, home June 23 and all of June 24–26. PTO assumes observed Juneteenth on June 18.'},
    {depart:departure,return:home,hotelNights:nights,ptoDays:pto,overnightFlights:1,sardiniaNights:5,sicilyNights:7}),
  fact('climate-proxy','climate','current-proxy','medium',{'copernicus-climate':'Regional June Sardinia historical air temperature baseline, used as a planning proxy.',
    'west-sicily-heat':'Trapani row June mean maximum 26.6°C, used as a west Sicily climate proxy.'},
    {score:4,forecast:false,trapaniJuneMeanHighC:26.6},'2027-05-01'),
  originalEvidence.facts.find(item=>item.id==='wildfire-exposure'),
  fact('swim-conditions','swim','current-proxy','medium',{'sardinia-sicily-palau-water':'June offshore NOAA climatology cell averages 21.4°C; actual cove temperature and wind vary.',
    'west-sicily-water':'Historical Trapani June mean is 22°C and San Vito Lo Capo mean is 22.4°C.'},
    {score:4,temperatureF:scorecard.facets.swimTempF,hasSwim:true,forecast:false},'2027-05-01'),
  fact('itinerary-structure','itinerary','derived','high',{[internal]:'Twelve lodging nights, with five in Palau, five in Trapani and two in Palermo.'},structure),
  fact('operational-load','logistics','derived','medium',{[internal]:'One connection per direction, two rentals returned at pickup airports, three lodgings and two moves.'},
    {easeScore:2,maxConnections:1,singleTicket:false,bases:3,baseMoves:2,plannedGroundHours:9},reviewBy),
  fact('family-food-coverage','food','current-proxy','medium',{'sardinia-sicily-palau-food':'Cuppulata publishes traditional wood-fired pizza in Palau.',
    'sardinia-sicily-trapani-food':'Calvino menus list traditional pizzas in central Trapani.',
    'sardinia-sicily-palermo-food':'Assud lists pizza at Palazzo Santamarina near Quattro Canti.'},
    {score:4,simpleMeals:true},'2027-05-01'),
  fact('route-readiness','route','current-proxy','medium',{[fareRef]:flights.map(([leg,timing,price,url])=>leg+' '+timing+' '+usd(price)+' for four. '+url).join(' '),
    'sardinia-sicily-olbia-transfer':'Section 6.4 describes onward boarding and baggage on carrier-sold connecting flights.',
    'sardinia-sicily-heathrow':'Terminal 5 list includes PMO and PIT. Verify actual departure gates and terminal at checkout.'},route,reviewBy),
  fact('visited-overlap','novelty','derived','high',{[internal]:'This trip visits Palau, La Maddalena, Trapani and Palermo in the selected June window.'},
    {score:5,newRegions:['Gallura','western Sicily']}),
  fact('shared-boat','reservation','current-proxy','medium',{'sardinia-sicily-palau-boat':'Published June 2026 rates of €55 ages 11+, €35 ages 5–10 and €5 landing fee over age seven; 2027 pending.'},
    {regularFamilyProxyEur:220,target:'2027-06-11',verifiedTripInventory:false},'2027-04-01'),
  ...travelerNotes.map(([index,title,travelerNote,planningTakeaway])=>({
    ...fact('traveler-report-'+index,'itinerary','current-proxy','low',{
      ['sardinia-sicily-traveler-'+index]:travelerNote,
    },{title,travelerNote,planningTakeaway}),
    claimType:'firsthand',firsthand:true,
  })),
];
const reasons = {
  budget:['budget-band','The credible family range extends above the $15,000 preferred maximum.'],
  weather:['climate-proxy','June brings warm days, with heat in Sicily and wind exposure near Palau.'],
  fireRisk:['wildfire-exposure','Island-wide June history remains a moderate planning risk in Sardinia and Sicily.'],
  swim:['swim-conditions','Shared coves and a sandy Sicily beach offer useful variety. Historical water is around 70–73°F.'],
  variety:['itinerary-structure','Two different island stays cover boat coves, Greek ruins, hill towns, salt flats and markets.'],
  ease:['operational-load','The route still includes three purchases, two rental cars and a Rome connection. Dropping the Palermo car simplifies the end.'],
  food:['family-food-coverage','Each base has simple pizza and grocery options, with room to try local dishes.'],
  risk:['route-readiness','Dated fares are visible. Ticket protection remains open, and the June 22 return gives a full recovery day.'],
  nights:['trip-window','Twelve hotel nights in Italy after the outbound overnight flight.'],
  novelty:['visited-overlap','The family profile lists prior Italy trips outside these two selected areas.'],
  pto:['trip-window','Nine PTO days if Friday June 18 is observed.'],
};
const evidence = {
  schemaVersion:1,slug,reviewedAt:checked,overallConfidence:'medium',
  axes:Object.fromEntries(manifest.axes.map(({id})=> {
    const [factId,rationale] = reasons[id];
    return [id,{score:axes[id],rationale,confidence:facts.find(item=>item.id===factId).confidence,evidence:[factId]}];
  })),
  facts,metrics:{airHours:23.78,airElapsedHours:32.68,connectionHours:8.9,groundHours:9,timeZones:6,baseMoves:2,longestTransferHours:1.25,
    highOutputDayStreak:1,fallbackDays:3,childActivityFit:{age13:'fits',age8:'fits'},
    childActivityNotes:{age13:'Boat coves, Erice cable car and the temple give the trip variety.',age8:'Pick a beach landing on the shared boat, and keep the longest temple walk optional.'},
    lodgingComfort:{airConditioning:'required in sleeping rooms',kitchen:'preferred',laundry:'preferred',realBeds:'required and open'},
    waterSafety:'Choose a crewed boat with child life jackets and a beach landing. Follow the skipper and beach flags.',
    crowdingPressure:'San Vito parking and Palermo markets get busier later in the day.',
    medicalAccess:'Trapani and Palermo have city services. Check insurance coverage for the boat day.'},
};
const variants = read(dir+'/variants.json');
variants.canonicalId = variantId;
variants.historicalVariantIds = ['canonical'];
variants.variants = [...variants.variants.filter(variant=>variant.id!==variantId),{
  id:variantId,label:'Palau, Trapani and Palermo · June 9–22',canonical:true,status:'documented',nights,ptoDays:pto,
  budget:{lowUsd:low,expectedUsd:null,highUsd:high,distribution:'planning-band',chanceUnderPreferredMax:null},
  removedExperiences:[],notes:'Five nights in Palau, five in Trapani and two in Palermo. The older Orosei and Ortigia plan stays in the planning record.',
  confidence:'medium',claimType:'derived',sourceRefs:[internal,fareRef],
  sourceLocators:{[internal]:'Base dates in #stays; family planning range in #totals.',[fareRef]:'The June 9, June 15 and June 22 listings in #air-travel total $5,841 for four.'},
}];
variants.alternateStatus='not-yet-evidence-backed';
variants.alternateNotes='See Air Travel for nearby flight choices. Lodging still needs exact supplier quotes.';

update('decisionProfile.json',data=> {
  data.tripWindows[slug]=[departure,home];
  data.routeReadiness[slug]=route.status;
});
update('flightAudits.json',data=> {
  data.trips[slug]={status:route.status,headline:'La Maddalena through Olbia and western Sicily through Palermo',
    detail:'December 2 four-person listings total $5,841 before extras. Delta June 9 via JFK, Aeroitalia June 15 via Rome, and British Airways June 22 via Heathrow. Home June 22 at 7:25 PM. Verify through tickets, bags, seats and terminals.',
    reviewedAt:checked};
});
update('tripLogistics.json',data=> {
  data[slug]={stays:stays.map(([,base,area,,image,why])=>({base,area,why:why.replace(/<[^>]+>/g,'')})),
    transport:Object.fromEntries(specs.map((spec,index)=>['day'+index,spec[3]+'. '+([0,6,11,13].includes(index)?spec[4]:'')]).map(([key,text])=>[key,text.trim()]))};
});
updateCompact('transportLegs.json',[
    ['air','PIT → JFK → Olbia',911,'Includes 5h04 at JFK.'],
    ['road','Olbia Airport ↔ Palau',55,'Allow 45–60 minutes each way; airport counter time is extra.'],
    ['sea','Palau ↔ La Maddalena town',40,'Optional short walk-on ferry; about 20 minutes each way.'],
    ['air','Olbia → Rome Fiumicino → Palermo',260,'Includes 2h10 at Fiumicino. Verify both segments are sold together.'],
    ['road','Palermo Airport → Trapani',65,'Allow 60–75 minutes after rental pickup.'],
    ['road','Trapani → Palermo Airport → Palermo',120,'Return the car then take an airport coach or taxi to the city.'],
    ['road','Palermo → Palermo Airport',50,'Allow time for the coach, train or taxi and international check-in.'],
    ['air','Palermo → Heathrow → PIT',790,'Includes 1h40 at Heathrow. Confirm Terminal 5 on both legs.'],
]);
updateCompact('schengenAirports.json',{arrival:'Olbia (OLB)',departure:'Palermo (PMO)',note:'Olbia–Rome–Palermo stays within Italy. The trip exits Schengen at Palermo before the Heathrow connection.'});
update('tripEase.json',data=> {
  data[slug]=[
    {status:'included',title:'Keep the Sardinia rental at Olbia',change:'Fly Olbia to Palermo via Rome on June 15 and return the rental at the same airport.',
      tradeoff:'The $582 flight for four is $272 above the June 14 Cagliari nonstop listing. It avoids the long drive south, the one-way rental fee and losing a night in Palau.',
      links:[{label:'June 15 Olbia to Palermo',href:flights[1][3]}]},
    {status:'backup',title:'Give the shared boat a second sailing day',change:'Aim for June 11 and hold June 12–14 for a move. Use the walk-on town ferry or stay by the shore if the weather suits.',
      tradeoff:'The boat route can still change with the wind. Keep the budget and reservations flexible.',links:[{label:'Palau shared boat',href:sources.boat}]},
    {status:'included',title:'Fly home June 22 and keep a day free',change:'The 12:15 PM British Airways return gives 1h40 at Heathrow and reaches Pittsburgh at 7:25 PM.',
      tradeoff:'June 23 saves $171 at listed fares but gives only 75 minutes at Heathrow and uses the last possible travel day.',
      links:[{label:'June 22 flight home',href:flights[2][3]}]},
  ];
});
update('kidsFavorites.json',data=> {
  data[slug]=[
    ['day2','Swim in a cove on the boat day','Pick a boat with a beach landing so the kids can get off and swim from the sand.'],
    ['day7','Ride the cable car to Erice','Look back at the whole coast and find a pastry shop up top.'],
    ['day9','Spend a day on the sand','San Vito Lo Capo is the planned Sicily beach day.'],
    ['day8','See a Greek temple on a hill','Walk out to the temple and choose whether to take the theater shuttle.'],
    ['day10','Watch the salt pans change color','Visit late in the day when the water reflects the sky and windmills.'],
    ['day3','Walk onto the La Maddalena ferry','Ride across the harbor and stop for a gelato in town if you want extra time there.'],
    ['day11','Pick a snack at a Palermo market','Choose an arancina or something familiar, then walk to the cathedral.'],
    ['day12','Look for animals in the Monreale mosaics','Choose a few scenes and see who can spot the details first.'],
  ];
});
update('familyCases.json',data=> {
  data[slug]={
    headline:'Swim around La Maddalena and explore western Sicily',
    caseFor:'We’d get the big boat day in Palau, then spend Sicily time on Erice, a Greek temple, the salt pans and Palermo’s markets. There’s one main beach day in Sicily and room to move the boat if the wind picks up.',
    againstHeadline:'The island hop still takes most of a day',
    caseAgainst:'The Rome connection avoids the drive across Sardinia, but we still have two car rentals and three separate flight purchases. If we want fewer transfers, either island can fill the trip on its own.',
  };
});
update('stayExtensions.json',data=>{delete data[slug];});
update('firsthandReview.json',data=> {
  data.trips[slug]={
    finding:'Boat passengers emphasized shade and swim access. Segesta visitors recommended the shuttle to avoid the theater climb, and Trapani visitors singled out the salt pans at sunset.',
    rankingEffect:'The previous plan was #20 at 36/55. This revision scores 37/55 on the extra night. The flight and lodging checkout still need confirmation.',
  };
});
for (const [name,value] of Object.entries({main,evidence,variants,photoGuide,foodGuide,experienceGuide})) write(dir+'/'+name+'.json',value);
write('assets/img/'+slug+'/_photo-plan.json',{
  bases:stays.map(([, , , , image])=>image),
  hero,
  carousels:Object.fromEntries(days.flatMap(day=>day.spots.filter(spot=>spot.images.length).map(spot=>[spot.carouselId,spot.images]))),
});
