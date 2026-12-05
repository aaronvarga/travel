import fs from 'node:fs';
import { load } from 'cheerio';
import * as H from '../.codex/skills/travel-itinerary/scripts/itinerary-helpers.mjs';
import { deriveEvidenceConfidence } from './lib/evidence-confidence.mjs';
import points from './lib/points-budget.cjs';

const slug = 'mallorca-sicily';
const title = 'Mallorca + Western Sicily';
const folder = 'src/_data/' + slug;
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const save = (path, value) => fs.writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const write = (name, value) => save(folder + '/' + name + '.json', value);
const west = name => read('src/_data/sicily-west/' + name + '.json');
const template = west('main');
const plan = read('assets/img/' + slug + '/_photo-plan.json');
const review = read(folder + '/flightReview.json');
const flightDetail = journey => journey.airline + ' · ' + journey.legs.map(leg =>
  [leg.flight, leg.origin, leg.departLocal].filter(Boolean).join(' ') + ' → ' + [leg.destination, leg.arriveLocal].filter(Boolean).join(' ')
).join(' · ') + ' · ' + journey.connection + ' · ' + journey.elapsed + '. ' + journey.notes;
const flights = {observed:review.checked, options:review.routes.map(route => ({
  window:route.name,nights:route.hotelNights,pto:route.pto,fare:route.totalAirfareUsd,
  trade:route.comparison,legs:route.journeys.map(journey => ({
    title:journey.date + ' · ' + journey.legs[0].origin + ' to ' + journey.legs.at(-1).destination,
    detail:flightDetail(journey),url:journey.source,price:journey.familyFareUsd,
  })),
}))};

