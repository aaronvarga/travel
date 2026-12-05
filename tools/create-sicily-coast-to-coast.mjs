import fs from 'node:fs';
import { load } from 'cheerio';
import * as H from '../.codex/skills/travel-itinerary/scripts/itinerary-helpers.mjs';
import { deriveEvidenceConfidence } from './lib/evidence-confidence.mjs';

const slug = 'sicily-coast-to-coast';
const dir = `src/_data/${slug}`;
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const write = (path, value) => fs.writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const west = read('src/_data/sicily-west/main.json');
const east = read('src/_data/sicily/main.json');
const photos = read(`assets/img/${slug}/_photo-plan.json`);
const flightReview = read(`${dir}/flightReview.json`);
const title = 'Sicily Coast to Coast · Favignana, Taormina & Cefalù — June 2027';
const fullName = 'Sicily Coast to Coast';
const cutoff = 'The family must be in Pittsburgh for all of June 24–26.';
const bases = [
  ['Castellammare del Golfo', 2, 'June 9–11', [190, 280], 'castellammare', 'Harbor dinners and a short arrival drive. Confirm a morning bag drop.'],
  ['Trapani', 4, 'June 11–15', [180, 260], 'trapani', 'Walk to the Egadi boats and dinner. Reserve a legal parking spot.'],
  ['Giardini Naxos', 4, 'June 15–19', [220, 310], 'naxos', 'Look near the beach with a short walk to dinner and easy parking.'],
  ['Cefalù', 3, 'June 19–22', [220, 310], 'cefaluArrival', 'Stay near the old-town end of the sandy beach with legal parking.'],
];
const spotSources = Object.fromEntries([...west.itinerary.days, ...east.itinerary.days].flatMap(day => day.spots).map(spot => [spot.carouselId, spot]));
const choices = [
  ['arrival', 'west-flight-out', 'Pittsburgh → Newark → Palermo', 'Overnight to Sicily', 'Keep both United segments together.', null, [['Flight', 'PIT 1:15 PM → Newark → Palermo 7:15 AM June 9'], ['Layover', '1h36 in Newark']]],
  ['castellammare', 'west-gulf', 'Land in Palermo and settle by the harbor', 'Short drive after the red-eye', 'Collect the car after passport control and bags. Ask about morning luggage drop. Keep the day to the harbor, lunch and an optional dip.', 0, [['Drive', 'About 35–45 min after rental pickup']]],
  ['scopello', 'west-zingaro', 'Scopello and a clear-water cove', 'An easy swim or a short trail', 'Take the south-gate walk to Cala Capreria if access and sea conditions suit. Guidaloca gives you a shorter walk to the water. Have lunch in Scopello.', 0, [['Swim', 'Guidaloca or Cala Capreria'], ['Trail', 'About 1.4 km each way to the first cove']]],
  ['trapani', 'west-trapani', 'Castellammare → Trapani', 'Walk the sea walls after check-in', 'Park near lodging and walk the historic center. Check tomorrow’s ferry before dinner.', 1, [['Drive', 'About 45 min']]],
  ['favignana', 'west-favignana', 'Favignana and Lido Burrone', 'Give the island the first calm day', 'Cross as foot passengers and use most swim time at the sandy beach. Cala Rossa is a viewpoint unless access and conditions suit your group. Swap to June 13 or 14 if needed.', 1, [['Ferry', 'About 30–45 min each way'], ['Flex days', 'June 13 or 14']]],
  ['sanVito', 'west-san-vito', 'A sandy day at San Vito Lo Capo', 'Unpack the picnic and stay awhile', 'Go early for sand and an easy entry. San Giuliano saves driving if everyone wants a late start.', 1, [['Drive', 'About 45–55 min each way']]],
  ['erice', 'west-erice', 'Erice, salt pans or the spare ferry day', 'Keep the day flexible', 'Go up for the lanes and pastries if skies are clear. Choose a swim or salt-pan sunset later. Use this whole day for Favignana if the earlier crossings were rough.', 1, [['Ride', 'Erice cable car if operating']]],
  ['naxos', 'west-naxos', 'Trapani → Giardini Naxos', 'The biggest driving day', 'Start after breakfast and take a real lunch break. Give the rest of the day to check-in, a seafront walk and a swim if there is time.', 2, [['Drive', 'Budget about 4h45 on the road before a break']]],
  ['taormina', 'west-taormina', 'Taormina old town and Isola Bella', 'Hilltop views and a pebble cove', 'Walk the upper town early. Ride down to Mazzarò if the cable car runs, then choose Isola Bella or go back to Naxos for sand.', 2, [['Swim', 'Isola Bella if calm. Naxos for an easier entry.']]],
  ['ortigia', 'sicily-ss-ortigia', 'Ortigia market and waterfront', 'A southeast day without moving apartments', 'Use legal parking near the island entrance. Walk from the market to Piazza Duomo and along the sea walls. Return to Naxos before dinner or trade this day for more time by the water.', 2, [['Drive', 'About 1h45 each way']]],
  ['etna', 'west-etna', 'Naxos beach or Etna', 'Choose the beach by default', 'Keep this as a swim day unless visibility, access and energy all favor Etna. If going up, start with the lower craters and make the cable car optional.', 2, [['Etna if chosen', 'About 75–90 min each way to Rifugio Sapienza']]],
  ['cefaluArrival', 'west-cefalu-arrival', 'Giardini Naxos → Cefalù', 'Finish at the sandy beach', 'Take the north-coast road via Messina. Check in, park and walk to the sand or harbor.', 3, [['Drive', 'About 2½–3½ hours plus stops']]],
  ['cefalu', 'west-cefalu', 'Cefalù beach and old harbor', 'A full day without the car', 'Walk the old lanes in the morning and leave most of the day for the sandy lido.', 3, [['Swim', 'Lungomare Giardina']]],
  ['cefaluRocca', 'sicily-rocca', 'Cefalù at your own pace', 'One more full swim day', 'Climb La Rocca early if the family wants the view and the path is open. Leave most of the day for the beach, pool or old-town gelato.', 3, [['Plan', 'Optional La Rocca, then the beach']]],
  ['departure', 'west-flight-home', 'Cefalù → Palermo Airport → Pittsburgh', 'Midday departure from Palermo', 'Leave around 7:30 AM and allow for fuel, the rental return and exit passport control. Keep both British Airways legs on one ticket.', null, [['Drive', 'About 1h20–1h45 before rental return'], ['Flight', 'PMO 12:15 PM → Heathrow → PIT 7:25 PM'], ['Layover', '1h40 at Heathrow']]],
];
const sleep = [0, 0, 0, 0];
const days = choices.map(([topic, origin, heading, feel, note, base, facts], index) => {
  const date = new Intl.DateTimeFormat('en-US', {weekday:'short', month:'short', day:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(2027,5,index+8)));
  const details = facts.map(([label, value]) => H.fact(label, value));
  if (base !== null) details.unshift(H.fact('Sleep', `${bases[base][0]} · night ${++sleep[base]} of ${bases[base][1]}`));
  const day = base === null ? H.travelDay(`day${index}`, 'Travel', date, heading, feel, 'Included in the family budget.', details, note)
    : H.day(`day${index}`, `c${base+1}`, String(index), date, heading, feel, 'Included in the family budget.', details, note, []);
  const spot = structuredClone(spotSources[origin]);
  spot.carouselId = `coast-${topic}`;
  spot.images = photos.carousels[topic].map(({file, captionTitle, credit}, index) => {
    const src = file.startsWith('assets/') ? `../../${file}` : `../../assets/img/${slug}/${file}`;
    return {captionTitle, credit, alt:photos.alts[topic][index], src, href:src};
  });
  for (const key of Object.keys(spot)) {
    if (key !== 'images' && typeof spot[key] === 'string') spot[key] = spot[key]
      .replace('Move the crossing to June 18 or 19 if June 17 is rough.', 'Move the crossing to June 13 or 14 if June 12 is rough.')
      .replace('Swap the two days if June 11 has better conditions for Etna.', 'Use the Naxos beach if mountain access is restricted.')
      .replace('after the flight', 'after the drive');
  }
  if (topic === 'arrival' || topic === 'departure') {
    spot.name = topic === 'arrival' ? 'A first look at the coast' : 'A last look at the coast';
    spot.rawAfterCarousel = '<p class="note">Scenes from stops on the Sicily route.</p>';
  }
  day.spots.push(spot);
  return day;
});
const money = amount => '$' + amount.toLocaleString('en-US');
const band = ([lo, hi]) => `${money(lo)}–${money(hi)}`;
const costs = [
  ['Flights for four', flightReview.budget, 'Basic booking-options fares at the low end. The upper figure reflects the observed Economy and Standard fares with checked bags. Check current totals before paying.'],
  ['Lodging for 13 nights', bases.reduce(([lo,hi],[,n,,[low,high]]) => [lo+n*low,hi+n*high],[0,0]), 'Targets for apartments with AC and real beds for four.'],
  ['Rental, fuel, tolls and parking', [950,1420], 'Automatic rental allowance, Palermo pickup and return.'],
  ['Meals and groceries', [1500,2130], 'Groceries, beach picnics and dinners.'],
  ['Ferry, beach gear and outings', [240,620], 'Favignana and paid shade. Upper end allows optional cable cars.'],
  ['Seats, local taxes and contingency', [400,750], 'Seat selection and other local expenses.'],
];
const total = costs.reduce(([lo,hi],[,[low,high]])=>[lo+low,hi+high],[0,0]);
const scorecard = structuredClone(west.scorecard);
Object.assign(scorecard, {displayName:fullName, blurb:'Favignana, Taormina, Ortigia and Cefalù with a short drive after landing', pto:{days:10,nights:13}});
Object.assign(scorecard.axes, {budget:1,nights:5,pto:1});
Object.assign(scorecard.budget, {floorUsd:total[0],ceilUsd:total[1]});
scorecard.totalBaked = Object.entries(scorecard.axes).reduce((sum,[key, score])=>sum+score*scorecard.weightDefaults[key],0);

