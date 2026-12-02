import fs from 'node:fs';
import * as H from '../.codex/skills/travel-itinerary/scripts/itinerary-helpers.mjs';
import { deriveEvidenceConfidence } from './lib/evidence-confidence.mjs';
import { westGuides } from './lib/sicily-west-guides.mjs';

const slug = 'sicily-west';
const dir = `src/_data/${slug}`;
const title = 'Sicily only · West Coast Beaches & Etna — June 2027';
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));
const write = (path, value) => fs.writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const template = read('src/_data/sicily/main.json');
const baseline = read('src/_data/sicily/evidence.json');
const scoreManifest = read('tools/scorecard.manifest.json');
const evidenceSourcesPath = 'src/_data/shared/evidenceSources.json';
const asOf = '2026-12-01';
const urls = {
  cefalu: 'https://www.italia.it/en/sicily/palermo/lido-di-cefalu',
  castellammare: 'https://www.visitsicily.info/en/castellamare-del-golfo/',
  guidaloca: 'https://www.castellammaredelgolfo.sicilia.it/mare-e-spiagge/baia-di-guidaloca/',
  zingaro: 'https://lnx.riservazingaro.it/informazioni/',
  zingaroMap: 'https://www.riservazingaro.it/mari/wp-content/uploads/ZINGARO_07_05_26-1.pdf',
  zingaroReopen: 'https://www.regione.sicilia.it/la-regione-informa/riserva-zingaro-sabato-14-marzo-riapre-dopo-l-incendio-estate-scorsa',
  favignana: 'https://www.visitsicily.info/en/egadi-favignana-levanzo-marettimo/',
  ferryPrices: 'https://torrelines.it/en/prices/',
  ferryTimes: 'https://torrelines.it/en/trapani-favignana-timetables/',
  hydrofoil: 'https://www.libertylines.it/en/fare-timetable/',
  erice: 'https://www.visitsicily.info/en/erice/',
  cableErice: 'https://www.funiviaerice.it/it/page/tariffe',
  taormina: 'https://www.visitsicily.info/en/localita/taormina/',
  cableTaormina: 'https://www.asmtaormina.com/funivia-mazzaro-taormina/',
  isolaBella: 'https://www.fourseasons.com/taormina/services-and-amenities/taormina-beaches/',
  cableEtna: 'https://www.funiviaetna.com/2500m/',
  etnaAccess: 'https://rischi.protezionecivile.gov.it/en/volcanic/volcanoes-italy/etna/',
  holiday: 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/',
  rentals: 'https://www.aeroportodipalermo.it/en/at-the-airport/reach-the-airport/car-rentals/',
  salt: 'https://www.visitsicily.info/en/trapani-and-paceco-salt-pans/',
  sanVito: 'https://www.visitsicily.info/en/itinerario/scopello-san-vito-lo-capo-marsala-and-their-surroundings/',
  sanGiuliano: 'https://www.turismotrapani.net/da-vedere-a-trapani/guida-alle-spiagge-trapani/',
  trapani: 'https://www.visitsicily.info/en/localita/trapani/',
  driveNaxos: 'https://www.rome2rio.com/s/Palermo-Airport-PMO/Giardini-Naxos',
  driveCastellammare: 'https://www.rome2rio.com/it/s/Cefal%C3%B9/Castellammare-del-Golfo',
  driveTrapani: 'https://www.rome2rio.com/es/s/Castellammare-del-Golfo/Trapani',
  driveAirport: 'https://www.rome2rio.com/s/Trapani/Palermo-Airport-PMO',
  naxosPizza: 'https://ristorantelaspelonca.com/en/home-en/menu-en/menu-pizza-en/',
  naxosPizza2: 'https://www.ottospikki.it/menu/',
  cefaluPizza: 'https://alporticciolo.it/EN/menu.aspx',
  cefaluPizza2: 'https://fermentocefalu.it/',
  gulfPizza: 'https://www.pizzeriapanineriaalcapriccio.it/menu',
  gulfPizza2: 'https://www.gastronomiascaraglino.it/en-gb/pizzeria-gallery',
  trapaniPizza: 'https://www.pizzeriacalvino1946.it/',
  islandPizza: 'https://www.ristorantenautilus.com/pizzeria',
  loftCefalu: 'https://astrohotel.it/IT/rooms.aspx',
  loftGulf: 'https://www.castellammarescopello.it/en/dove-dormire/',
  loftTrapani: 'https://www.badianuova.it/en/apartments-rooms-hotel-residence/',
  climate: 'https://www.reterurale.it/flex/cm/pages/ServeAttachment.php/L/IT/D/1%252Fc%252Fa%252FD.5634cafba1b73da71cb7/P/BLOB%3AID%3D16319/E/pdf',
  sea: 'https://seatemperature.info/june/trapani-water-temperature.html',
};
const link = (name, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`;
const money = (amount) => '$' + amount.toLocaleString('en-US');
const band = ([lo, hi]) => `${money(lo)}–${money(hi)}`;
const {carousels} = read(`assets/img/${slug}/_photo-plan.json`);
const photos = Object.fromEntries(Object.entries(carousels).map(([id, images]) => [
  id, images.map(({file, captionTitle, credit, alt}) => ({
    ...H.img(`../../assets/img/${slug}/${file}`, captionTitle, credit), alt,
  })),
]));
const seaNote = 'Historical June sea averages are around 72°F (22°C) off Trapani and San Vito. The particular cove can feel cooler with wind; check the flag and sea state.';
const meals = {
  naxos: [link('La Spelonca', urls.naxosPizza) + ' lists €9 Margherita.', link('Ottospikki', urls.naxosPizza2) + ' lists plain pizza and a fries-topped option.'],
  cefalu: [link('Al Porticciolo', urls.cefaluPizza) + ' has pizza and fries.', link('Fermento', urls.cefaluPizza2) + ' is an old-town pizza alternative.'],
  gulf: [link('Al Capriccio', urls.gulfPizza) + ' lists Margherita and sandwiches.', link('Scaraglino', urls.gulfPizza2) + ' sells takeaway pizza by the slice and by the pie.'],
  trapani: [link('Calvino', urls.trapaniPizza) + ' lists a Margherita in the old town.', 'Stock apartment breakfast and take a grocery picnic for beach days.'],
  island: [link('Nautilus', urls.islandPizza) + ' lists Margherita. Check lunchtime opening before leaving for the island.', 'Pack a sandwich lunch from Trapani for a flexible beach stop.'],
};
const spot = (id, name, tags, lat, lng, cost, food, save, splurge, links, alts = [], climate = seaNote) =>
  H.mkSpot({name, tags, carouselId:id, lat, lng, images:photos[id], cost, climateLabel:'June conditions', climate, save, splurge,
    restos:food, alts, blogs:links.map(([label, href]) => ({label, href}))});
const spots = {
  naxos: spot('west-naxos', 'Giardini Naxos promenade and beach', ['giardininaxos'], 37.8297, 15.2702,
    'The promenade is free. Beach clubs charge for loungers and umbrellas.', meals.naxos,
    'Walk the seafront and take a short dip from public sand if the conditions are good.', 'Ask a lido about shade for a short stay.',
    [['Giardini Naxos beach', urls.isolaBella]], ['If the family is tired after the flight, save the swim for tomorrow.'], 'Check sea conditions and flags on arrival.'),
  etna: spot('west-etna', 'Etna South · Rifugio Sapienza', ['etna'], 37.6992, 15.0001, 'Open lower paths have no attraction ticket. The cable car to 2,500 m currently lists €54 standard round trip; recheck child fare, parking and access.',
    meals.naxos, 'Start with the lower Silvestri craters if local authorities allow access.', 'Choose the 2,500 m cable car if it is running and visibility is good.',
    [['Civil Protection guidance', urls.etnaAccess], ['Cable car and tariff', urls.cableEtna]], ['Swap the two days if June 11 has better conditions for Etna.'],
    'Temperatures and wind exposure change with elevation. Check the mountain forecast and bring a warm layer.'),
  taormina: spot('west-taormina', 'Taormina old town and Isola Bella', ['taormina', 'isolabellataormina'], 37.8508, 15.3006,
    'The old-town walk and public beach are free. ASM currently lists €15 round trip for the Mazzarò cable car. Check service and rates before leaving.', meals.naxos,
    'Walk Corso Umberto to Piazza IX Aprile and picnic by the sea.', 'Use the cable car to connect town and coast if it is running.',
    [['Town walks', urls.taormina], ['Cable car and tariff', urls.cableTaormina], ['Isola Bella beach', urls.isolaBella]],
    ['If the pebbly cove is rough, use the sandy stretches of Giardini Naxos or the lodging pool.'], 'Check wind and beach flags. Bring water shoes for the pebbly entry.'),
  cefalu: spot('west-cefalu', 'Cefalù old harbor and sandy lido', ['cefalu'], 38.0376, 14.0182, 'The public sand and the old-town walk are free.', meals.cefalu,
    'Bring a towel and swim from the public sand.', 'Price an umbrella and loungers at a lido if everyone wants shade for the day.',
    [['Official beach guide', urls.cefalu]], ['Use a pool or do a lane-and-gelato afternoon if the bay is rough.']),
  cefaluArrival: spot('west-cefalu-arrival', 'First afternoon on Cefalù’s sandy waterfront', ['cefalu'], 38.0349, 14.0141,
    'The public beach is free. Lidos charge for chairs and shade.', meals.cefalu,
    'Drop the bags and walk down to the beach with towels.', 'Rent shade if the family wants to stay out through the afternoon.',
    [['Official beach guide', urls.cefalu]], ['If the water is rough, walk the Lungomare and have dinner in town.'],
    'Check the beach flag after the drive. Wind and surf can change through the afternoon.'),
  gulf: spot('west-gulf', 'Castellammare del Golfo harbor', ['castellammaredelgolfo'], 38.0301, 12.8846, 'Free harbor walk and public stretches at Playa. Paid parking and lido service vary.', meals.gulf,
    'Take pizza to the harbor or walk to Cala Petrolo for a look at the water.', 'Choose a harbor-view dinner and allow time for the sun to drop behind the hillside.',
    [['Town and beaches', urls.castellammare]]),
  zingaro: spot('west-zingaro', 'Zingaro coves and Scopello', ['riservadellozingaro', 'scopello'], 38.0830, 12.8156,
    'The reserve posts €5 standard and €3 eligible students, card only. Children under 8 are free; ask about any student discount at ages 8 and 13.', meals.gulf,
    'Walk from the south gate to Cala Capreria and back if open, then have lunch in Scopello village.', 'For a shorter day, price parking and an umbrella at Guidaloca.',
    [['Reserve tariffs and rules', urls.zingaro], ['Reserve trail map', urls.zingaroMap], ['Guidaloca entry', urls.guidaloca]],
    ['Guidaloca’s western side has white pebbles. Use it if the trail closes or the kids want less walking.', 'Playa is the sandy option if everyone wants an easier entry.']),
  trapani: spot('west-trapani', 'Trapani old town and sea walls', ['trapani'], 38.0179, 12.4971,
    'Public waterfront and town walks are free.', meals.trapani,
    'Walk from Corso Vittorio Emanuele toward Torre di Ligny, stopping wherever the family is ready for dinner.',
    'Sit down for an old-town seafood dinner.', [['Old town and Torre di Ligny', urls.trapani]],
    ['In strong onshore wind, stay on the sheltered streets.'], 'The end of the peninsula can be windy after dusk.'),
  favignana: spot('west-favignana', 'Favignana · Lido Burrone and Cala Rossa', ['favignana', 'calarossafavignana'], 37.9184, 12.3384,
    'Torre Lines publishes €25 per adult and €13 ages 5–12 round trip in June, including the entry fee. That is €88 for two adults and kids 13 and 8. Exact 2027 departures and rates need checking.', meals.island,
    'Leave the rental in Trapani and stick to the village and sandy Lido Burrone. A full island loop is optional.', 'Rent well-fitted bikes with helmets if everyone is comfortable, or ask about a short island taxi ride.',
    [['Island beaches and entries', urls.favignana], ['Torre Lines timetable', urls.ferryTimes], ['Torre Lines fares', urls.ferryPrices]],
    ['Cala Rossa is the viewpoint with a difficult rocky entry. Swim at Lido Burrone when conditions are suitable.', 'Move the crossing to June 18 or 19 if June 17 is rough.']),
  sanVito: spot('west-san-vito', 'San Vito Lo Capo sandy bay', ['sanvitolocapo'], 38.1760, 12.7391, 'Public sand is free; paid parking and lido prices need a date-specific check.', meals.trapani,
    'Arrive early, use the public sand and pack a picnic.', 'Rent shade from a lido if you plan to stay through midday.',
    [['Visit Sicily beach and town guide', urls.sanVito]], ['Use San Giuliano for a shorter run from Trapani.']),
  erice: spot('west-erice', 'Erice stone lanes and sea views', ['erice'], 38.0367, 12.5867, 'The town walk is free. The cable car lists €15 adult round trip, with a reduced fare for children aged 3–16. Check service and wind before driving to the station.', meals.trapani,
    'Wander the lanes, try a warm genovese pastry and pause at the viewpoint.', 'Ride the cable car if clear, then choose a sunset stop by the salt pans.',
    [['Old town and pastries', urls.erice], ['Cable car tariffs', urls.cableErice], ['Trapani salt pans', urls.salt]],
    ['If Erice is cloudy or the cable car stops, use the old-town waterfront or the salt-pan perimeter.'],
    'The hilltop can feel cooler and windier than Trapani. Carry a light layer.'),
  saline: spot('west-saline', 'Trapani and Paceco salt pans', ['salineditrapani'], 37.9910, 12.4971,
    'Check opening and admission separately for the salt museum and any guided visit.', meals.trapani,
    'Stop near the Nubia windmill for the late light and use permitted public viewpoints.',
    'Book a guided visit if it fits the sunset timing.', [['Trapani and Paceco reserve', urls.salt]],
    ['Skip the evening drive if everyone wants a last dinner in Trapani.'], 'Calmer evenings give the best reflections.'),
};
const bases = [
  {name:'Giardini Naxos', nights:3, dates:'June 9–12', range:[220,310], focus:'Stay by the sand or promenade in Recanati. Ask for luggage drop after the morning arrival, with parking, air conditioning, and four confirmed bed spaces.'},
  {name:'Cefalù', nights:2, dates:'June 12–14', range:[220,310], focus:`Stay near the Lungomare where the sand and old lanes are walkable. ${link('Astro Suite', urls.loftCefalu)} lists a kitchenette and two convertible singles. Compare its actual family rate and parking.`},
  {name:'Castellammare del Golfo', nights:2, dates:'June 14–16', range:[160,245], focus:`Look between the harbor and upper town, with legal parking and a short walk to dinner. The ${link('local lodging directory', urls.loftGulf)} lists Punta Nord Est and apartments. Check the slope and luggage access.`},
  {name:'Trapani', nights:4, dates:'June 16–20', range:[180,260], focus:`Stay near the old town and ferry pier, with secure parking outside restricted streets. ${link('Badia Nuova', urls.loftTrapani)} has four-person layouts. Compare bed types and pick a pool property if a pool is more important than walking to the ferry.`},
];
const dayBudget = 'Included in the family allowances below.';
const travelGallery = (carouselId, name, picks, caption) => ({
  carouselId, name, images:picks.map(([id, index]) => photos[id][index]),
  rawAfterCarousel:`<p class="note">${caption}</p>`,
});
const outbound = H.travelDay('day0', 'Travel', 'Tue, Jun 8', 'Pittsburgh to Palermo via Newark', 'Overnight to Sicily', dayBudget,
  template.itinerary.days[0].facts, 'Book both United segments together. Palermo arrival is 7:15 a.m. on June 9.');
outbound.spots.push(travelGallery('west-flight-out', 'A first look at Sicily', [
  ['west-naxos',0], ['west-etna',3], ['west-cefalu-arrival',0], ['west-favignana',0],
], 'A preview of the stops later in the trip.'));
const days = [outbound];
function addDay(date, base, night, heading, feel, details, note, ...daySpots) {
  const stamp = new Intl.DateTimeFormat('en-US', {weekday:'short', month:'short', day:'numeric', timeZone:'UTC'}).format(new Date(Date.UTC(2027,5,date)));
  days.push(H.day(`day${date-8}`, `c${base+1}`, String(date-8), stamp, heading, feel, dayBudget,
    [H.fact('Sleep', `${bases[base].name} · night ${night} of ${bases[base].nights}`), ...details.map(([key,val]) => H.fact(key,val))],
    note, daySpots));
}
addDay(9,0,1,'Land in Palermo and drive to Giardini Naxos','First afternoon by the sea',[['Arrival','7:15 a.m. at PMO'],['Drive','About 3¾ hours before breaks']],
  'Pick up the Palermo rental after breakfast and take a proper driving break. Drop bags at the first stay. Keep the afternoon to a promenade walk and a short swim if everyone is awake enough.', spots.naxos);
addDay(10,0,2,'Etna in the morning, coast in the afternoon','One day for the volcano',[['Drive','Allow 75–90 minutes each way'],['Go if','Road and lower paths are open, wind and visibility cooperate']],
  'Start at Rifugio Sapienza and judge conditions at the lower craters. Make the cable car optional. Come back to the Naxos beach or pool after lunch. If June 11 has better conditions, swap today with Taormina. If Etna remains closed, keep a beach or pool morning.', spots.etna);
addDay(11,0,3,'Taormina old town and an Isola Bella swim','Lanes, sea views and a pebble cove',[['Morning','Corso Umberto and Piazza IX Aprile'],['Swim','Isola Bella if the cove is calm']],
  'Walk the old town early, have lunch, then take the cable car down to Mazzarò if running. Swim at Isola Bella if conditions suit or return to Naxos for sand. Swap with June 10 if Etna has a better window today.', spots.taormina);
addDay(12,1,1,'Drive the north coast to Cefalù','Check in and walk to the beach',[['Drive','Allow 2½–3½ hours plus stops']],
  'Take the north-coast route via Messina. Drop bags outside the restricted zone and head for the sand if conditions are good. Leave the rest of the day open.', spots.cefaluArrival);
addDay(13,1,2,'Cefalù lanes and a long beach afternoon','One full day on foot',[['Swim','Public sand at Lungomare Giardina']],
  'Walk the old harbor before it gets busy, get granita near the cathedral square, then leave most of the day for swimming and shade. La Rocca is optional if the kids ask for a view.', spots.cefalu);
addDay(14,2,1,'Cefalù to Castellammare del Golfo','Harbor dinner after the move',[['Drive','About 1¾–2 hours before traffic or stops']],
  'Leave after breakfast, use the motorway past Palermo and drop the car at the next stay. Have lunch by the harbor. Playa is an optional afternoon sand stop.', spots.gulf);
addDay(15,2,2,'Zingaro cove swim and lunch in Scopello','Clear water under limestone cliffs',[['First choice','South gate to Cala Capreria if the path is open'],['Easy backup','Guidaloca or sandy Playa']],
  'Go early and walk about 1.4 km each way to the first cove. Bring shade, water and shoes with grip. Check current trail and swimming access. The Scopello village stop and Guidaloca work even if the private Tonnara cannot be visited.', spots.zingaro);
addDay(16,3,1,'Castellammare to Trapani','Four nights near the ferry',[['Drive','About 45 minutes']],
  'Park at the new base and walk the old-town lanes, sea walls and harbor. Check tomorrow’s sea state and ferry. Fit in a short nearby beach visit only if the family wants it.', spots.trapani);
addDay(17,3,2,'Favignana sand and limestone coves','The first calm ferry window',[['Crossing','Direct hydrofoil about 30 minutes or Torre Lines about 45 minutes'],['Backup days','June 18 or 19']],
  'Leave the rental ashore. Take a morning sailing and give Lido Burrone most of the swim time. See Cala Rossa if the walk or ride suits the kids, then finish with a harbor snack. Aim for an afternoon return with time before the last sailing.', spots.favignana);
addDay(18,3,3,'San Vito Lo Capo sand day','The longest swim block of the trip',[['Drive','About 45–55 minutes each way']],
  'Go before the beach fills, settle on the sand and keep lunch flexible. Use the shorter San Giuliano beach option if the group wants a late start.', spots.sanVito);
addDay(19,3,4,'Erice lanes and a salt-pan sunset','An old town above the coast',[['If seas improve','Swap this day with Favignana']],
  'Go up to Erice for the cobblestones, views and pastries. Spend the afternoon at San Giuliano beach or the apartment. If everyone has energy, see the salt-pan windmills near sunset. If this becomes the ferry day, return before the last crossing and sleep in Trapani.', spots.erice, spots.saline);
const inbound = H.travelDay('day12', 'Travel', 'Sun, Jun 20', 'Trapani to Palermo Airport to Pittsburgh', 'Drive straight to the airport', dayBudget,
  [H.fact('Drive','About 1h05 before traffic. Leave around 7:30 a.m. for fuel and rental return.'), ...template.itinerary.days.at(-1).facts.slice(1)],
  'Aim to be in the terminal around 9:05 a.m. Keep the two British Airways segments on one ticket. The itinerary has June 21–23 at home as recovery time.');
inbound.spots.push(travelGallery('west-flight-home', 'One last look at the west coast', [
  ['west-trapani',0], ['west-saline',0], ['west-zingaro',4], ['west-san-vito',3],
], 'A look back at the coast before the flight home.'));
days.push(inbound);

const regions = {naxos:['Taormina coast + Etna','#1f6f78'], cefalu:['Cefalù','#c25a3a'], gulf:['Castellammare + Scopello','#3f7d4e'], west:['Trapani + Egadi','#3a6ea5'], airport:['Palermo Airport','#7d5ba6']};
const mapColors = Object.fromEntries(Object.entries(regions).map(([key,[,color]]) => [key,color]));
const mapPoints = [
  ['Palermo Airport (PMO)',38.1819,13.0994,'airport','flight'],
  ['Giardini Naxos promenade',37.8297,15.2702,'naxos','hotel'],
  ['Taormina · Piazza IX Aprile',37.8519,15.2852,'naxos','town'],
  ['Isola Bella beach',37.8508,15.3006,'naxos','beach'],
  ['Rifugio Sapienza',37.6992,15.0001,'naxos','hike'],
  ['Cefalù sandy lido',38.0349,14.0141,'cefalu','beach'],
  ['Cefalù old harbor',38.0406,14.0213,'cefalu','town'],
  ['Castellammare del Golfo',38.0301,12.8846,'gulf','hotel'],
  ['Zingaro south entrance',38.0796,12.8185,'gulf','hike'],
  ['Guidaloca',38.0582,12.8273,'gulf','beach'],
  ['Trapani ferry pier',38.0130,12.5105,'west','hotel'],
  ['Cala Rossa viewpoint',37.9213,12.3622,'west','view'],
  ['Lido Burrone',37.9184,12.3384,'west','beach'],
  ['San Vito Lo Capo bay',38.1760,12.7391,'west','beach'],
  ['Erice old town',38.0367,12.5867,'west','town'],
  ['Trapani salt pans',37.9910,12.4971,'west','view'],
  ['San Giuliano beach',38.0400,12.5392,'west','beach'],
].map((entry) => H.point(...entry));

const costs = [
  ['Flights for four', [6492,7277], 'December 1, 2026 checked Basic to Economy/Standard with first bags. Recheck final fares and seats.'],
  ['Lodging for eleven nights', bases.reduce(([lo,hi],{nights,range:[low,high]}) => [lo+nights*low,hi+nights*high],[0,0]), 'Planning allowances for four stays, based on the nightly search targets above.'],
  ['Rental, fuel, tolls and parking', [800,1200], 'Allowance for an automatic with pickup and return at Palermo Airport.'],
  ['Food and groceries', [1350,1850], 'Apartment breakfasts and picnic lunches mixed with pizzeria and restaurant meals.'],
  ['Ferry, beach gear and activities', [240,620], 'Includes one Favignana day and permits paid shade, a choice of cable car upgrades at the high end.'],
  ['Seats, local taxes and contingency', [400,750], 'Planning allowance for seats, lodging taxes and incidentals above the base prices.'],
];
const grand = costs.reduce(([lo,hi],[,[low,high]]) => [lo+low,hi+high],[0,0]);
const scorecard = {
  ...template.scorecard, displayName:'Sicily only · West Coast', blurb:'Cefalù, Taormina, Etna, and four nights in Trapani for the sandy beaches and Egadi Islands',
  axes:{...template.scorecard.axes,budget:2,swim:4,variety:5,ease:3,risk:3},
  budget:{...template.scorecard.budget,floorUsd:grand[0],ceilUsd:grand[1]},
  facets:{...template.scorecard.facets,swimTempF:[71,73]},
};
scorecard.totalBaked = scoreManifest.axes.reduce((total,axis) => total + scorecard.axes[axis.id] * axis.weightDefault,0);

const {headBody, navToMain} = H.sliceChrome(template.parts[0].html,title);
const section = (id, eyebrow, heading, content, sub = '') =>
  `<section id="${id}" class="divider">${H.sectionLabel(eyebrow,heading,sub)}${content}</section>`;
const grid = (...cards) => `<div class="plan-grid">${cards.map(([heading,html]) => H.card(heading,html)).join('')}</div>`;
const para = (value) => `<p>${value}</p>`;
const calendarData = [
  [['air',13,22,'PIT → Newark → Sicily']],
  [['car',8,14,'Land at 7:15 · drive to Naxos'],['rest',15,19,'Check in + promenade']],
  [['hike',8,13,'Etna if open'],['water',15,18,'Naxos swim']],
  [['town',8,12,'Taormina old town'],['water',13,18,'Isola Bella or Naxos']],
  [['car',8,13,'Drive north to Cefalù'],['water',15,18,'Beach']],
  [['town',8,12,'Cefalù harbor and lanes'],['water',13,18,'Sandy lido']],
  [['car',8,12,'Drive to Castellammare'],['town',14,18,'Harbor and dinner']],
  [['hike',8,11,'Zingaro if open'],['water',11,16,'Cove or Guidaloca'],['town',16,19,'Scopello village']],
  [['car',10,12,'Move to Trapani'],['town',14,18,'Old town + sea walls']],
  [['water',8,18,'Favignana ferry + swim']],
  [['water',8,17,'San Vito Lo Capo']],
  [['town',8,12,'Erice'],['water',13,16,'Beach or pool'],['hike',17,20,'Salt pans']],
  [['car',7,10,'Drive to PMO'],['air',12,20,'Palermo → Heathrow → PIT']],
];
const calendar = H.calendarGrid({window:[2027,6,8,6,20],tripDays:calendarData.map((items,i) => ({
  date:[6,i+8], blocks:items.map(([act,start,end,label]) => ({act,start,end,label})),
})), intro:'Blocks show the order of the day in local time. Use the flight panel for exact times. Etna and Taormina can swap June 10–11. June 18–19 can trade places with the Favignana day.'});
const hero = H.preview({
  kicker:'Sicily only · June 8–20, 2027', h1Main:'Sicily’s west coast', h1Sub:'Beaches, old towns & Etna',
  lead:'Start with Etna and Taormina, then spend eight nights on the north and west coasts. Four nights in Trapani leave room to shift the Favignana ferry day.',
  stats:[['11','Nights in Sicily'],['4','Nights in Trapani'],['8','PTO days'],[band(grand),'Family planning band']],
  split:[[60,'Beaches & swimming','water'],[25,'Old towns','town'],[15,'Nature','nature']],
  images:[
    [photos['west-favignana'][0], 'June 17 · Favignana'],
    [photos['west-cefalu-arrival'][0], 'June 12 · Cefalù'],
    [photos['west-zingaro'][4], 'June 15 · Scopello'],
    [photos['west-naxos'][0], 'June 9 · Giardini Naxos'],
    [photos['west-etna'][3], 'June 10 · Etna'],
    [photos['west-trapani'][0], 'June 16–20 · Trapani'],
    [photos['west-san-vito'][3], 'June 18 · San Vito Lo Capo'],
  ].map(([p,date]) => [p.src,date,p.captionTitle,`${p.alt} · ${p.credit}`]),
});
const overview = section('overview','Sicily only','Swim time comes first',
  `<div class="tldr" data-audit-rank="0"><b>${scorecard.displayName} · ${scorecard.totalBaked}/55.</b> Eleven nights with Etna, Cefalù and four nights in Trapani. Family cash allowance ${band(grand)}.</div>` + grid(
  ['Western days with room to move',para('Stay four nights in Trapani. Give Favignana the first calm crossing, San Vito a full beach day and Erice a morning. Keep two days that can absorb a ferry change.')],
  ['A town to walk every evening',para('From Cefalù’s fishing harbor to Castellammare’s waterfront and Trapani’s stone lanes, each northern and western base has somewhere to walk for dinner and gelato.')],
  ['Three nights for Etna and Taormina',para('After the morning Palermo arrival, settle into Giardini Naxos. Give Etna and Taormina separate days and swap them if mountain conditions improve on the second day.')],
) + para('Compare the ' + link('original Sicily-only route', '../sicily/index.html') + ' for more nights in Ortigia and on the Taormina coast.'));
const why = section('why-this-trip','What you get','Sand, coves and harbor towns',grid(
  ['Best easy entries',para('Cefalù’s sandy lido, San Vito Lo Capo and Lido Burrone in Favignana. Choose a beach with favorable flags and a simple way into the water.')],
  ['Best rocky cove',para('Walk to Cala Capreria from the Zingaro south gate if open. Guidaloca is the shorter pebble-cove day. Bring water shoes for both.')],
  ['Where it takes extra effort',para('Four stays mean three changes of lodging. The 3¾-hour arrival drive buys a dedicated Etna day. The last four nights are in Trapani.')],
));
const stays = section('stays','Where we stay','Four stays, four nights near the ferry',grid(...bases.map((base, index) => {
  const photo = photos[['west-naxos','west-cefalu-arrival','west-gulf','west-trapani'][index]][0];
  const image = `<img class="bimg" style="width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;display:block" src="${photo.src}" alt="${photo.alt}" loading="lazy">`;
  return [`${base.name} · ${base.nights} nights`, image + H.prow(base.dates,`${band(base.range)} per night`) + para(base.focus)];
})), 'Nightly figures are family search allowances. Exact availability and taxes still need a quote.');
const mapMarkup = template.parts[2].html.match(/<div class="mapstage">.*?(?=<\/section>)/s)[0];
const map = section('map','Where you will go','Etna to Favignana',
  `<div class="tripmap-wrap"><div class="mapbtns">${Object.entries(regions).map(([key,[name,color]]) =>
    `<button data-region="${key}"><span class="sw" style="background:${color}"></span>${name}</button>`).join('')}<button data-region="all">Whole trip</button></div>${mapMarkup}`);
const flightOptions = baseline.facts.find((fact) => fact.id === 'flight-alternatives-2026-12-01').value.groups;
const flightAlternatives = `<details id="flight-alternatives" class="verification-log"><summary>Compare the other flight plans</summary><div class="flight-audit-card"><ul>${[
  ['Reverse the trip order','Starting in Trapani shortens arrival day. Finishing near Etna adds a long drive before the noon return from Palermo.',flightOptions.reverse.links[0]],
  ['Change the airports','This plan uses Palermo for both flights and for the rental. The airport is about an hour from the final Trapani stay.',flightOptions.reverse.links[1]],
  ['Try different dates','United June 5–18 offers twelve nights and one stop each way. The December 1, 2026 booking options showed $9,656 Basic or $10,400 Economy with checked bags for four.',{query:'June 5–18 Palermo round trip',url:'https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI3LTA2LTA1agcIARIDUElUcgcIARIDUE1PGh4SCjIwMjctMDYtMThqBwgBEgNQTU9yBwgBEgNQSVRAAUABQAFAAkgBcAGCAQsI____________AZgBAQ&hl=en-US&curr=USD&gl=US'}],
  ['Remove a flight or hotel move','Keep the same flights, combine the Castellammare nights into the Trapani stay, and visit Scopello as a day trip.',flightOptions.simplify.links[0]],
].map(([heading,detail,{query,url}]) => `<li><b>${heading}</b>${para(detail)}${para(link(query,url.replace(/&/g,'&amp;')))}</li>`).join('')}</ul></div></details>`;
const air = template.parts[2].html.match(/<section id="air-travel".*?(?=<details id="flight-alternatives")/s)[0]
  + para('These are the same June 8 and 20 flights as the original Sicily-only plan. On arrival, collect the car and go to Giardini Naxos. Fly home after the last night in Trapani.') + flightAlternatives + '</section>';
const ground = section('getting-around','Getting around','One rental, one island ferry',grid(
  ['June 9 · Palermo Airport to Giardini Naxos',H.prow('Allow','3¾ hours plus rest stops') + para(link('Drive estimate',urls.driveNaxos) + ' from the airport. Use the ' + link('arrivals-hall rental desks',urls.rentals) + ' and confirm a luggage drop at the apartment.')],
  ['June 12–16 · Drive west between stays',H.prow('Naxos to Cefalù','2½–3½ hours') + H.prow('Cefalù to Castellammare','1¾–2 hours') + H.prow('Castellammare to Trapani','45 minutes')],
  ['Favignana as a foot passenger',H.prow('Direct crossing','About 30–45 minutes') + para(link('Liberty Lines',urls.hydrofoil) + ' and ' + link('Torre Lines',urls.ferryTimes) + ' are options. Recheck exact sailings. Leave the car in Trapani.')],
  ['June 20 · Trapani to PMO',H.prow('Leave Trapani','Around 7:30 a.m.') + para(link('Airport drive',urls.driveAirport) + ' takes about 1h05 in ordinary traffic. Allow time for fuel and rental return.')],
));
const health = section('health-check','Plan health-check','Decisions to make that morning',grid(
  ['Etna South',para('Check local access orders, wind and road conditions. Visit the lower paths only if permitted. Use the better of June 10 and 11 for Etna. If it closes both days, walk Taormina and swim in Naxos.')],
  ['Zingaro',para('Fire and heat can affect trail access. Check the ' + link('reserve office and trail notices',urls.zingaro) + ' before departing. Guidaloca is the short-drive alternative.')],
  ['Favignana and beach flags',para('Check sailing alerts and beach flags. Give June 17 priority, shift to June 18 or 19 if necessary, and stay on the mainland on the final night. Use the shallow sand entry at Lido Burrone.')],
));
const timing = section('timing','Best time','June 8–20 keeps three days in reserve',para('June 18 is the observed Juneteenth holiday for workplaces following the ' + link('federal calendar',urls.holiday) + '. Allow eight PTO days on that assumption. Trapani’s mean June high is about 80°F in the regional climate atlas, and the local June sea average is about 72°F. Treat both as historical averages.') +
  para('The round trip starts and ends at PIT. Arrival home is June 20, with June 21–23 available if travel is disrupted. The family must be home for all of June 24–26.'));
const budget = section('budget','Family budget','Cash allowances for four',H.table(['Line item','Low–high','Basis'],costs.map(([label,range,basis]) => [label,band(range),basis])),
  'Flight prices are observations for a family of four. Lodging, rental, meals and activities are planning allowances.');
const totals = section('totals','All-in estimate','Grand total for the trip',
  H.table(['Category','Family of four'],costs.map(([label,range]) => [label,band(range)]).concat([['Grand total',band(grand)]]),'budget-tbl grand'));
const tips = section('tips','Practical details','Keep beach and town days simple',grid(
  ['Choose a convenient apartment',para('Look for bedroom air conditioning, a fridge and four usable bed spaces. Confirm parking outside the restricted zones, particularly Cefalù and Trapani.')],
  ['Keep meals simple',para(meals.naxos[0] + ' ' + meals.gulf[0] + ' ' + meals.trapani[0] + ' ' + meals.island[0])],
  ['If you add a paid outing',para('Price the Etna cable car once access is clear. In Trapani choose one of bikes, a beach club or a cable car upgrade if you want to keep costs down.')],
));
const social = section('social','What people look for','Which day fits which mood',
  para('Choose Favignana for an island swim and the limestone views, San Vito for an easy sandy beach, and Erice for lanes and pastries. Trapani’s harbor and sea walls work on evenings when nobody wants another drive.'));
const balance = section('balance','Trip balance','A beach trip with walks before dinner',
  H.table(['Priority','Planned time'],[['Water','About 60% of activity time'],['Old towns','About 25%'],['Nature','About 15%, including Etna and Zingaro']]));
const status = section('status','Status','Before you book',grid(
  ['Set for planning',para('June 8–20, eleven nights, Palermo both ways. Four stays with separate days for Etna and Taormina. Favignana gets a first choice and two fallback dates.')],
  ['To verify',para('Current family fares and exact lodging rates, the June ferry departures and fares, rental total, local access orders, and the kids’ bed layout.')],
));
const main = {
  recommended:true, slug, lang:'en', title, countries:template.countries, packingTags:['beach','hiking','heat'],
  overrides:{packing:['Water shoes for the rocky coves and pebbles.', 'A light warm layer and closed shoes for Etna and Erice.', 'A small dry bag, sun shade and refillable water bottles for beach and ferry days.']},
  hasPhotoGuide:true, hasFoodGuide:true, mapPoints, mapColors,
  itinerary:{className:'divider',labelHtml:H.sectionLabel('Day by day','From Etna to the Egadi Islands','Three nights in Giardini Naxos, two each in Cefalù and Castellammare del Golfo, then four in Trapani.'),daysClass:'days',days},
  parts:[
    {t:'raw',html:headBody+hero+navToMain+overview+why+stays+calendar},{t:'itinerary'},
    {t:'raw',html:map+air+ground},{t:'entry'},{t:'raw',html:health+timing},{t:'todo'},
    {t:'raw',html:budget+totals+tips},{t:'packing'},{t:'photoGuide'},{t:'foodGuide'},
    {t:'raw',html:social+balance+status+'<footer><p>Western Sicily family plan · December 2026 research.</p></footer>'},
    template.parts.find((part) => part.t === 'lib'),
    {t:'raw',html:H.mapScripts(template.parts.at(-1).html,mapPoints,mapColors)},
  ],
  preDepartureTodos:{labelHtml:H.sectionLabel('To-do','Book the family basics first'),blocks:[
    {when:'Before buying flights',title:'Check PIT return and prices',items:['Recheck both separate directional tickets for all four travelers.', 'Confirm the June 20 12:05 p.m. departure from Palermo and afternoon connection to PIT.']},
    {when:'After choosing flights',title:'Hold four refundable stays',items:['Get all-in family prices, four bed spaces, bedroom AC and a kitchen where practical.', 'Confirm parking and first-day Naxos luggage drop.']},
    {when:'When seasonal schedules are available',title:'Check the ferry and beach access',items:['Confirm Favignana departures, return times and the adult fare for the 13-year-old.', 'Check Etna access and Zingaro notices closer to each outing.']},
  ]},
  scorecard,
};

const sources = {
  'west-sicily-lido-cefalu': [urls.cefalu, 'Italia.it', 'official', 'Cefalù Lido entry and sloping seabed'],
  'west-sicily-castellammare': [urls.castellammare,'Visit Sicily','official','Castellammare port, old town and Playa'],
  'west-sicily-guidaloca': [urls.guidaloca,'Castellammare del Golfo tourism','official','Guidaloca public beach, gravel and rocky ends'],
  'west-sicily-zingaro-rules': [urls.zingaro,'Zingaro Nature Reserve','official','Current published visitor tariffs, cashless payment and access instructions'],
  'west-sicily-zingaro-fire': [urls.zingaroReopen,'Regione Siciliana','official','March 2026 reopening after the summer 2025 fire'],
  'west-sicily-favignana-beaches': [urls.favignana,'Visit Sicily','official','Lido Burrone shallow entry and Cala Rossa difficult access'],
  'west-sicily-san-vito': [urls.sanVito,'Visit Sicily','official','San Vito sandy beach, Scopello and the adjacent coast'],
  'west-sicily-ferry-fares': [urls.ferryPrices,'Torre Lines','operator','Published June fare and age brackets for Trapani to Favignana round trips'],
  'west-sicily-ferry-times': [urls.ferryTimes,'Torre Lines','operator','Seasonal route timetable and about 45-minute crossing'],
  'west-sicily-heat': [urls.climate,'Rete Rurale Nazionale','historical-dataset','Italian climate atlas monthly mean maximum temperatures table, Trapani row'],
  'west-sicily-water': [urls.sea,'SeaTemperature.info','secondary','Historical June sea-temperature averages for Trapani and San Vito Lo Capo'],
  'west-sicily-drive-east': [urls.driveNaxos,'Rome2Rio','secondary','Drive from PMO to Giardini Naxos in about 3h46'],
  'west-sicily-drive-west': [urls.driveTrapani,'Rome2Rio','secondary','Castellammare del Golfo to Trapani drive estimate of about 44 minutes'],
  'west-sicily-drive-airport': [urls.driveAirport,'Rome2Rio','secondary','Trapani to Palermo Airport route and 1h04 drive estimate'],
  'west-sicily-naxos-menu': [urls.naxosPizza,'La Spelonca','operator','Pizza menu, with a Margherita at the displayed €9 rate'],
  'west-sicily-gulf-menu': [urls.gulfPizza,'Pizzeria Al Capriccio','operator','Menu lists classic Margherita and sandwiches'],
  'west-sicily-trapani-menu': [urls.trapaniPizza,'Pizzeria Calvino','operator','Old-town restaurant and current Margherita menu listing'],
  'west-sicily-island-menu': [urls.islandPizza,'Ristorante Nautilus','operator','Favignana restaurant menu lists Margherita'],
  'west-sicily-taormina-beach': [urls.isolaBella,'San Domenico Palace','operator','Concierge description of Isola Bella’s rocky entry and Naxos sand'],
  'west-sicily-cable-taormina': [urls.cableTaormina,'ASM Taormina','operator','Standard tourist return fare for the Taormina–Mazzarò cable car'],
  'west-sicily-cable-etna': [urls.cableEtna,'Funivia dell’Etna','operator','2,500-meter round-trip fare and departure from Rifugio Sapienza'],
  'west-sicily-cable-erice': [urls.cableErice,'Funivia di Erice','operator','Published full and reduced round-trip fares'],
  'west-sicily-family-road-trip': ['https://www.4viteinvacanza.it/itinerari/sicilia-occidentale-itinerario-10-giorni/','4 Vite In Vacanza','anecdotal','Firsthand family road trip with Guidaloca, San Vito, and the Egadi Islands'],
  'west-sicily-family-favignana': ['https://claireinsicily.com/favignana-con-bambini/','Claire in Sicily','anecdotal','Firsthand family guide to swimming and getting around Favignana'],
};
function fact(id,category,proxyStatus,confidence,sourceLocators,value,expiresAt = null) {
  return {id,category,proxyStatus,confidence,sourceRefs:Object.keys(sourceLocators),value,verifiedAt:asOf,expiresAt,sourceLocators,
    claimType:proxyStatus === 'derived' ? 'derived' : 'proxy'};
}
const copiedFact = (id) => structuredClone(baseline.facts.find((item) => item.id === id));
const airfare = copiedFact('travel-tuesday-airfare-2026-12-01');
const route = copiedFact('route-readiness');
route.value.bookingGate = 'Reprice the two separate bookings and confirm connection protection. Verify first-day luggage drop in Giardini Naxos. Confirm Favignana departures separately.';
const fire = copiedFact('wildfire-exposure');
fire.value = {score:scorecard.axes.fireRisk,chanceBand:'Western Sicily has summer fire exposure',implication:'Zingaro can close. Keep a paved access option to Guidaloca or Playa and follow local road alerts.'};
fire.sourceRefs.push('west-sicily-zingaro-fire');
fire.sourceLocators['west-sicily-zingaro-fire'] = 'Regional announcement of March 2026 reopening following the July 2025 wildfire.';
const mapSource = 'Sections headed Stays, Day by day, Ground transfers and the family budget.';
const profileSource = 'Sicily West date window and June 24–26 Pittsburgh commitment.';
const facts = [
  fact('budget-band','budget','current-proxy','low',{
    'internal-itinerary':mapSource,...airfare.sourceLocators,
    'west-sicily-ferry-fares':'Trapani to Favignana low-season return, adults €25 and ages 5–12 €13.',
  },{lowUsd:grand[0],highUsd:grand[1],paymentBasis:'cash',nonAirCostBasis:'planning allowances',lodgingAndCarQuotes:'unverified'},'2026-12-31'),
  fact('trip-window','dates','derived','high',{'decision-profile':profileSource},
    {depart:'2027-06-08',return:'2027-06-20',hotelNights:11,ptoDays:8}),
  fact('climate-proxy','climate','current-proxy','medium',{'west-sicily-heat':'Trapani row, June mean maximum 26.6°C, used as a historical air temperature proxy.'},
    {score:4,temperatureF:[64,80],juneMeanHighC:26.6,forecast:false},'2027-04-01'),
  fire,
  fact('swim-conditions','swim','current-proxy','medium',{
    'west-sicily-water':'Trapani June mean 22°C; San Vito Lo Capo June mean 22.4°C.',
    'west-sicily-lido-cefalu':'Lido di Cefalù overview, sandy beach and a gently sloping seabed.',
    'west-sicily-favignana-beaches':'Lido Burrone shallow water and easy access. Cala Rossa terrain is rocky and entry is difficult.',
    'west-sicily-san-vito':'San Vito section, sandy bay and water recreation.',
    'west-sicily-taormina-beach':'Beach guidance contrasts Isola Bella’s rocky entry with sand at Giardini Naxos.',
    'west-sicily-guidaloca':'Beach description distinguishes west gravel and east rocky entry.',
  },{score:4,temperatureF:[71,73],hasSwim:true,scheduledSwimDays:8,seaNote},'2027-05-15'),
  fact('itinerary-structure','itinerary','derived','high',{'internal-itinerary':mapSource},
    {score:5,hotelNights:11,bases:bases.map(({name,nights}) => ({name,nights})),etnaDates:[10,11],favignanaDates:[17,18,19]}),
  fact('operational-load','logistics','current-proxy','medium',{
    'west-sicily-drive-east':'Drive summary gives about 3h46 airport to Giardini Naxos.',
    'west-sicily-drive-west':'Drive summary gives about 44 minutes between Castellammare and Trapani.',
    'west-sicily-drive-airport':'Drive summary gives about 1h04 from Trapani to PMO.',
    'west-sicily-ferry-times':'June seasonal departures and 45-minute crossing; exact June 2027 sailing is unverified.',
  },{easeScore:3,maxConnections:1,singleTicket:false,baseMoves:3,longestTransferHours:3.8},'2027-02-01'),
  fact('family-food-coverage','food','current-proxy','medium',{
    'west-sicily-naxos-menu':'Classic pizzas, Margherita €9 and ingredients listed.',
    'west-sicily-gulf-menu':'Classic pizza and panini menu includes Margherita.',
    'west-sicily-trapani-menu':'Old town Margherita in the current operator menu.',
    'west-sicily-island-menu':'Favignana pizzeria menu lists Margherita.',
  },{score:5,plainFoodRequired:true,coverage:'Menu anchors on the east coast, western bases and Favignana.'},'2027-04-01'),
  route,
  fact('visited-overlap','novelty','derived','high',{'decision-profile':profileSource,'scorecard-contract':'Novelty rubric and previously visited family destinations.'},
    {score:5,basis:'Most nights are in northwestern and western Sicily.'}),
  fact('west-activity-tariffs','price','current-proxy','medium',{
    'west-sicily-ferry-fares':'Torre Lines June headline return tariff, €88 for three standard and one youth ticket.',
    'west-sicily-zingaro-rules':'Reserve ticket €5 standard, €3 eligible students, free for under eights.',
    'west-sicily-cable-taormina':'Standard tourist round-trip tariff of €15 on the Mazzarò cable car.',
    'west-sicily-cable-etna':'2,500-meter round-trip adult fare €54; child rate and operating status need a check.',
    'west-sicily-cable-erice':'Adult round trip €15 and published reduced eligibility ages 3–16.',
  },{favignanaFamilyProxyEur:88,etnaAdultProxyEur:54,taorminaCableRoundTripProxyEur:15,zingaroStandardProxyEur:5,ericeAdultProxyEur:15},'2027-03-01'),
  airfare,
  {
    ...fact('traveler-report-1','itinerary','current-proxy','low',{
      'west-sicily-family-road-trip':'Spiaggia di Guidaloca and I nostri consigli describe the quieter cove and early starts for San Vito.',
    },{
      title:'Give a quieter cove and a sandy bay separate days',
      travelerNote:'A family visiting western Sicily found Guidaloca more relaxed than San Vito Lo Capo and recommended going early for the popular sand.',
      planningTakeaway:'Use Guidaloca if Zingaro closes, and head to San Vito early on its own day.',
    }),
    claimType:'firsthand',firsthand:true,
  },
  {
    ...fact('traveler-report-2','itinerary','current-proxy','low',{
      'west-sicily-family-favignana':'Lido Burrone section describes shallow water, sand and crowding. Transport section describes friction with bikes and heat.',
    },{
      title:'Give most of the island day to Lido Burrone',
      travelerNote:'A parent found Lido Burrone the easiest beach for the children because of its shallow sandy entry, and noted that it can fill up.',
      planningTakeaway:'Start at Lido Burrone and treat Cala Rossa as a viewpoint. Keep bicycles optional.',
    }),
    claimType:'firsthand',firsthand:true,
  },
];
const axes = Object.fromEntries(Object.entries({
  budget:['budget-band','A cash planning band within the preferred maximum at the modeled high case. Non-air figures await quotes.'],
  weather:['climate-proxy','Historical coastal warmth supports outdoor days. Mountain conditions are more variable.'],
  fireRisk:['wildfire-exposure','Summer fires can restrict paths or roads. Zingaro has a mainland beach substitute.'],
  swim:['swim-conditions','Frequent sandy and rocky entries, with historical water near 72°F and wind-dependent crossings.'],
  variety:['itinerary-structure','Walkable coastal towns, coves, a ferry day and the Etna outing.'],
  ease:['operational-load','One rental and four final nights in one place, with a long arrival drive and three lodging moves.'],
  food:['family-food-coverage','Sicilian food with plain-pizza and self-catering fallbacks.'],
  risk:['route-readiness','Palermo both ways, separate through bookings, and reserves at home and in Trapani.'],
  nights:['trip-window','Eleven in-country nights.'],
  novelty:['visited-overlap','The three north/west bases add beach towns and the Egadi Islands.'],
  pto:['trip-window','Eight workdays assuming the June 18 observed holiday applies.'],
}).map(([axis,[id,rationale]]) => [axis,{score:scorecard.axes[axis],rationale,evidence:[id]}]));
const evidence = {
  schemaVersion:1,slug,reviewedAt:asOf,axes,facts,
  evidenceBasis:'December 1, 2026 flight check from the same Sicily-only route plus current local operator pages and historical coast climate; hotel and rental quotes still open.',
  metrics:{
    airHours:baseline.metrics.airHours,connectionHours:baseline.metrics.connectionHours,airElapsedHours:baseline.metrics.airElapsedHours,
    groundHours:14,timeZones:6,baseMoves:3,longestTransferHours:3.8,highOutputDayStreak:2,fallbackDays:2,
    childActivityFit:{age13:'fits',age8:'fits'},
    lodgingComfort:{airConditioning:'Confirm bedroom AC in each property.',kitchen:'Preferred for four.',laundry:'Prefer in Trapani.',realBeds:'Confirm four usable bed spaces.'},
    waterSafety:'Public sandy entries at Cefalù, San Vito and Lido Burrone; check wind and flags. Cala Rossa is a rocky viewpoint.',
    crowdingPressure:'Get to the popular beaches early and choose a late-day harbor walk.',
    medicalAccess:'Urban bases on the mainland; the island day depends on ferry access.',
    childActivityNotes:{age13:'Island bike ride if practical and an optional Etna cable car.',age8:'Sandy beaches, short harbor walks and a short walk into Zingaro.'},
  },
};
const derived = deriveEvidenceConfidence(evidence,scoreManifest);
evidence.overallConfidence = derived.overall;
for (const [axis,confidence] of Object.entries(derived.axes)) axes[axis].confidence = confidence;

const variants = {
  schemaVersion:1,slug,canonicalId:'west-coast-etna-jun8-20',
  variants:[{
    id:'west-coast-etna-jun8-20',label:'Giardini Naxos 3, Cefalù 2, Castellammare del Golfo 2, Trapani 4 · June 8–20',
    canonical:true,status:'documented-needs-live-quotes',nights:11,ptoDays:8,
    budget:{lowUsd:grand[0],expectedUsd:null,highUsd:grand[1],distribution:'planning-band',chanceUnderPreferredMax:null},
    removedExperiences:[],notes:'Palermo both ways, separate days for Etna and Taormina that can swap, and four nights in Trapani. Hold June 18 or 19 for a weather-delayed Favignana day.',
    confidence:'low',claimType:'derived',sourceRefs:['internal-itinerary','decision-profile'],
    sourceLocators:{'internal-itinerary':mapSource,'decision-profile':profileSource},
  }],
  alternateStatus:'not-needed',alternateNotes:'The original Sicily-only route has its own separate itinerary page.',
};
const sharedSources = read(evidenceSourcesPath);
for (const [key,[url,publisher,tier,scope]] of Object.entries(sources)) sharedSources[key] = {label:publisher,url,publisher,tier,scope};
fs.mkdirSync(dir,{recursive:true});
write(`${dir}/main.json`,main);
write(`${dir}/evidence.json`,evidence);
write(`${dir}/variants.json`,variants);
for (const [kind, html] of Object.entries(westGuides(photos, urls))) {
  write(`${dir}/${kind}Guide.json`, {html});
}
write(evidenceSourcesPath,sharedSources);