const dates = [review.routes[0].journeys[0].date, review.routes[0].journeys.at(-1).date];
const { hotelNights, pto } = review.routes[0];
const windowLabel = 'June 29–July 11, 2027';
const dayDate = i => new Date(Date.UTC(2027, 5, 29 + i));
const dayLabel = i => dayDate(i).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', timeZone:'UTC' });
const fmt = value => '$' + value.toLocaleString('en-US');
const band = ([lo,hi]) => fmt(lo) + '–' + fmt(hi);
const p = text => '<p>' + text + '</p>';
const link = (label, href) => '<a href="' + href.replaceAll('&', '&amp;') + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
const section = (id, eye, heading, body) => '<section id="' + id + '" class="divider">' + H.sectionLabel(eye, heading) + body + '</section>';
const grid = rows => '<div class="plan-grid">' + rows.map(([head,body]) => H.card(head, body)).join('') + '</div>';
const U = {
  muro:'https://www.illesbalears.travel/en/mallorca/beach-muro',
  alcudia:'https://www.majorque.org/en/alcudia/',
  llombards:'https://www.illesbalears.travel/en/mallorca/cove-llombards',
  mondrago:'https://www.caib.es/sites/espaisnaturalsprotegits/f/487581',
  soller:'https://trendesoller.com/eng/faqs',
  deia:'https://www.spain.info/en/destination/deya/',
  fornalutx:'https://www.illesbalears.travel/en/mallorca/itinerary-through-the-town-of-fornalutx',
  formentor:'https://formentor.conselldemallorca.es/en/inici',
  shuttle:'https://www.tib.org/en/linies-i-horaris/autobus/-/linia/334',
  pollenca:'https://www.illesbalears.travel/en/mallorca/cove-molins',
  wetland:'https://www.caib.es/sites/espaisnaturalsprotegits/es/parque_natural_de_se_albufera_de_mallorca/',
  cave:'https://covesdecampanet.com/en/visit',
  pmi:'https://www.tib.org/en/linies-i-horaris/autobus/-/linia/A32',
  ferry:'https://www.libertylines.it/en/lines-and-timetables/',
  erice:'https://www.funiviaerice.it/',
  trapani:'https://www.visitsicily.info/en/trapani/',
  zingaro:'https://www.riservazingaro.it/',
  sanvito:'https://www.visitsicily.info/en/luogo/san-vito-lo-capo/',
  cefalu:'https://www.visitcefalu.com/en/what-to-see/beaches/giardina-seafront-promenade/',
  climate:'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?k=val&l=B278',
  water:'https://seatemperature.info/july/majorca-water-temperature.html',
  pmo:'https://www.aeroportodipalermo.it/en/',
  fireMallorca:'https://www.illesbalears.cat/sites/xarxaforestal/es/alertafoc/',
  fireSicily:'https://www.protezionecivilesicilia.it/',
  westFood:'https://www.mariagrammatico.it/',
  cefaluFood:'https://www.pizzeriakalapinta.com/',
  northFood:'https://mallorca-touristguide.com/playa-de-muro/restaurant-can-tango/menu-es?pdf=#page=5',
};
const bases = [
  ['Playa de Muro', 5, 'June 30–July 5', [285,430], 'Walk to the sand near Pont dels Anglesos. Choose quiet sleeping rooms and a spot where unloading the car is easy.', 'Sweet Little House', 'https://www.airbnb.com/rooms/27882742?check_in=2027-06-30&check_out=2027-07-05&adults=2&children=2', 'Price and availability for the five-night stay are open. Double and twins, private pool and about 50 m to sand. Confirm sleeping-area AC and early bag drop. Ses Fotges has a two-bedroom alternative.'],
  ['Trapani', 4, 'July 5–9', [165,265], 'The ferry and dinner should be walkable. Choose parking outside the restricted streets.', 'Thalìa', 'https://www.airbnb.com/rooms/1367938087609854813?check_in=2027-07-05&check_out=2027-07-09&adults=2&children=2', 'Displayed $727 for four nights for four on December 4. Queen and twins, walk to the ferry. Confirm AC in both bedrooms and the parking approach. Brezza di Tramontana lists parking.'],
  ['Cefalù', 2, 'July 9–11', [190,315], 'Stay by Lungomare Giardina near the old town so the last full day works without the car. Confirm how early you can leave the garage on Sunday.', 'Il Mare di Dafni', 'https://www.airbnb.com/rooms/54141032?check_in=2027-07-09&check_out=2027-07-11&adults=2&children=2', 'Displayed $385 for two nights for four on December 4. Both bedrooms list AC. Ask for twin setup, ZTL drop-off and early parking exit. Rates are observations before final taxes and booking confirmation.'],
];
const paidFlight = flights.options[0].fare;
const lodging = bases.reduce(([lo,hi], [,n,,[a,b]]) => [lo+n*a,hi+n*b], [0,0]);
const costs = [
  ['Three flights for four, with bags and seats', [paidFlight + 360, paidFlight + 860], 'Observed base fares plus allowances. Reprice both airline tickets and the separate easyJet booking with matching bags.'],
  [hotelNights + ' nights of lodging', lodging, 'Family room or two-bedroom targets. Rates and availability are unconfirmed.'],
  ['Two automatics, fuel, tolls and parking', [940,1570], 'Five Mallorca nights and six Sicily nights. Confirm rates for a wagon or midsize SUV, plus insurance and driver fees, at each airport.'],
  ['Meals and groceries', [1150,1670], 'Groceries, simple lunches and dinner out.'],
  ['Ferry, bikes, beaches and admissions', [230,480], 'Favignana as a ferry day, beach chairs occasionally, short tram ride or caves, and Erice.'],
  ['Local taxes and contingency', [280,570], 'Lodging taxes, parking changes and incidental costs.'],
];
const total = costs.reduce(([lo,hi], [,[a,b]]) => [lo+a,hi+b], [0,0]);
const groups = plan.carousels;
const photoPath = pic => pic.src || 'assets/img/' + slug + '/' + pic.file;
const imgPath = pic => '../../' + photoPath(pic).replace(/^(\.\.\/)+|^\//g,'');
const gallery = key => groups[key] || groups[slug + '-' + key] || [];
const caption = pic => pic.captionTitle || pic.caption || pic.alt;
const image = (pic, cls = '') => {
  const style = cls === 'bimg' ? ' style="display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:12px"' : '';
  return '<img loading="lazy" class="' + cls + '"' + style + ' src="' + imgPath(pic) + '" alt="' + pic.alt.replaceAll('"','&quot;') + '">';
};
const D = [
  ['preview',null,'Pittsburgh to Palma via Newark','Leave Pittsburgh at noon','Take the 12:00 p.m. United departure from Pittsburgh and connect at Newark with 2h46 between flights. Have a meal before boarding the transatlantic leg and keep swim gear in the day bag.','First look at Mallorca',39.5696,2.6502,U.pmi],
  ['arrival',0,'Land in Mallorca and reach the sand','Groceries, lunch and a swim','Land at 6:15 a.m. Allow for passport control, bags and car pickup. Aim to reach Playa de Muro around 8:15–9:30 a.m. Drop bags if the host agrees. Have breakfast, then choose a gentle first swim or a rest when the room is ready.','Playa de Muro first swim',39.8109,3.1184,U.muro],
  ['llombards',0,'Cala Llombards and lunch in Santanyí','An early swim in a limestone cove, then a town lunch','Leave Muro around 7:30–8:00 a.m. Allow a little over an hour before parking. Swim from the sandy center if the flag allows, then leave around midday for lunch and a short walk in Santanyí. If the signed parking is full or swimming conditions are poor, use the S’Amarador alternative or head back to Muro.','Cala Llombards and Santanyí',39.3235,3.1350,U.llombards],
  ['alcudia',0,'Alcúdia walls, then a long afternoon at the beach','Two easy halves close to home','Walk one stretch of the medieval walls and pick up picnic food in the old town. Bring it back to the sandy shallows near the apartment. Wind from the north or east can make the bay choppy.','Walled Alcúdia and the bay',39.8539,3.1196,U.alcudia],
  ['soller',0,'Deià, the Sóller tram and Fornalutx','Two short village walks and lunch by the harbor','Leave Muro around 8 a.m. for the roughly hour-long drive to Deià before parking. Walk up to the church and its valley viewpoint. Continue to Sóller and take the tram to Port de Sóller for lunch and a short waterfront walk. Ride back for the car, then stop in Fornalutx for 45–60 minutes around Plaça d’Espanya before returning to Muro. Keep the port stop to lunch and a stroll so there is time for both villages.','Deià, Sóller and Fornalutx',39.797,2.697,U.soller],
  ['pollenca',0,'Formentor’s cliff lookout and beach, then Pollença','A viewpoint in the morning and time to swim','Drive to Port de Pollença and use the Formentor shuttle if the 2027 summer service is running. Stop at Mirador des Colomer, then continue to the beach for a swim if flags allow. Leave the lighthouse out of the main plan. Return to the car and give Pollença’s old town the late afternoon and dinner.','Mirador des Colomer and Formentor Beach',39.9289,3.1400,U.formentor],
  ['trapani',1,'Fly nonstop to Palermo and settle in Trapani','One regional flight, then dinner on foot','Leave Playa de Muro about 9:10 a.m. for fuel, rental return and easyJet bag drop. Land at 2:20 p.m. and allow time for bags, a second car and about 1h15 on the road. Aim to reach Trapani 4:30–5:30 p.m.','Trapani waterfront and old town',38.016,12.508,U.trapani],
  ['favignana',1,'Take the ferry ashore, ride and swim on Favignana','The island is the day','Walk to Trapani port and take a morning hydrofoil. Fit bikes before heading to Lido Burrone for sand and a picnic. Compare pedal-assist fit for both kids with regular kids’ bikes. Keep Cala Rossa as a dry viewpoint if its rocky entry is rough.','Favignana, Lido Burrone and the quarry coast',37.930,12.338,U.ferry],
  ['erice',1,'Cable car to Erice and a pastry stop','Choose the pastry lesson or the salt pans','Take the cable car if wind allows, wander the hill town and try a warm genovese. Give a hands-on lesson the morning if it works for both ages. For a different hands-on day, book the Marsala salt pans and leave Erice for late afternoon or another day.','Erice and the salt pans',38.039,12.587,U.erice],
  ['scopello',1,'Scopello’s sea stacks or the wide sand at San Vito','The spare Favignana day if the sea settles','Choose one coast plan. Take a short out-and-back from the south end of Zingaro only if the reserve confirms the trail is open. For an easy sand day, drive to San Vito instead. A rescheduled Favignana ferry takes priority.','Scopello, Zingaro and San Vito alternatives',38.071,12.818,U.zingaro],
  ['cefalu',2,'Drive to Cefalù and walk straight to the beach','Two nights, one full day on foot','Allow about 2h15 on the road plus a stop. Ask for luggage storage if you arrive before check-in. Walk the Lungomare, swim if the flag allows, then have dinner under the cathedral.','Cefalù from the sand and old harbor',38.0376,14.0186,U.cefalu],
  ['cefalu-day',2,'Cathedral, old harbor and one last sandy swim','A day to stay put','Climb the Rocca early only if it is open and everyone wants the walk. Otherwise start in the old town and walk to sand. After lunch, choose a long beach session or take the public steps to Caldura if it is calm.','Cefalù, the Rocca and Caldura',38.039,14.022,U.cefalu],
  ['farewell',null,'Palermo to Pittsburgh via Heathrow','Home Sunday evening','Leave Cefalù around 7:40–8:00 a.m. for about 1h30–1h45 on the road, fuel and rental return. Use the 12:05 p.m. Palermo departure. The 1h50 Heathrow connection gets to Pittsburgh at 7:25 p.m. on the dated listing.','Last look at Cefalù',38.037,14.019,U.pmo],
];
const colors = { mallorca:'#26796b', trapani:'#bd7046', cefalu:'#4f6b9b' };
const regions = Object.keys(colors);
const mapPoints = [
  H.point('Santanyí old town',39.3547,3.1287,'mallorca','town'),
  H.point('Palma de Mallorca Airport',39.5536,2.7278,'mallorca','flight'),
  H.point('Palermo Airport',38.1824,13.1000,'trapani','flight'),
  H.point('S’Albufera visitor centre',39.7957,3.1064,'mallorca','hike'),
  H.point('Deià old village',39.7485,2.6477,'mallorca','town'),
  H.point('Sóller tram station',39.7656,2.7150,'mallorca','town'),
  H.point('Fornalutx village',39.7823,2.7424,'mallorca','town'),
  H.point('Mirador des Colomer',39.9310,3.1124,'mallorca','hike'),
  H.point('Pollença old town',39.8776,3.0165,'mallorca','town'),
  H.point('San Vito Lo Capo',38.1774,12.7399,'trapani','beach'),
  H.point('Saline Ettore e Infersa',37.858,12.484,'trapani','town'),
  ...D.slice(1,-1).map(([key,b,,,,place,lat,lng]) =>
    H.point(key==='soller'?'Port de Sóller':key==='pollenca'?'Formentor Beach':place,
      lat,lng,regions[b],['arrival','llombards','pollenca','favignana','scopello','cefalu-day'].includes(key)?'beach':'town')),
];
const times = { preview:['PIT 12:00 PM → EWR (2h46) → PMI 6:15 AM next day', '12h15 elapsed'], trapani:['PMI 12:35 PM → PMO 2:20 PM', 'Nonstop · 1h45'], farewell:['PMO 12:05 PM → LHR (1h50) → PIT 7:25 PM','13h20 elapsed'] };
const alternatives = {
  preview: [
    ['Keep a through ticket if schedules change', 'If United moves the noon feeder and cuts the buffer, ask about an earlier protected Pittsburgh flight or use the alternate flight table.', review.routes[0].journeys[0].source],
  ],
  arrival: [
    ['Stay near the apartment', 'If check-in or the rental desk runs late, make lunch and a short beach walk the day.', U.muro],
    ['Palma Old Town instead of the first beach afternoon', 'Only if everyone slept and you can store the bags. Give La Seu and the old lanes the afternoon, then drive north for dinner.', 'https://catedraldemallorca.org/en/faqs/'],
  ],
  llombards: [
    ['S’Amarador and Mondragó instead of Cala Llombards', 'Use the marked public parking and walk to the sand. If the flags allow swimming, add the coastal path to Cala Mondragó. Keep Santanyí for lunch or give the park more time.', U.mondrago],
    ['Cala Figuera harbor and lunch in Santanyí', 'If swimming is off, take a short harbor walk in Cala Figuera and keep lunch in Santanyí before returning north.', 'https://www.spain.info/en/destination/cala-figuera/'],
  ],
  alcudia: [
    ['Platja d’Alcúdia after the walls', 'Stay near the port for lunch and a swim instead of going back to Muro. The shallow sand is similar, with more services along the waterfront.', 'https://www.illesbalears.travel/en/mallorca/beach-alcudia'],
    ['S’Albufera instead of the walls', 'Use the bird hides for a short morning on foot and keep the beach afternoon.', U.wetland],
  ],
  soller: [
    ['Sa Calobra and Torrent de Pareis instead of Sóller', 'The biggest scenery swap. Drive early if the family is comfortable with hairpins, then walk through the pedestrian tunnels to the gorge mouth and small pebble beach. Give it the day; save Formentor for a different morning.', 'https://www.illesbalears.travel/en/mallorca/cove-sa-calobra'],
    ['Drive straight to Port de Sóller', 'If the tram queue is long, drive to the harbor for lunch and keep the time for both village stops.', U.soller],
  ],
  pollenca: [
    ['Cala Molins instead of Formentor', 'The simplest swap if the shuttle timing is awkward. Go early to this small sandy cove at Cala Sant Vicenç, check the flag and keep dinner in Pollença.', U.pollenca],
    ['Cala Agulla for a bigger beach', 'Choose this if the flags and wind are better there. It has broader pine-backed sand and is about 32 minutes from Muro before parking. Check the signed parking and allow for a walk in.', 'https://www.majorque.org/en/beaches/cala-agulla/'],
    ['Cap de Formentor lighthouse', 'Add the final shuttle leg only if everyone still wants more scenery and the return schedule leaves time for the beach.', U.shuttle],
    ['Campanet when the coves are rough', 'Visit the caves and keep the Pollença stop for late afternoon. Alcúdia’s Sunday market is another easy land outing.', U.cave],
    ['S’Amarador and Mondragó for a southeast beach day', 'Choose this as a replacement for the whole north-coast day if the southeast coves are the priority. Allow about an hour each way before parking and walk between the two sandy beaches.', 'https://www.illesbalears.travel/en/mallorca/nature-park-mondrago'],
  ],
  trapani: [
    ['Short harbor walk after check-in', 'If the flight and car handoff run late, skip the sea walls and have dinner near the stay.', U.trapani],
  ],
  favignana: [
    ['Move Favignana to the spare day', 'Use Erice or a mainland beach today if crossings are canceled. Use a taxi on Favignana if the bikes do not fit.', U.ferry],
  ],
  erice: [
    ['Marsala’s working salt pans', 'Book the salt-farmer visit as the morning outing. Take Erice off the morning if that is the plan.', 'https://www.seisaline.it/en/pathways-to-the-mill/'],
  ],
  scopello: [
    ['San Vito for sand', 'Use San Vito if the reserve is closed, or give Favignana priority if the ferry day moved.', U.sanvito],
  ],
  cefalu: [
    ['Check in and keep the afternoon free', 'If the transfer runs late, walk to dinner and give the beach a fresh start tomorrow.', U.cefalu],
  ],
  'cefalu-day': [
    ['Main beach and old harbor', 'Keep the entire day on foot near town if the Rocca is too hot or the water at Caldura is rough.', U.cefalu],
    ['Caldura for a short cove swim', 'Swap the long sand session for the public steps to Caldura if the sea is settled and everyone wants a rockier setting.', 'https://www.cefalumadoniehimera.it/pois/spiaggia-caldura/'],
  ],
  farewell: [
    ['Ask British Airways about rebooking at the airport', 'If the Palermo flight changes, check the protected return with the airline before switching routes.', 'https://www.heathrow.com/content/heathrow/main/gb/en/connecting-flights.html'],
  ],
};
const muroTemperatures = 'https://seatemperatures.net/europe/spain/playa-de-muro-july-temperature/';
const trapaniTemperatures = 'https://seatemperature.info/july/trapani-water-temperature.html';
const cefaluTemperatures = 'https://seatemperature.com/regions/europe/italy/spiaggia-di-cefalu';
const newarkConnections = 'https://www.newarkairport.com/flights/connections-guide';
const heathrowConnections = 'https://www.heathrow.com/content/heathrow/main/gb/en/connecting-flights.html';
const pitFood = 'https://flypittsburgh.com/food-drinks/';
const pmiFood = 'https://www.aena.es/en/palma-de-mallorca/airport-services/shops-and-restaurants.html';
const calvino = link('Calvino', 'https://www.pizzeriacalvino1946.it/') + ' lists Margherita in Trapani’s old town.';
const cefaluEats = [
  link('Al Porticciolo', 'https://alporticciolo.it/en/menu.aspx') + ' lists pizza and fries near the old harbor.',
  link('Fermento', 'https://fermentocefalu.it/') + ' is another old-town pizza option.',
];
const muroWater = 'Early-July daily averages at Playa de Muro are about 77°F (25°C). Wind can make the open shallows choppy.';
const westWater = 'July sea averages near Trapani are around 78°F (25°C). Check the wind at the specific beach before setting up.';
const cefaluWater = 'The July sea average off Cefalù is about 78°F (25°C). North-coast wind can bring shore break even on a sunny day.';
const spotDetails = {
  preview: {
    map: ['Pittsburgh International Airport',40.4915,-80.2329],
    cost:'The outbound fare is in the flight budget. Check the airline cart for seats and checked bags.',
    climateLabel:'Overnight flight',
    climate:'Newark is a 2-hour 46-minute scheduled connection. Check the United app for the terminal and gate. Keep a light layer and bedtime gear in the under-seat bag.',
    save:'Eat before leaving Pittsburgh and pack a familiar snack for the first flight.',
    splurge:'Pay for adjacent seats on the long flight if the fare does not include the seating you want.',
    restos:[link('Pittsburgh airport dining',pitFood) + ' lists Chick-fil-A and Mineo’s Pizza after security.'],
    blogs:[{label:'Newark connection information',href:newarkConnections}],
  },
  arrival: {
    cost:'Public access to Playa de Muro is free. Budget separately for rental-car pickup, parking and optional lido shade.',
    climate:muroWater,
    save:'Drop bags and bring a grocery picnic to the public sand.',
    splurge:'Rent shade for the first afternoon so the kids can stay at the beach after lunch.',
    restos:[link('Can Tango',U.northFood) + ' lists children’s pizza, spaghetti and chicken nuggets.'],
    blogs:[{label:'Playa de Muro beach sectors',href:'https://www.majorque.org/en/beaches/platja-de-muro/'},{label:'Water temperatures for July 1–5',href:muroTemperatures}],
  },
  llombards: {
    cost:'The public beach is free. Bring water and shade. Check signed parking and budget separately for lunch in Santanyí.',
    climate:'July heat builds quickly on the narrow sand. The cove is sheltered in many conditions, though onshore swell can bring waves. Use the sandy middle and check the flag.',
    save:'Bring a picnic and spend the early hours on the sand before walking the old town.',
    splurge:'Book a shaded lunch table in Santanyí and leave the afternoon open.',
    restos:[link('Es Vinyet', 'https://www.mallorca.com/en/directory/business/restaurant-es-vinyet-santanyi-m11jilz0') + ' lists wood-fired pizza, pasta and takeaway.', link('Es Cantonet', 'https://www.es-cantonet.net/nuestra-carta/') + ' lists chicken croquettes and pasta. Check lunch hours.'],
    blogs:[{label:'Cove and approach',href:U.llombards},{label:'Parking and cove details',href:'https://www.majorque.org/en/beaches/cala-llombards/'},{label:'Mondragó park map',href:U.mondrago}],
  },
  alcudia: {
    cost:'The town walk and the public beach are free. Budget for any parking or seated lunch.',
    climate:'Palma Airport’s July high averages 88°F (31°C). Do the exposed walls early. ' + muroWater,
    save:'Walk a section of the walls and take a picnic back to the beach.',
    splurge:'Stop for Mallorcan lunch in the old town before the swim.',
    restos:[link('Can Costa', 'https://www.cancostaalcudia.com/en/') + ' serves Mallorcan dishes and advertises a children’s selection.',link('Pizzeria Roma', 'https://www.pizzeriaromasteakhouse.com/es/') + ' is a pizza option by the port.'],
    blogs:[{label:'Alcúdia’s old town and market',href:U.alcudia},{label:'Palma Airport climate normals',href:U.climate}],
  },
  soller: {
    cost:'The village strolls are free. Allow for parking and the tram. The 2026 tram fare was €10 one way per ticket. Confirm the family fare for 2027 before boarding.',
    climate:'Count on warm afternoons by the harbor. The tram can be standing room only during the summer rush.',
    save:'Keep the trip to the harbor and walk the waterfront.',
    splurge:'Take the historic tram and reserve a waterfront table for lunch.',
    restos:[link('Sirocco', 'https://siroccosoller.es/en/') + ' lists Margherita, pasta, burgers and a children’s menu.'],
    blogs:[{label:'Deià village and viewpoint',href:U.deia},{label:'Tram operator’s FAQ',href:U.soller},{label:'Fornalutx village walk',href:U.fornalutx}],
  },
  pollenca: {
    cost:'The viewpoint, public beach and Pollença street walk are free. Budget for the shuttle or parking and check 2027 fares.',
    climate:'The lookout is exposed to sun and wind. Check the flags at Formentor Beach before swimming and bring shade for the narrow sand.',
    save:'Take water and a picnic to Formentor. Eat dinner in Pollença after the beach.',
    splurge:'Buy Campanet cave tickets if the coast is rough, then eat in Pollença.',
    restos:[link('Trattoria y Pizzería Capitol', 'https://www.mallorca.com/en/directory/business/trattoria-y-pizzeria-capitol-pollenca-cbgwoyvo') + ' serves pizza and pasta in Pollença’s Plaça Major.',link('Restaurante Poli', 'https://www.mallorca.com/en/directory/business/restaurante-poli-cala-sant-vicenc') + ' serves thin-crust pizza if you switch to Cala Molins. Pack a familiar lunch for Formentor.'],
    blogs:[{label:'Formentor access rules',href:U.formentor},{label:'Bus 334 stops and service',href:U.shuttle},{label:'Campanet cave visits',href:U.cave}],
  },
  trapani: {
    cost:'The dated easyJet fare was $185 for four before extras. Both cars and fuel are in the trip budget. Walking the sea walls is free.',
    climate:'The sea walls are open to the wind. Use the old-town lanes if the waterfront is blustery.',
    save:'Compare the bag allowance before buying and get pizza near the apartment after parking.',
    splurge:'Pick a waterfront dinner table if you reach Trapani before the evening rush.',
    restos:[link('Palma Airport dining',pmiFood) + ' lists Burger King and other quick options before the flight.',calvino],
    blogs:[{label:'easyJet bag allowances',href:'https://www.easyjet.com/en/help/baggage/cabin-bags'},{label:'Trapani visitor guide',href:U.trapani}],
  },
  favignana: {
    cost:'Budget for four round-trip ferry fares plus bikes or an island taxi. Compare July rates and the entry fee before paying.',
    climate:'Nearby July sea averages are in the upper 70s °F. Lido Burrone has the sandy entry. Wind makes the rock exit at Cala Rossa harder.',
    save:'Bring a picnic from Trapani and choose regular bikes if they fit both kids.',
    splurge:'Reserve a shaded Lido Burrone setup or take a taxi when bike fit is uncertain.',
    restos:[link('Nautilus', 'https://www.ristorantenautilus.com/pizzeria') + ' lists Margherita. Check its lunch hours.',link('Lido Punta Burrone', 'https://www.lidopuntaburrone.it/bar-and-ristorante') + ' has a beach bar and restaurant. Pack sandwiches for a predictable option.'],
    blogs:[{label:'Ferry times and fares',href:U.ferry},{label:'Favignana beach and entry guide',href:'https://tuttofavignana.it/en/beaches'},{label:'Historical water temperatures',href:trapaniTemperatures}],
  },
  erice: {
    cost:'Erice’s lanes are free. The published cable-car tariff is €15 adult round trip, with a reduced fare through age 16. Book the salt-pan experience separately.',
    climate:'Erice can feel cooler and windier than Trapani. The lift can pause in strong wind, and the salt pans have little shade.',
    save:'Walk the lanes and share a pastry.',
    splurge:'Reserve a hands-on pastry session or the working salt-pan visit if the operator can take both children.',
    restos:[link('Maria Grammatico',U.westFood) + ' is the Erice pastry stop.',calvino],
    blogs:[{label:'Erice cable-car fares',href:'https://www.funiviaerice.it/it/page/tariffe'},{label:'Marsala salt-pan visits',href:'https://www.seisaline.it/en/pathways-to-the-mill/'}],
  },
  scopello: {
    cost:'Zingaro posts €5 standard admission. The private Tonnara has separate tickets. Public sand at San Vito is free, with parking and lidos extra.',
    climate:westWater + ' Zingaro’s coastal path has stretches without shade.',
    save:'Choose one public swim and bring lunch rather than paying for several stops.',
    splurge:'Reserve Tonnara entry for the view and rocky swim, or rent chairs and shade at sandy San Vito.',
    restos:[link('Al Capriccio', 'https://www.pizzeriapanineriaalcapriccio.it/menu') + ' lists Margherita and sandwiches in nearby Castellammare.', 'If you choose San Vito, bring a picnic to avoid a midday parking move.'],
    blogs:[{label:'Zingaro admission and trail access',href:'https://lnx.riservazingaro.it/informazioni/'},{label:'Scopello Tonnara tickets',href:'https://www.tonnaradiscopello.it/en/tickets/'},{label:'San Vito beach guide',href:U.sanvito}],
  },
  cefalu: {
    cost:'The old harbor and public sand are free. Keep late-day lido service and garage parking separate.',
    climate:cefaluWater,
    save:'Park once and use the public sand after dropping bags.',
    splurge:'Have a waterfront dinner after the transfer.',
    restos:cefaluEats,
    blogs:[{label:'Lungomare beach access',href:U.cefalu},{label:'Cefalù July water averages',href:cefaluTemperatures}],
  },
  'cefalu-day': {
    cost:'The public beach is free. The published La Rocca tariff totals €15 for this family with two adults and two kids aged 6–14. Check the entry rules before climbing.',
    climate:cefaluWater + ' La Rocca is exposed. Caldura’s pebble entry is an alternative on settled water.',
    save:'Start at the old harbor and walk farther along the free sand if the town end fills.',
    splurge:'Reserve lido shade for a long swim afternoon.',
    restos:cefaluEats,
    blogs:[{label:'La Rocca price and footwear rules',href:'https://www.visitcefalu.com/en/what-to-see/nature-and-landscape/la-rocca-park/'},{label:'Caldura cove and access',href:'https://www.cefalumadoniehimera.it/pois/spiaggia-caldura/'}],
  },
  farewell: {
    map: ['Palermo Airport rental return and terminals',38.1819,13.0993],
    cost:'The return fare is in the flight budget. Set aside fuel and any food at the two airports.',
    climateLabel:'Airport connection',
    climate:'Allow for a rental handoff at Palermo and a security check at Heathrow. The 1h50 connection includes the walk to the onward gate.',
    save:'Pack a breakfast or snack the night before and refill water after security.',
    splurge:'Buy a meal for the long leg if there’s time once you’ve found your Heathrow gate.',
    restos:[link('Pret at Heathrow', 'https://www.heathrow.com/at-the-airport/restaurants-a-z/pret-a-manger') + ' lists Terminal 5 sandwich options. Use the airside location near your gate.'],
    blogs:[{label:'Palermo Airport',href:U.pmo},{label:'Heathrow Flight Connections',href:heathrowConnections}],
  },
};
const days = D.map(([key,b,head,feel,note,place,lat,lng,url], i) => {
  const time = times[key];
  // Keep the existing day links stable when adding the extra Mallorca day.
  const id = key === 'llombards' ? 'day-llombards' : 'day' + (i > 2 ? i - 1 : i);
  const facts = [...(b === null ? [] : [H.fact('Sleep', bases[b][0])]), ...(time ? [H.fact('Flight', time[0]), H.fact('Elapsed', time[1])] : [])];
  const day = b === null ? H.travelDay(id,'Travel',dayLabel(i),head,feel,'See Air Travel.',facts,note)
    : H.day(id,'c'+(b+1),String(i),dayLabel(i),head,feel,'See the family budget.',facts,note,[]);
  day.alternatives = alternatives[key].map(([title,text,url]) => ({title,text,url}));
  let photos = gallery(key);
  if (!photos.length && b === null) photos = [plan.hero[i === 0 ? 0 : plan.hero.length - 1]];
  if (!photos.length) throw new Error('Missing photo group for ' + key);
  const { map, ...details } = spotDetails[key];
  const spot = H.mkSpot({
    name:place, carouselId:slug+'-'+key, lat,lng, climateLabel:'July conditions', ...details,
    images:photos.map(pic => ({src:imgPath(pic),href:imgPath(pic),alt:pic.alt,captionTitle:caption(pic),credit:pic.credit})),
  });
  spot.exploreHtml = link('Visitor information',url);
  if (map) spot.spotMapHtml = H.spotMap(...map);
  day.spots.push(spot);
  return day;
});
const scorecard = structuredClone(template.scorecard);
Object.assign(scorecard, {displayName:title,blurb:'Mallorca’s sandy north, Favignana by bike and two walk-to-the-beach nights in Cefalù',pto:{days:pto,nights:hotelNights}});
Object.assign(scorecard.axes,{budget:2,weather:3,fireRisk:3,swim:5,variety:5,ease:3,food:5,risk:3,nights:4,novelty:5,pto:3});
Object.assign(scorecard.facets,{maxConnections:1,swimTempF:[75,80],singleTicket:false});
Object.assign(scorecard.budget,{floorUsd:total[0],ceilUsd:total[1]});
scorecard.axes.budget = points.budgetScore(scorecard.budget,'low');
scorecard.totalBaked = Object.entries(scorecard.axes).reduce((sum,[axis,value]) => sum + value*scorecard.weightDefaults[axis],0);

const { headBody, navToMain } = H.sliceChrome(template.parts[0].html, title + ' — Summer 2027');
const hero = H.preview({kicker:'Spain + Italy · '+windowLabel,h1Main:title,h1Sub:'Playa de Muro, Favignana & Cefalù',
  lead:'Start on the sand at Playa de Muro, ride Sóller’s wooden tram down to the harbor, then pedal across Favignana to a swim. Finish with two nights in Cefalù, where a beach towel is all you need to leave the apartment.',
  stats:[[String(hotelNights),'nights'],[String(pto),'PTO days'],['3','bases'],['1','nonstop island hop']],
  split:[[55,'Water','s-water'],[30,'Towns','s-town'],[15,'Nature','s-nature']],
  images:plan.hero.map(pic => [imgPath(pic),pic.alt,caption(pic),''])});
const overview = section('overview','Overview','Five nights on Mallorca, six in western Sicily',
  '<div class="tldr"><b>June 29–July 11 · 11 hotel nights · 8 PTO days.</b> Fly United at noon with 2h46 in Newark and land in Palma at 6:15 a.m. June 30. Cross to Palermo nonstop, keep four Trapani nights for Favignana weather, and finish with a full beach-town day in Cefalù.</div>' +
  grid([['Playa de Muro · five nights',p('Start with Muro’s sand, an early Cala Llombards swim and Alcúdia’s walls. Pair the Sóller tram with the villages of Deià and Fornalutx. Finish with Formentor’s cliffs and beach, with Campanet’s caves ready for a windy day.')],
    ['Trapani · four nights',p('Make Favignana the main event, then choose Erice, a salt-pan outing and one day with space for San Vito or Scopello.')],
    ['Cefalù · two nights',p('Park the car. Walk between the sand, cathedral and dinner. Give the last full day to whatever the kids want more of.')]]));
const why = section('why-this-trip','The family trade','Two islands worth getting off the plane for',grid([
  ['Why this over Venice or Malta',p('Both kids can pick how much beach they want every day. Mallorca’s sand, old walls and mountain tram make a complete land-based stay before the Sicilian beaches. Favignana is a destination the ferry takes you to.')],
  ['What it costs in vacation time',p('Two rental pickups and the July 5 flight consume most of one day. Sicily West gives you more room to repeat a favorite swim and costs less to transport four people.')],
  ['Why use these dates',p('Leave in June after the home commitment and fly Mallorca to Palermo nonstop. The selected timing reaches north Mallorca before lunch and avoids a rush to get back to Pittsburgh before June 24.')],
]));
const stays = section('stays','Where we stay','Three bases and two lodging moves',grid(bases.map(([name,n,window,range,note,lead,url,detail],i) =>
  [name+' · '+n+' nights',image(plan.bases[i],'bimg')+H.prow('Dates',window)+H.prow('Target per night',band(range))+p(note)+p(link(lead,url)+' · '+detail)])));
const calendar = H.calendarGrid({window:[2027,6,29,7,11], intro:'July 5 is a paid holiday. Time blocks show the pace in local time. Exact flight times are in Air Travel.',
  tripDays:D.map(([key,,head],i) => {
    const date = dayDate(i);
    const blocks = key==='llombards' ? [
      {act:'water',start:8,end:12,label:'Cala Llombards swim'},
      {act:'town',start:12,end:15,label:'Lunch and a short stroll in Santanyí'},
    ] : key==='soller' ? [
      {act:'town',start:8,end:11,label:'Drive to Deià and walk the old village'},
      {act:'town',start:11,end:15,label:'Sóller tram and lunch at the port'},
      {act:'town',start:15,end:18,label:'Fornalutx and drive back to Muro'},
    ] : key==='pollenca' ? [
      {act:'water',start:9,end:15,label:'Mirador des Colomer and Formentor Beach'},
      {act:'town',start:16,end:20,label:'Pollença old town and dinner'},
    ] : [{act:times[key]?'air':key==='cefalu'?'car':key==='erice'?'town':'water',start:key==='preview'?12:9,end:key==='preview'?22:17,label:head}];
    return {date:[date.getUTCMonth()+1,date.getUTCDate()],blocks};
  })});
const map = load(template.parts[2].html)('#map').first();
map.find('h2').text('From Mallorca’s north shore to Cefalù');
map.find('.mapbtns button').not('[data-region="all"]').remove();
for (const [key,name] of [['mallorca','Mallorca'],['trapani','Trapani and Favignana'],['cefalu','Cefalù']]) map.find('.mapbtns button[data-region="all"]').before('<button data-region="'+key+'"><span class="sw" style="background:'+colors[key]+'"></span>'+name+'</button>');
const air = section('air-travel','Air Travel','The June departure that makes both islands work',
  p('The selected flights were displayed for two adults and children aged 13 and 8 on '+flights.observed+'. Times are local. Price includes the displayed fare for four and excludes any unverified bag or seat charge.') +
  grid(flights.options[0].legs.map(({title,detail,url,price}) => [title,p(detail)+p(link('Recheck the dated search for four',url)+' · '+fmt(price))]))+
  p('<b>Displayed total for four · '+fmt(paidFlight)+'.</b> Buy each long-haul direction as a protected through itinerary. The easyJet flight is a separate booking with five nights on Mallorca and six in Sicily as buffers. Reprice the long-haul legs together as a multi-city booking before buying the three tickets.')+
  H.table(['Dates','Nights / PTO','Fare for four','What changes'],flights.options.map(option => [option.window,option.nights+' / '+option.pto,fmt(option.fare),option.trade+' '+option.legs.map((leg,i)=>link(['Outbound','Island hop','Home'][i],leg.url)).join(' · ')])));
const ground = section('getting-around','Getting Around','Two cars, one short hop and one ferry day',grid([
  ['Mallorca · Palma Airport to Playa de Muro',H.prow('Driving after pickup','45–60 min')+p('Choose an automatic wagon or midsize SUV with enough trunk room. Confirm that four carry-ons and four backpacks fit in the trunk with the rear seats up. Use that same standard at both airport pickups. A32 serves the north coast if using a bus for part of the stay.')+p(link('Airport transport',U.pmi))],
  ['Palermo to Trapani and the Egadi Islands',H.prow('Airport drive','About 1h15')+p('Collect a second automatic wagon or midsize SUV that fits the same luggage. Park it in Trapani for Favignana day. Liberty Lines hydrofoils usually take about 30–40 minutes each way. Check the morning and afternoon timetable and sea notices.')+p(link('Liberty Lines timetables',U.ferry))],
  ['Trapani to Cefalù to Palermo Airport',H.prow('Trapani to Cefalù','About 2h15')+H.prow('Cefalù to PMO','About 1h30–1h45')+p('Avoid restricted streets. Confirm a legal unload spot and a garage that is open early on the last morning.')],
]));
const health = section('health-check','Plan health-check','The days that need a backup',grid([
  ['Check Zingaro access and flight tickets',p('Recheck the through itineraries and reserve closure notices. Use San Vito when the reserve closes and safe sea and road conditions allow it.')+p(link('Reserve information',U.zingaro))],
  ['North wind and July heat',p('Use the flags to decide whether to swim at Formentor. Check the shuttle before leaving Muro. Campanet works on a rough day.')+p(link('AEMET Palma Airport normals',U.climate))],
  ['Favignana sailings',p('Make July 6 the first shot and keep July 8 open. If crossings stop, make it an Erice or mainland beach day.')+p(link('Operator service',U.ferry))],
  ['June commitment and PTO',p('June 29 leaves the three required days at home clear. With July 5 paid, the PTO days are June 29–July 2 and July 6–9.')],
]));
const timing = section('timing','Best time','The useful June and July windows',H.table(['Dates','Nights','PTO','Comparison'],flights.options.map(option => [option.window,option.nights,option.pto,option.trade])));
const budget = section('budget','Family budget','Cash allowance for four',H.table(['Item','Family of four','Basis'],costs.map(([label,cost,detail]) => [label,band(cost),detail])));
const totals = section('totals','Total Trip Cost','Grand total',H.table(['Category','Family of four'],[...costs.map(([label,cost])=>[label,band(cost)]),['Grand total',band(total)]],'budget-tbl grand'));
const tips = section('tips','Travel Tips','Give arrival and beach days room',grid([
  ['Luggage before check-in',p('Ask for early bag storage at each property and confirm bedroom AC and a legal parking approach. Keep swimsuits and snacks in one bag.')],
  ['Bike fit before ferry day',p('Send the shop both heights and ask for motor-assist sizes and the minimum ages in writing. Have 20- and 24-inch pedal bikes and helmets as the fallback.')],
  ['Give Marsala a reason to be on the plan',p('Add Marsala for a booked working salt-pan visit. The town is optional when Trapani, Erice and another beach are already on the route.')],
]));
const social = section('social','Local guidance','What to use from firsthand accounts',grid([
  ['The north coast on a family trip',p('The family video shows the broad Muro sand and pairs it with Alcúdia and Formentor.')+p('<strong>For this trip.</strong> Walk out to the main beach more than once. Use Formentor as the scenic outing when the sea and shuttle fit.')+p(link('Family video of Muro and Alcúdia','https://www.youtube.com/watch?v=5NqnP0lPQGs'))],
  ['An e-bike on Favignana',p('A parent on the rental listing describes a 20-inch pedal-assist fit for their 10-year-old.')+p('<strong>For this trip.</strong> Ask Isidoro to confirm the 8-year-old’s fit, and reserve a regular pedal bike if needed.')+p(link('Isidoro’s firsthand rental review','https://www.lokki.rent/it/punto-noleggio/noleggioisidoro/default#:~:text=mia%20figlia%20di%2010%20anni'))],
  ['A quieter swim in Cefalù',p('Visitors single out the pebble cove at Caldura as a break from the town strand.')+p('<strong>For this trip.</strong> Try the cove when the water is calm. Use the main sand when a rocky exit would make swimming harder.')+p(link('Cefalù beach discussion','https://www.reddit.com/r/sicily/comments/1m5celg/secludedquieter_swimming_spots_in_cefalu/'))],
]));
const balance = section('balance','Day math','Room to repeat the good beach',H.table(['Activity','Share of sightseeing and leisure time'],[['Water and beach','About 55%'],['Towns and food','About 30%'],['Nature, tram and viewpoints','About 15%']]));
const status = section('status','Settled & Open','What to price before booking',grid([
  ['Selected',p(windowLabel+'. Five nights on the north shore, four in Trapani, two in Cefalù. July 5 nonstop regional flight.')],
  ['Still open',p('Check all four seats, baggage and fare rules, both automatics and three refundable stays. Keep the ferry, Scopello and Erice cable car flexible until closer to travel.')],
]));
write('main',{
  slug,title:title+' — Summer 2027',lang:'en',countries:['spain','italy'],recommended:true,mapPoints,mapColors:colors,scorecard,
  hasPhotoGuide:true,hasFoodGuide:true,packingTags:template.packingTags,
  overrides:{packing:['Swim shoes for Cala Rossa or Caldura, shade for unserviced beaches and a small picnic bag for Favignana.','Bring closed shoes for Campanet caves, Zingaro and the Rocca.']},
  itinerary:{...template.itinerary,labelHtml:H.sectionLabel('Day by day','From Playa de Muro to Cefalù',windowLabel),days},
  parts:[{t:'raw',html:headBody+hero+navToMain+overview+why+stays+calendar},{t:'itinerary'},
    {t:'raw',html:map.toString()+air+ground},{t:'entry'},{t:'raw',html:health+timing},{t:'todo'},
    {t:'raw',html:budget+totals+tips},{t:'packing'},{t:'photoGuide'},{t:'foodGuide'},
    {t:'raw',html:social+balance+status+'<footer><p>Mallorca + Western Sicily · December 2026 research</p></footer>'},
    template.parts.find(part=>part.t==='lib'),{t:'raw',html:H.mapScripts(template.parts.at(-1).html,mapPoints,colors)}],
  preDepartureTodos:{...template.preDepartureTodos,blocks:[
    {when:'Before booking',title:'Price all three flights and both cars',items:['Compare multi-city pricing with the documented one-ways. Check baggage, seats, through-ticket protection and the Heathrow connection.','Get refundable lodging quotes for all three bases with real beds and sleeping-area AC.']},
    {when:'One to two months out',title:'Confirm family gear and timings',items:['Send both bike heights to Isidoro. Ask the hosts about early bags, legal loading and Sunday parking access.','Confirm adults and kids’ passport and entry rules for Spain and Italy.']},
    {when:'In the final week',title:'Check alerts and choose the flexible days',items:['Check July 4 Formentor road access and the 334 shuttle timetable.','Check sea flags, ferry disruption and reserve status. Swap July 6 and 8 if that gives Favignana a calmer morning.']},
  ]},
});

const photoSpots = [
  ['arrival','Playa de Muro’s sand and piers','Work low beside Pont dels Anglesos. The shore curves toward Alcúdia, so leave room for the bay in the frame.','First light for a quiet pier. Later, use the changing light across the shallows.',U.muro],
  ['llombards','Cala Llombards and Santanyí','Frame the cove from the public sand or a signed viewpoint. In town, look for shutters and warm stone around the central square.','Early morning at the cove. Look for shade in the town lanes around lunch.',U.llombards],
  ['alcudia','The walled town of Alcúdia','Follow the walls and find a lane where the light reaches the stone. Work from street level after the walk.','Morning before the beach, or early evening before dinner.',U.alcudia],
  ['soller','Sóller and Port de Sóller','Photograph the tram from the street, then walk the bay for boats and mountain ridges in the same frame.','Morning in the town. Later light at the port if you can stay for dinner.',U.soller],
  ['pollenca','Formentor and Mirador des Colomer','Use the marked lookout path to frame the sea stack, then work from the public sand at Formentor Beach for a view from water level.','Go early for space on the landing and at the beach.',U.formentor],
  ['trapani','Trapani’s harbor and sea walls','Start along Mura di Tramontana. Look back toward town where the ramparts and coast curve together.','Golden hour on the north shore. Blue hour if the family is still out after dinner.',U.trapani],
  ['favignana','Favignana and Lido Burrone','Use the public shore at Lido Burrone for shallow-water views. Keep to dry rock for the Cala Rossa quarry ledges.','Earlier for open space on the sand. Later overhead light brings out the quarry coast’s colors.',U.ferry],
  ['erice','Erice and the working salt pans','Photograph the stone lanes in Erice. If choosing the salt-pan outing, keep to the permitted paths near the mill.','Side light for stone detail. Late light for reflections on the pans.',U.erice],
  ['scopello','Scopello, Zingaro and San Vito alternatives','Frame the Faraglioni from above the tonnara. Use the open reserve trail only if access is confirmed. San Vito is a separate sand-day option.','Before the heat on the trail. Check the sea before approaching rocks.',U.zingaro],
  ['cefalu','Cefalù old harbor and town beach','Shoot from the dry harbor approach or frame the town from farther down the public strand. For Caldura, use the public path.','Early for the harbor. Later light can bring out the town and Rocca above the beach.',U.cefalu],
];
const photoHtml = photoSpots.map(([key,name,standing,light,url]) => {
  const mapNames = {
    arrival:'Pont dels Anglesos, Playa de Muro',llombards:'Cala Llombards, Mallorca', alcudia:'Muralles d’Alcúdia',soller:'Port de Sóller',pollenca:'Mirador des Colomer, Mallorca',trapani:'Mura di Tramontana, Trapani',favignana:'Lido Burrone, Favignana',erice:'Porta Trapani, Erice',scopello:'Tonnara di Scopello',cefalu:'Porto Vecchio, Cefalù',
  };
  const tags = {arrival:'playademuro',llombards:'calallombards',alcudia:'alcudia',soller:'portdesoller',pollenca:'formentor',trapani:'trapani',favignana:'favignana',erice:'erice',scopello:'scopello',cefalu:'cefalu'};
  const query = encodeURIComponent(mapNames[key]);
  return '<article class="pg-spot"><div class="pg-spot-head"><h3>'+name+'</h3></div><div class="pg-gallery photo-reference-gallery">'+
    gallery(key).slice(0,1).map(pic=>'<figure class="pg-gitem photo-reference-figure">'+link(image(pic,'pg-img').replace('<img ', '<img data-guide-transfer '),imgPath(pic))+'</figure>').join('')+
    '</div><div class="pg-reference-notes"><div class="pg-grid"><section><h4>Where to stand</h4>'+p(standing)+'</section><section><h4>Best light</h4>'+p(light)+'</section><section><h4>Access</h4>'+p(link('Visitor information',url))+'</section></div></div>'+
    '<aside class="pg-meta-side"><div class="pg-map-embed">'+'<a class="pg-map" href="https://www.google.com/maps/search/?api=1&amp;query='+query+'" target="_blank" rel="noopener noreferrer">Open in Maps</a><iframe loading="lazy" title="Map of '+name+'" src="https://www.google.com/maps/embed?origin=mfe&amp;pb=!1m3!2m1!1s'+query+'!6i13"></iframe></div><div class="pg-inspiration-links"><h4>Pro Inspiration Searches</h4>'+
    link('Google Images','https://www.google.com/search?tbm=isch&q='+query)+link('Instagram','https://www.instagram.com/explore/tags/'+tags[key]+'/')+link('500px','https://500px.com/search?q='+query+'&type=photos')+link('Flickr','https://www.flickr.com/search/?text='+query)+'</div></aside></article>';
}).join('');
write('photoGuide',{html:section('photo-guide','Photography','Photographer Guide',
  '<link rel="stylesheet" href="../../assets/css/photo-guide.css?v=20261202"><details class="photo-detail-guide"><summary><strong>Photo spots, light and viewpoints</strong></summary><div class="photo-guide-body">'+photoHtml+'</div></details>')});
const meals = [
  ['Playa de Muro','Can Tango','Use the kids’ menu or order a familiar meal after a big beach afternoon.',U.northFood],
  ['Alcúdia','Can Costa','Try tumbet, arròs brut or roast lamb. The restaurant advertises a separate kids’ selection.','https://www.cancostaalcudia.com/en/'],
  ['Mallorca','Alcúdia picnic','Bring fruit, bread and a simple sandwich from town. Save an ice cream for Port de Sóller.',U.alcudia],
  ['Trapani','Old town dinner','Try the local busiate with pesto on the side. Keep bread or a simple pizza available for the kids.',U.trapani],
  ['Erice','Maria Grammatico','Try warm genovesi with custard or choose a simpler cookie before getting back on the cable car.',U.westFood],
  ['Favignana','Harbor picnic','Bring bread, fruit and water before heading out on the bikes. Keep lunch simple on the beach.',U.ferry],
  ['Cefalù','Kalapinta','Choose plain Margherita and gelato after the beach. Check the restaurant’s opening hours.',U.cefaluFood],
];
const foodStyle = load(west('foodGuide').html)('style').first().html();
write('foodGuide',{html:section('food-guide','Food Guide','What to eat in each base',
  '<style>'+foodStyle+'</style><details class="fg-wrap"><summary><span class="fg-sum-txt"><strong>Family meals, picnic stops and pizza</strong></span></summary><div class="fg-body">'+
  H.table(['Base','Where','What works'],meals.map(([base,name,detail,source])=>[base,link(name,source),detail]))+'</div></details>')});
const experience = (title,place,description,family,visit,dayId,fit) => ({ title,place,description,family,visit,dayId,fit,traveler:{label:'Visitor information',url:visit} });
const prior = west('experienceGuide').experiences;
const carry = (start,dayId,fit) => ({ ...prior.find(item=>item.title.startsWith(start)), dayId,fit });
write('experienceGuide',{
  intro:'The tram, caves, bird hides, bike rides and working salt pans give both children a reason to go beyond the beach.',
  experiences:[
    experience('Find birds at S’Albufera’s hides','Can Bateman · Playa de Muro','Pick up a free permit at the visitor centre and choose the short Sa Roca spur. Look for wetland birds from a hide.','Bring binoculars, water and sun hats. The spur is about 760 m from the visitor centre on the published map.',U.wetland,'day2','Alcúdia day · replace part of the morning'),
    experience('Ride the wooden tram to Port de Sóller','Sóller railway · Tramuntana','Buy the standalone town-to-port tram when you arrive in Sóller. Have lunch and take a short waterfront walk before riding back for the car.','Expect summer queues. Keep the port stop short enough to leave time for the last village, Fornalutx.',U.soller,'day3','Tramuntana day · after Deià and before Fornalutx'),
    experience('Walk through Campanet’s limestone caves','Coves de Campanet · northern Mallorca','The roughly 500 m self-guided cave route takes about 40 minutes. Use it as a full morning alongside a snack and a stop in Pollença.','Use shoes with grip and check ticket timing. The cited 2026 prices came to €60 for the four ages, before changes.','https://covesdecampanet.com/en/visit','day4','Cove day · swap in if sea or wind is poor'),
    experience('Fit a 24-inch pedal-assist bike on Mallorca','Bike Hire Mallorca · hotel delivery by quote','The operator lists a Specialized Turbo Levo SL Kids with a 125–145 cm rider-height guide and helmet. Cristobal offers a Cube kids’ e-bike for 135–145 cm and a 20-inch regular bike.','For the 8-year-old, confirm actual height and written age acceptance. Ask about a small adult frame for the 13-year-old if taller than 145 cm. Confirm delivery to your exact stay and choose a short local route away from busy roads.','https://bikehiremallorca.com/bikes/specialized-turbo-levo-sl-kids/','day2','North-coast day · an optional short ride'),
    carry('Ride from Favignana','day6','Favignana day · ferry, bikes and a sandy swim'),
    carry('Make Erice pastries','day7','Erice day · ask for a class that fits both ages'),
    carry('Pull on boots','day7','Marsala salt pans · a hands-on alternative to the Erice morning'),
    carry('Take the public steps','day10','Cefalù day · a calm-water alternative to the main sand'),
  ].map(item=>item.title.startsWith('Fit a 24') ? {...item,traveler:{label:'Cristobal children’s rental range',url:'https://rentabike-cristobal.com/en/category/rent-a-junior-bike/'}} : item),
});

const observed = '2026-12-04';
const sourceFile = 'src/_data/shared/evidenceSources.json';
const sources = read(sourceFile);
const sourceDefinitions = {
  'mallorca-sicily-flight-pmi':['June 29 Pittsburgh to Mallorca, four travelers',flights.options[0].legs[0].url,'Google Flights','observed-quote'],
  'mallorca-sicily-flight-hop':['July 5 Palma to Palermo, four travelers',flights.options[0].legs[1].url,'Google Flights','observed-quote'],
  'mallorca-sicily-flight-pit':['July 11 Palermo to Pittsburgh, four travelers',flights.options[0].legs[2].url,'Google Flights','observed-quote'],
  'mallorca-airport-normal':['Palma Airport climatological normals',U.climate,'AEMET','official'],
  'mallorca-sea-normal':['NOAA-derived Mallorca monthly sea temperatures','https://wettermallorca.com/en/sea-temperature/','Wetter Mallorca','historical-dataset'],
  'mallorca-north-beaches':['Muro beach characteristics','https://www.illesbalears.travel/en/mallorca/beach-muro','Illes Balears tourism','official'],
  'mallorca-airport-transfer':['Palma Airport ground transport',U.pmi,'Mallorca Airport Guide','secondary'],
  'mallorca-forest-alert':['Balearic forest-fire alerts','https://www.illesbalears.cat/sites/xarxaforestal/es/alertafoc/','Government of the Balearic Islands','official'],
  'mallorca-north-family-food':['Can Tango menu near Playa de Muro',U.northFood,'Can Tango via Mallorca Tourist Guide','operator'],
};
for (const [id,[label,url,publisher,tier]] of Object.entries(sourceDefinitions)) sources[id] = { label,url,publisher,tier,scope:label+'. Date-specific quotes and conditions can change.' };
save(sourceFile,sources);
const oldFact = id => west('evidence').facts.find(item=>item.id===id);
const fact = (id,category,value,sourceLocators,confidence='medium',proxyStatus='derived',expiresAt='2027-01-03') => ({
  id,category,value,sourceLocators,sourceRefs:Object.keys(sourceLocators),confidence,proxyStatus,
  claimType:proxyStatus==='derived'?'derived':'proxy',verifiedAt:observed,expiresAt,
});
const tripLocators = {'internal-itinerary':'Daily Sleep rows June 30–July 10 and the itemized cash table.','decision-profile':'July 5 observed paid holiday and home in Pittsburgh June 24–26.'};
const routeLocators = Object.fromEntries(flights.options[0].legs.map((leg,i)=>[['mallorca-sicily-flight-pmi','mallorca-sicily-flight-hop','mallorca-sicily-flight-pit'][i],leg.detail+' Displayed fare for four: '+fmt(leg.price)+'.']));
const evidence = {
  schemaVersion:1,slug,reviewedAt:observed,
  evidenceBasis:'Dated listings for four on each of the three flight journeys, official airport and visitor information, dated lodging leads and historical climate.',
  confidenceBasis:'Flight listings match exact travel dates. Tickets, airline baggage totals, rental and lodging totals remain open.',
  metrics:{childActivityFit:{age13:'fits',age8:'fits'},airHours:22.73,airElapsedHours:27.333,connectionHours:4.6,groundHours:8.9,timeZones:6,baseMoves:2,longestTransferHours:2.25,fallbackDays:3},
  facts:[
    fact('budget-band','budget',{lowUsd:total[0],highUsd:total[1],paymentBasis:'cash'},{...tripLocators,...routeLocators},'low'),
    fact('trip-window','dates',{depart:dates[0],return:dates[1],hotelNights,ptoDays:pto,independenceDayObserved:'2027-07-05'},tripLocators,'high','derived',null),
    fact('climate-proxy','climate',{palmaJuneDailyHighF:83,palmaJulyDailyHighF:88},{'mallorca-airport-normal':'June and July station monthly normals, 28.1°C and 31.2°C average daily maxima.',...oldFact('climate-proxy').sourceLocators},'medium','current-proxy','2027-05-01'),
    fact('wildfire-exposure','wildfire',{score:3,level:'Moderate',chanceBand:'July fire and closure exposure on both islands',outcome:'Regional planning baseline. Use alerts and actual road or access notices for both islands.'},{...oldFact('wildfire-exposure').sourceLocators,'mallorca-forest-alert':'Live regional fire alert level and preventive action. Not a route-specific forecast.'},'medium','current-proxy','2027-05-01'),
    fact('swim-conditions','swim',{temperatureF:[75,80],hasSwim:true,scheduledSwimDays:7},{'mallorca-north-beaches':'Official Muro beach description and shallow sand.','mallorca-sea-normal':'July monthly open-sea proxy off Alcúdia Bay 25.5°C, around 78°F. Early July and individual beaches can vary.',...oldFact('swim-conditions').sourceLocators},'medium','current-proxy','2027-05-01'),
    fact('itinerary-structure','itinerary',{hotelNights,nights:hotelNights,bases:3,baseMoves:2,components:bases.map(([name,n])=>name+' · '+n+' nights')},tripLocators,'high','derived',null),
    fact('operational-load','logistics',{bases:3,baseMoves:2,internalFlights:1,rentalCars:2,maxConnections:1,singleTicket:false,longestTransferHours:2.25},{...routeLocators,'mallorca-airport-transfer':'Ground options for reaching the north coast.','internal-itinerary':'Two rental pickups, with a day ferry only for Favignana.'},'medium','current-proxy'),
    fact('family-food-coverage','food',{plainFoodRequired:true,coveredBases:bases.map(([name])=>name)},{'mallorca-north-family-food':'Can Tango menu lists child-size and plain dishes.','internal-itinerary':'Pizza and grocery or picnic choices at all three bases.',...oldFact('family-food-coverage').sourceLocators}),
    fact('route-readiness','route',{status:'current-proxy',maxConnections:1,singleTicket:false,exact2027FlightsVerified:true,protectionVerified:false,
      selectedFlightPlan:flights.options[0].legs.map(leg=>leg.detail),bookingGate:'Reprice all three bookings and confirm bags, seats and protection for each direction.'},routeLocators,'medium','current-proxy'),
    fact('visited-overlap','novelty',{score:5,overlap:[]},{'decision-profile':'Mallorca and western Sicily are outside the recorded visited-place list.'},'high','derived',null),
  ],
  axes:{},
};
const axisReasons = {
  budget:['budget-band','Itemized cash allowance combines the dated fares with two rentals and three lodging leads.'],
  weather:['climate-proxy','July beach weather, with shade and earlier activity starts for 88°F normal Palma afternoons.'],
  fireRisk:['wildfire-exposure','Some July exposure. Flexible trails and a walkable shore give alternatives if access changes.'],
  swim:['swim-conditions','Warm sea, repeated walks to sandy swimming, and enough time to shift Favignana.'],
  variety:['itinerary-structure','Wetland, mountain tram, cove, cable car, pastry or salt pans, island bikes and old towns.'],
  ease:['operational-load','Simple first arrival, one regional flight, two car hires and two lodging moves.'],
  food:['family-food-coverage','Mallorcan and Sicilian meals, with plain foods, groceries and familiar options in each base.'],
  risk:['route-readiness','Dated routings and multi-night buffers. Baggage, protection and exact regional operation need rechecking.'],
  nights:['trip-window','Eleven hotel nights meet the rubric’s 4/5 score.'],
  novelty:['visited-overlap','Both islands are outside the family’s recorded region list.'],
  pto:['trip-window','Eight scheduled weekdays after allowing July 5 as a paid holiday.'],
};
for (const [axis,[id,rationale]] of Object.entries(axisReasons)) evidence.axes[axis] = {score:scorecard.axes[axis],rationale,evidence:[id]};
const confidence = deriveEvidenceConfidence(evidence,read('tools/scorecard.manifest.json'));
evidence.overallConfidence=confidence.overall;
for (const [axis,grade] of Object.entries(confidence.axes)) evidence.axes[axis].confidence=grade;
write('evidence',evidence);
const canonicalId = 'mallorca-west-jun29-jul11';
write('variants',{schemaVersion:1,slug,canonicalId,variants:[{
  id:canonicalId,canonical:true,status:'documented-needs-live-quotes',label:'Playa de Muro 5, Trapani 4, Cefalù 2 · June 29–July 11',
  nights:hotelNights,ptoDays:pto,budget:{lowUsd:total[0],expectedUsd:null,highUsd:total[1],distribution:'planning-band',chanceUnderPreferredMax:null},
  removedExperiences:[],notes:'Eight PTO days with July 5 paid. Dated one-stop international flights and a nonstop regional hop. Needs live baggage, lodging and rental quotes.',
  confidence:'low',claimType:'derived',sourceRefs:Object.keys(tripLocators),sourceLocators:tripLocators,
}],alternateStatus:'not-needed',alternateNotes:'July 10 return and July 6 island-hop alternatives are in Alternate dates with their flight links and connection times.'});