const section = (id, eyebrow, title, body, subtitle='') => `<section id="${id}" class="divider">${H.sectionLabel(eyebrow,title,subtitle)}${body}</section>`;
const p = value => `<p>${value}</p>`;
const link = (text,url) => `<a href="${url.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const grid = cards => `<div class="plan-grid">${cards.map(([name,body])=>H.card(name,body)).join('')}</div>`;
const pick = topic => days[choices.findIndex(row=>row[0]===topic)].spots[0].images[0];
const {headBody,navToMain} = H.sliceChrome(west.parts[0].html,title);
const hero = H.preview({kicker:'Sicily · June 8–22, 2027',h1Main:fullName,h1Sub:'Favignana, Taormina & Cefalù',lead:'Land in Palermo and start by the harbor. Spend four nights near Favignana, four on the east coast and finish on the sands of Cefalù.',stats:[['13','Nights in Sicily'],['4','Nights in Trapani'],['10','PTO days'],[band(total),'Family planning band']],split:[[60,'Beaches & swimming','water'],[25,'Old towns','town'],[15,'Nature','nature']],images:['favignana','castellammare','cefalu','taormina','scopello','ortigia','etna'].map(topic=>{const photo=pick(topic);return [photo.src,'June 2027',photo.captionTitle,photo.alt];})});
const overview = section('overview',fullName,'Start gently and swim on both coasts',`<div class="tldr" data-audit-rank="0"><b>${fullName} · ${scorecard.totalBaked}/55.</b> Thirteen hotel nights and four bases. Family planning band ${band(total)}.</div>` + grid([
  ['After the overnight flight',p('Drive 35–45 minutes to Castellammare. Ask for an early bag drop and leave the rest of arrival day open.')],
  ['One long move in the middle',p('Allow about 4h45 from Trapani to Giardini Naxos before stops. Keep everything after arrival flexible.')],
  ['Two flexible swim windows',p('Favignana can move within the Trapani stay. Finish with two full days at Cefalù before flying out of Palermo.')],
]));
const why = section('why-this-trip','Route highlights','What makes both coasts worth it',grid([
  ['West',p('Favignana for the island swim, San Vito Lo Capo for sand and Scopello for small coves.')],
  ['East',p('Taormina’s views, Isola Bella’s pebble spit and Ortigia’s market. Etna is optional.')],
  ['North',p('Cefalù gives you a sandy beach and an old town on foot before the return.')],
]));
const stays = section('stays','Where we stay','Four bases from harbor to beach',grid(bases.map(([name,nights,dates,range,topic,note])=>{const photo=pick(topic);return [`${name} · ${nights} nights`,`<img class="bimg" style="width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;display:block" src="${photo.src}" alt="${photo.alt.replaceAll('"','&quot;')}" loading="lazy">`+H.prow(dates,`${band(range)} per night`)+p(note)];})), 'Family price targets. Confirm all-in quotes, parking and sleeping-area AC.');
const calendar = H.calendarGrid({window:[2027,6,8,6,22],intro:'Blocks are planning windows. See Air Travel for local flight clocks. Favignana can move June 12–14.',tripDays:choices.map(([topic,,heading],i)=>({date:[6,i+8],blocks:[{act:[0,14].includes(i)?'air':[1,3,7,11].includes(i)?'car':['taormina','ortigia','trapani'].includes(topic)?'town':'water',start:i===0?13:9,end:i===0?23:i===14?20:i===7?16:17,label:heading}]}))});
const mapTemplate = load(west.parts[2].html);
const map = mapTemplate('#map').first();
map.find('h2').text('Castellammare to Cefalù via both coasts');
map.find('.mapbtns button[data-region="all"]').before('<button data-region="ortigia"><span class="sw" style="background:#82606b"></span>Ortigia</button>');
const mapPoints = [...west.mapPoints,H.point('Ortigia · Piazza Duomo',37.0595,15.2932,'ortigia','town')];
const mapColors = {...west.mapColors,ortigia:'#82606b'};
const air = section('air-travel','Air travel','Palermo both ways, one connection each way',grid([
  ['United outbound · June 8',H.prow('Pittsburgh → Newark','1:15 PM → 2:49 PM')+H.prow('Layover','1h36')+H.prow('Newark → Palermo','4:25 PM → 7:15 AM June 9')+p(link('Reopen the selected outbound search',flightReview.outboundUrl))],
  ['British Airways home · June 22',H.prow('Palermo → Heathrow','12:15 PM → 2:30 PM')+H.prow('Layover','1h40 · Terminal 5 connection')+H.prow('Heathrow → Pittsburgh','4:10 PM → 7:25 PM')+p(link('Reopen the selected return search',flightReview.returnUrl))],
  ['Family price and booking',H.prow('Earlier basic fare for four',money(flightReview.budget[0]))+p(flightReview.priceNote)],
])+`<details id="flight-alternatives" class="verification-log"><summary>Compare the other flight plans</summary>${p(flightReview.intro)}${H.table(['Departure','Return','Nights','What the check found'],flightReview.rows.map(([out,back,nights,note,url])=>[out,back,nights,note+(url?' '+link('Search',url):'')]))}${p(flightReview.coverage)}</details>`, 'Two separate bookings with both connecting legs together in each direction. All times are local.');
const flightGrid = `<details class="verification-log"><summary>See the full date and gateway sweep</summary>${H.table(['Date','Route','Eligible one-stop listings for four'],flightReview.oneways.map(row=>[row.date,row.route,p(link('Reopen search',row.url))+(row.options.length ? row.options.map(p).join('') : p('No eligible listing appeared or this search did not resolve.'))]))}</details>`;
const ground = section('getting-around','Getting around','One rental and one island day',grid([
  ['Palermo rental',H.prow('Pickup','Palermo Airport June 9')+H.prow('Return','Palermo Airport June 22')+p('Choose an automatic wagon or midsize SUV with enough trunk room. Confirm that four carry-ons and four backpacks fit in the trunk with the rear seats up. Confirm pickup hours, legal parking and the car return directions.')],
  ['Main island drives',H.prow('Palermo airport → Castellammare','35–45 min')+H.prow('Castellammare → Trapani','45 min')+H.prow('Trapani → Giardini Naxos','About 4h45 before stops')+H.prow('Giardini Naxos → Cefalù','2½–3½ hours')+H.prow('Cefalù → Palermo airport','1h20–1h45 plus car return')],
  ['Favignana ferry',H.prow('Trapani ↔ Favignana','30–45 minutes each way')+p(link('Liberty Lines schedules','https://www.libertylines.it/en/fare-timetable/')+' · Leave the rental in Trapani. The island can move to June 13 or 14.')],
]));
const health = section('health-check','Plan health-check','Weather and access choices',grid([
  ['Favignana',p('Keep June 13 and 14 as swap days. Check winds, ferry notices and beach flags. Start the swim at sandy Lido Burrone.')],
  ['Zingaro',p('Check the reserve’s current trail and fire notices. Guidaloca or Playa keeps swimming easy if the trail closes.')],
  ['Etna',p('Keep the beach as the default. Visit the lower paths only if authorities allow access and weather is favorable. Both flights use Palermo.')],
]));
const timing = section('timing','Best time','June 8–22 gives you 13 nights',p('Allow ten PTO days if Friday, June 18 is an observed holiday at work. June 23 stays free in Pittsburgh. '+cutoff)+p('Historical June sea temperatures around 72°F give a planning reference. Wind and local beach flags govern the actual swim.'));
const budget = section('budget','Family budget','Cash allowances for four',H.table(['Line item','Low–high','Basis'],costs.map(([label,range,basis])=>[label,band(range),basis])));
const totals = section('totals','All-in estimate','Grand total for the trip',H.table(['Category','Family of four'],[...costs.map(([label,range])=>[label,band(range)]),['Grand total',band(total)]],'budget-tbl grand'));
const tips = section('tips','Practical details','Keep the beach days simple',grid([
  ['Car and luggage',p('Ask the first host about morning bag drop. Confirm parking outside each old-town restricted zone.')],
  ['Lunch and shade',p('Keep water, shade and a picnic handy, especially on Favignana and at Zingaro.')],
  ['Sea and rock',p('Use water shoes at the pebble coves. Walk to the Cala Rossa viewpoint and make Lido Burrone the primary island swim.')],
]));
const social = section('social','Traveler and local tips','What families found useful',p('Families who visited Favignana favored Lido Burrone’s sandy shallows. Guidaloca is the shorter cove outing when the Zingaro walk feels like too much. Check the reports below for the details.'));
const balance = section('balance','Trip balance','Swimming and old towns',H.table(['Priority','Planning mix'],[['Water','About 60%'],['Old towns','About 25%'],['Nature','About 15%']]));
const status = section('status','Status','What to check before paying',grid([
  ['Chosen plan',p('June 8–22. Palermo both ways. Thirteen nights across four bases.')],
  ['Booking checks',p('Reprice both four-person through directions with bags and seats. Confirm refundable apartments, a rental quote, ferry days and reserve access.')],
]));
const main = {
  ...west, slug, title, mapPoints, mapColors, scorecard,
  itinerary:{...west.itinerary,labelHtml:H.sectionLabel('Day by day','From the Egadi Islands to the Ionian coast','Two nights in Castellammare, four in Trapani, four in Giardini Naxos and three in Cefalù.'),days},
  parts:[
    {t:'raw',html:headBody+hero+navToMain+overview+why+stays+calendar},{t:'itinerary'},
    {t:'raw',html:map.toString()+air.replace('</section>',flightGrid+'</section>')+ground},{t:'entry'},{t:'raw',html:health+timing},{t:'todo'},
    {t:'raw',html:budget+totals+tips},{t:'packing'},{t:'photoGuide'},{t:'foodGuide'},
    {t:'raw',html:social+balance+status+'<footer><p>Sicily Coast to Coast · December 2026 research</p></footer>'},
    west.parts.find(part=>part.t==='lib'),{t:'raw',html:H.mapScripts(west.parts.at(-1).html,mapPoints,mapColors)},
  ],
  preDepartureTodos:{...west.preDepartureTodos,blocks:[
    {when:'Before buying flights',title:'Price the two directions for four',items:['June 8 outbound from PIT and June 22 return from Palermo. Confirm checked bags and seat costs.',cutoff]},
    {when:'After the family picks a route',title:'Hold the four bases',items:['Confirm parking, AC, bed layout and luggage drop at Castellammare.','Check rental pickup and return windows at Palermo Airport.']},
    {when:'Closer to the trip',title:'Confirm crossings and access',items:['Check Favignana sailings for June 12 and both swap days.','Check Zingaro trail access, local wildfire notices and Etna access if visiting.']},
  ]},
};
const evidence = read('src/_data/sicily-west/evidence.json');
const sources = read('src/_data/shared/evidenceSources.json');
const outboundSource = 'coast-to-coast-outbound';
const returnSource = 'coast-to-coast-return';
const driveSource = 'coast-to-coast-trapani-naxos';
sources[outboundSource] = {label:'June 8 Pittsburgh to Palermo',url:flightReview.outboundUrl,publisher:'Google Flights',tier:'secondary',scope:'Selected flight schedule and four-person booking options'};
sources[returnSource] = {label:'June 22 Palermo to Pittsburgh',url:flightReview.returnUrl,publisher:'Google Flights',tier:'secondary',scope:'Selected flight schedule and four-person listing snapshot'};
sources[driveSource] = {label:'Trapani to Giardini Naxos',url:'https://www.rome2rio.com/s/Trapani/Giardini-Naxos',publisher:'Rome2Rio',tier:'secondary',scope:'Estimated route and travel time by car'};
Object.assign(evidence,{slug,evidenceBasis:'Dated four-person flight listings plus historical regional weather, local operators and route estimates. Costs outside flights are planning allowances.',reviewedAt:flightReview.asOf});
const fact = id => evidence.facts.find(f=>f.id===id);
const patch = (id, value) => Object.assign(fact(id).value,value);
patch('budget-band',{lowUsd:total[0],highUsd:total[1]});
fact('trip-window').sourceLocators['decision-profile'] = 'Sicily Coast to Coast dates and the June 24–26 Pittsburgh commitment.';
patch('trip-window',{depart:'2027-06-08',return:'2027-06-22',hotelNights:13,ptoDays:10});
patch('itinerary-structure',{hotelNights:13,bases:bases.map(([name,nights])=>({name,nights})),etnaDates:[18],favignanaDates:[12,13,14]});
patch('operational-load',{longestTransferHours:4.75});
fact('operational-load').sourceLocators = {[driveSource]:'Road routing estimates 4h45 before stops.', 'west-sicily-drive-west':'Castellammare to Trapani, about 45 minutes.'};
fact('operational-load').sourceRefs = Object.keys(fact('operational-load').sourceLocators);
const route = fact('route-readiness');
route.verifiedAt = flightReview.asOf;
route.value = {...route.value,homeArrivalDate:'2027-06-22',homeArrival:'2027-06-22T19:25:00-04:00',listedFamilyFareUsd:flightReview.budget[0],quoteStage:flightReview.priceNote,selectedFlightPlan:['June 8 · PIT 1:15 PM → Newark (1h36) → Palermo 7:15 AM June 9.','June 22 · Palermo 12:15 PM → Heathrow (1h40) → PIT 7:25 PM.'],bookingGate:'Book each direction as a through itinerary. Recheck fare and seats for four before paying.'};
route.sourceLocators = {[outboundSource]:'June 8 United via Newark, 1h36 connection.',[returnSource]:'June 22 British Airways via Heathrow, 1h40 connection.'};
route.sourceRefs = Object.keys(route.sourceLocators);
fact('budget-band').sourceLocators = {'internal-itinerary':'Budget categories and allowances.',...route.sourceLocators};
fact('budget-band').sourceRefs = Object.keys(fact('budget-band').sourceLocators);
evidence.facts = evidence.facts.filter(f=>f.id!=='travel-tuesday-airfare-2026-12-01');
for (const [axis,score] of Object.entries(scorecard.axes)) evidence.axes[axis].score = score;
Object.assign(evidence.axes.budget,{rationale:'Thirteen nights and a four-person long-haul fare put the top of the planning band above the preferred ceiling.'});
Object.assign(evidence.axes.ease,{rationale:'One rental and a short first drive. Three lodging moves include a 4h45 cross-island drive.'});
Object.assign(evidence.axes.variety,{rationale:'Egadi island swims, Taormina and Ortigia, Cefalù and an optional Etna outing.'});
Object.assign(evidence.axes.risk,{rationale:'Palermo arrival and departure avoid relying on Catania during ash disruptions. June 23 is the home buffer.'});
Object.assign(evidence.axes.nights,{rationale:'Thirteen nights in Sicily.'});
Object.assign(evidence.axes.pto,{rationale:'Ten PTO days assuming the June 18 observed holiday applies.'});
Object.assign(evidence.metrics,{airHours:21.9,connectionHours:3.27,airElapsedHours:25.17,groundHours:14,longestTransferHours:4.75});
const confidences = deriveEvidenceConfidence(evidence,read('tools/scorecard.manifest.json'));
evidence.overallConfidence=confidences.overall;
for (const [axis,confidence] of Object.entries(confidences.axes)) evidence.axes[axis].confidence=confidence;

const variants = read('src/_data/sicily-west/variants.json');
const canonicalId = 'coast-to-coast-jun8-22';
Object.assign(variants,{slug,canonicalId,alternateNotes:'See Air Travel and the family decision section for the nearby dates and other routes.'});
Object.assign(variants.variants[0],{id:canonicalId,label:'Castellammare 2, Trapani 4, Giardini Naxos 4, Cefalù 3 · June 8–22',nights:13,ptoDays:10,notes:'Short arrival drive, one longer mid-trip drive. Etna is optional.',budget:{...variants.variants[0].budget,lowUsd:total[0],highUsd:total[1]}});
write(`${dir}/main.json`,main);
write(`${dir}/evidence.json`,evidence);
write(`${dir}/variants.json`,variants);
write('src/_data/shared/evidenceSources.json',sources);
