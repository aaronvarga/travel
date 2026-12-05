import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {ptoDays} from '../composer/estimate-scorecard.mjs';
import {load} from 'cheerio';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const main=read('src/_data/sicily/main.json');
test('creation cannot overwrite the reviewed canonical Sicily record',()=>{
 const path='src/_data/sicily/main.json',before=fs.readFileSync(path,'utf8');
 const result=spawnSync(process.execPath,['tools/create-sicily.mjs'],{encoding:'utf8'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/Sicily already exists/);
 assert.equal(fs.readFileSync(path,'utf8'),before);
});
test('full Sicily plan starts in Ortigia and reaches home June 20',()=>{
 const sleeps=main.itinerary.days.flatMap(d=>d.facts.filter(f=>f.label==='Sleep').map(f=>f.valueHtml));
 for(const [name,nights] of [['Ortigia',4],['Naxos',4],['Cefalù',3]])assert.equal(sleeps.filter(s=>s.includes(name)).length,nights);
 assert.match(sleeps[0],/Ortigia/);
 assert.match(sleeps.at(-1),/Cefalù/);
 assert.equal(main.itinerary.days.length,13);
 assert.equal(main.itinerary.days.at(-1).heading,'Cefalù → Palermo Airport → Pittsburgh');
 assert.equal(main.scorecard.pto.days,ptoDays('2027-06-08','2027-06-20')+1);
 assert.deepEqual(read('src/_data/decisionProfile.json').tripWindows.sicily,['2027-06-08','2027-06-20']);
 const evidence=read('src/_data/sicily/evidence.json');
 const route=evidence.facts.find(f=>f.category==='route').value;
  assert.equal(route.exact2027FlightsVerified,true);
  assert.equal(route.status,'confirmed');
 const variants=read('src/_data/sicily/variants.json');
 const variant=variants.variants.find(v=>v.id===variants.canonicalId);
 assert.equal(variant.nights,11);assert.equal(variant.budget.lowUsd,main.scorecard.budget.floorUsd);
 const imgs=main.itinerary.days.flatMap(d=>d.spots||[]).flatMap(s=>s.images);
 assert.equal(new Set(imgs.map(im=>im.src)).size,imgs.length);
 for(const im of imgs){assert.ok(im.src.startsWith('../../assets/img/sicily/'));assert.ok(fs.existsSync(im.src.slice(6)));}
});

test('Sicily uses the standard transport panel with every timed travel stage',()=>{
  const document=load(main.parts.map(part=>part.html||'').join(''));
  const section=document('#getting-around');
  assert.equal(section.find('.tt-panel').length,1);
  assert.equal(section.find('.tt-meter .tt-bar').length,1);
  assert.equal(section.find('.tt-panel .pcard').length,4);
  assert.equal(section.find('.seg[data-mode="air"]').length,4);
  assert.equal(section.find('.seg[data-mode="wait"]').length,2);
  assert.equal(section.find('.seg[data-mode="road"]').length,1);
  const segments=section.find('.tt-bar .seg');
  assert.equal(segments.length,7);
  assert.equal(segments.toArray().reduce((total,element)=>total+Number(document(element).attr('data-minutes')),0),2540);
  for(const element of segments.toArray()){
    assert.equal(document(element).attr('tabindex'),'0');
    assert.ok(document(element).attr('title').length>20);
  }
  assert.match(section.text(),/25h20 flights and connections/);
  assert.match(section.text(),/Palermo Airport June 20/);
});

test('Sicily preserves the historical checkout and displays both Palermo fares',()=>{
  const audit=read('src/_data/sicily/flightAudit.json');
  assert.equal(audit.passengers.total,4);
  assert.equal(audit.passengers.adultFares,3);
  assert.equal(audit.passengers.childFares,1);
  assert.equal(audit.singleAirlineCheckoutVerified,true);
  assert.equal(audit.fare.verifiedAtAirlineCheckout,true);
  assert.equal(audit.ticketed,false);
  assert.equal(audit.fare.totalUsd,6097.66);
  assert.equal(audit.fare.baseFareUsd+audit.fare.taxesAndFeesUsd,audit.fare.totalUsd);
  assert.equal(audit.fare.firstCheckedBagPerPersonIncluded,true);
  assert.ok(fs.existsSync(audit.checkoutEvidenceImage));
  assert.equal(audit.outbound.connectionMinutes,64);
  assert.equal(audit.rejectedOutbound.airportChange,'LHR to LGW');
  for(const direction of [audit.outbound,audit.inbound]){
    for(const flight of direction.flights){
      assert.equal((new Date(flight.arrivesAt)-new Date(flight.departsAt))/60000,flight.durationMinutes);
    }
    const [first,last]=direction.flights;
    assert.equal((new Date(last.departsAt)-new Date(first.arrivesAt))/60000,direction.connectionMinutes);
    assert.equal((new Date(last.arrivesAt)-new Date(first.departsAt))/60000,direction.elapsedMinutes);
    assert.equal(direction.airportChange,false);
  }
  assert.equal(audit.inbound.flights.at(-1).arrivesAt,'2027-06-23T17:44:00-04:00');
  assert.equal(read('src/_data/decisionProfile.json').routeReadiness.sicily,'confirmed');
  const evidence=read('src/_data/sicily/evidence.json');
  const route=evidence.facts.find(fact=>fact.id==='route-readiness').value;
  assert.equal(route.listedFamilyFareUsd,6492);
  assert.equal(route.protectionVerified,false);
  assert.equal(route.homeArrival,'2027-06-20T19:25:00-04:00');
  assert.equal(evidence.flightAudit.historical,true);
  assert.equal(evidence.flightAudit.expiresAt,audit.expiresAt);
  const document=load(main.parts.map(part=>part.html||'').join(''));
  const air=document('#air-travel').text();
  assert.match(air,/1h36/);
  assert.match(air,/1h50/);
  assert.match(air,/\$6,492/);
  assert.match(air,/\$7,157/);
  assert.doesNotMatch(air,/Exact flights · unknown|No usable exact-date canonical fare was found/);
  const calendar=document('#calendar').text();
  assert.match(calendar,/PIT 1:15 PM → EWR/);
  assert.match(calendar,/PMO 12:05 PM → LHR → PIT 7:25 PM/);
  assert.match(calendar,/PMO 7:15 AM/);
  assert.equal(document('#calendar .ev').toArray().filter(element=>document(element).text().includes('travel buffer')).length,3);
});

test('Malta swims lead into Trapani and Cefalù with no Catania flight',()=>{
  const slug='sicily-malta';
  const trip=read(`src/_data/${slug}/main.json`);
  const {tripWindows}=read('src/_data/decisionProfile.json');
  assert.deepEqual(tripWindows[slug],['2027-06-09','2027-06-20']);
  assert.deepEqual(trip.scorecard.pto,{days:7,nights:10});
  const sleeps=trip.itinerary.days.flatMap(day=>day.facts.filter(fact=>fact.label==='Sleep').map(fact=>fact.valueHtml));
  assert.deepEqual(sleeps,[
    ...[1,2,3,4,5].map(n=>`Mellieħa · night ${n} of 5`),
    ...[1,2,3].map(n=>`Trapani · night ${n} of 3`),
    ...[1,2].map(n=>`Cefalù · night ${n} of 2`)
  ]);
  const route=read(`src/_data/${slug}/evidence.json`).facts.find(fact=>fact.id==='route-readiness').value;
  assert.equal(route.homeArrival,'2027-06-20T19:25:00-04:00');
  assert.equal(route.listedFamilyFareUsd,6230);
  assert.match(route.selectedFlightPlan[0],/PIT.*JFK.*MLA.*3h39/);
  assert.match(route.selectedFlightPlan[1],/June 15.*MLA.*TPS.*nonstop/);
  assert.match(route.selectedFlightPlan[2],/PMO.*LHR.*PIT.*1h50/);
  assert.doesNotMatch(route.selectedFlightPlan.join(' '),/CTA/);
  const $=load(fs.readFileSync(`locations/${slug}/index.html`,'utf8'));
  const maltaCase=$('#family-case-heading').closest('article').text();
  assert.match(maltaCase,/Għadira.*Three Cities.*Esplora/);
  assert.match(maltaCase,/Comino can be optional/);
  assert.match($('#calendar').text(),/MLA 12:35 PM → TPS 1:30 PM/);
  assert.match($('#calendar').text(),/Il-Kalanka swim.*Birgu and Fort St Angelo/s);
  assert.match($('#calendar-day-cards').text(),/12p–2pMarsaxlokk harbor.*2p–4pBirgu and Fort St Angelo/s);
  assert.equal($('#kids-favorites a').first().attr('href'),'#day7');
  assert.match($('#day3').text(),/Blue Lagoon/);
  assert.match($('#day4 h3').text(),/Il-Kalanka.*Marsaxlokk/);
  assert.match($('#day5 h3').text(),/cannon.*Birgu/);
  assert.match($('#day7').text(),/Favignana/);
  for (const section of ['tradeoffs','photo-guide','food-guide','instagram']) assert.equal($('#'+section).length,1,section);
  assert.match($('#tradeoffs').text(),/3h39 at JFK.*Ortigia.*Gozo.*Palermo.*6\/20\/2027/s);
  const dayPhotos=trip.itinerary.days.map(day=>day.spots.flatMap(spot=>spot.images.map(image=>image.src)));
  assert.equal(dayPhotos.length,12);
  assert.ok(dayPhotos.every(images=>images.length>=4));
  assert.equal(new Set(dayPhotos.flat()).size,dayPhotos.flat().length);
  assert.ok(new Set(dayPhotos.slice(0,6).flat()).size>=36);
  const heroPhotos=$('.pvcar .track img').map((_,image)=>image.attribs.src).get();
  assert.equal(heroPhotos.length,1);
  assert.equal(heroPhotos.length,new Set(heroPhotos).size);
  assert.match(heroPhotos[0],/malta_water_comino_cave_swim/);
});

test('Venice and Sicily keeps Venice, three coastal bases and Palermo flights',()=>{
  const slug='venice-sicily';
  const trip=read(`src/_data/${slug}/main.json`);
  const sleeps=trip.itinerary.days.flatMap(day=>day.facts.filter(fact=>fact.label==='Sleep').map(fact=>fact.valueHtml));
  assert.equal(sleeps.length,11);
  assert.deepEqual(sleeps.slice(0,3),[1,2,3].map(n=>`Venice · night ${n} of 3`));
  assert.deepEqual(sleeps.slice(3,5),[1,2].map(n=>`Cefalù · night ${n} of 2`));
  assert.deepEqual(sleeps.slice(5,7),[1,2].map(n=>`Castellammare del Golfo · night ${n} of 2`));
  assert.deepEqual(sleeps.slice(-4),[1,2,3,4].map(n=>`Trapani · night ${n} of 4`));
  const route=read(`src/_data/${slug}/evidence.json`).facts.find(fact=>fact.id==='route-readiness').value;
  assert.equal(route.homeArrival,'2027-06-20T19:25:00-04:00');
  assert.equal(route.protectionVerified,false);
  assert.match(route.selectedFlightPlan[1],/June 12.*VCE.*PMO/);
  assert.doesNotMatch(route.selectedFlightPlan.join(' '),/CTA/);
  const $=load(fs.readFileSync(`locations/${slug}/index.html`,'utf8'));
  assert.match($('#air-travel').text(),/2h14.*1h50.*\$6,155/s);
  assert.match($('#air-travel article').text(),/fare was hidden at booking options/);
  assert.equal($('#map [data-region="palermo"]').length,0);
  assert.match($('#overview .route-endpoint').last().text(),/Palermo Airport/);
  assert.equal($('#map [data-region="cefalu"]').length,1);
  assert.equal($('#map [data-region="west"]').length,1);
  assert.match($('#food-guide').text(),/Cefalù.*Trapani/s);
  assert.match($('#photo-guide').text(),/Venice.*Favignana/s);
  const photos = $('.pvcar .track img, #itinerary .track img, #stays img, #photo-guide .pg-gitem img').map((_,el)=>el.attribs.src).get();
  assert.equal(new Set(photos).size, photos.length);
  assert.match(photos[0],/venice-sicily\/google_venice_accademia_glow_01/);
  assert.ok(photos.some(src=>src.includes('/sicily-west/')));
  const spots = $('#itinerary .spot').has('.spot-map');
  assert.equal(spots.has('.explore a.xi[href^="https://www.instagram.com/"]').length,spots.length);
});
