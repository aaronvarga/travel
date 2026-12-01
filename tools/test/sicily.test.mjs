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
test('full Sicily plan starts near Palermo Airport and reaches home June 22',()=>{
 const sleeps=main.itinerary.days.flatMap(d=>d.facts.filter(f=>f.label==='Sleep').map(f=>f.valueHtml));
 for(const [name,nights] of [['Palermo Airport',1],['Ortigia',3],['Naxos',4],['Cefalù',3]])assert.equal(sleeps.filter(s=>s.includes(name)).length,nights);
 assert.match(sleeps[0],/Palermo Airport/);
 assert.match(sleeps.at(-1),/Cefalù/);
 assert.equal(main.itinerary.days.length,13);
 assert.equal(main.itinerary.days.at(-1).heading,'Cefalù → Palermo Airport → Pittsburgh');
 assert.equal(main.scorecard.pto.days,ptoDays('2027-06-10','2027-06-22')+1);
 assert.deepEqual(read('src/_data/decisionProfile.json').tripWindows.sicily,['2027-06-10','2027-06-22']);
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
  assert.equal(segments.toArray().reduce((total,element)=>total+Number(document(element).attr('data-minutes')),0),2740);
  for(const element of segments.toArray()){
    assert.equal(document(element).attr('tabindex'),'0');
    assert.ok(document(element).attr('title').length>20);
  }
  assert.match(section.text(),/28h40 flights and connections/);
  assert.match(section.text(),/Palermo Airport June 22/);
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
  assert.equal(route.listedFamilyFareUsd,5766);
  assert.equal(route.protectionVerified,false);
  assert.equal(route.homeArrival,'2027-06-22T19:25:00-04:00');
  assert.equal(evidence.flightAudit.historical,true);
  assert.equal(evidence.flightAudit.expiresAt,audit.expiresAt);
  const document=load(main.parts.map(part=>part.html||'').join(''));
  const air=document('#air-travel').text();
  assert.match(air,/5h05/);
  assert.match(air,/1h40/);
  assert.match(air,/\$5,766/);
  assert.match(air,/\$6,394/);
  assert.doesNotMatch(air,/Exact flights · unknown|No usable exact-date canonical fare was found/);
  const calendar=document('#calendar').text();
  assert.match(calendar,/PIT 9:10 PM → LHR/);
  assert.match(calendar,/PMO 12:15 PM → LHR → PIT 7:25 PM/);
  assert.match(calendar,/LHR → PMO 6:40 PM/);
});

test('Sicily comes before Malta with two recovery days after the flight home',()=>{
  const slug='sicily-malta';
  const trip=read(`src/_data/${slug}/main.json`);
  const {tripWindows}=read('src/_data/decisionProfile.json');
  assert.deepEqual(tripWindows[slug],['2027-06-08','2027-06-21']);
  const sleeps=trip.itinerary.days.flatMap(day=>day.facts.filter(fact=>fact.label==='Sleep').map(fact=>fact.valueHtml));
  assert.deepEqual(sleeps.slice(-3),[1,2,3].map(n=>`Valletta / Sliema · night ${n} of 3`));
  assert.equal(sleeps.length,12);
  assert.match(sleeps[0],/Cefalù/);
  const route=read(`src/_data/${slug}/evidence.json`).facts.find(fact=>fact.id==='route-readiness').value;
  assert.equal(route.homeArrival,'2027-06-21T21:26:00-04:00');
  assert.equal(route.listedFamilyFareUsd,5307);
  assert.match(route.selectedFlightPlan[1],/June 18.*CTA.*MLA/);
  const $=load(fs.readFileSync(`locations/${slug}/index.html`,'utf8'));
  assert.equal($('#family-case-heading').text(),'Start in Sicily and fly home from Malta');
  assert.match($('#family-case').text(),/nine nights across.*three car-free Malta nights/i);
  assert.match($('#calendar').text(),/CTA 3:10 PM → MLA 4:00 PM/);
  assert.equal($('#kids-favorites a').first().attr('href'),'#day11');
  assert.match($('#day11').text(),/Blue Lagoon or Comino/);
});

test('Venice and Sicily uses Palermo for both Sicily flights and ends in Venice',()=>{
  const slug='venice-sicily';
  const trip=read(`src/_data/${slug}/main.json`);
  const sleeps=trip.itinerary.days.flatMap(day=>day.facts.filter(fact=>fact.label==='Sleep').map(fact=>fact.valueHtml));
  assert.equal(sleeps.length,11);
  assert.match(sleeps[0],/Palermo Airport/);
  assert.deepEqual(sleeps.slice(-3),[1,2,3].map(n=>`Venice · night ${n} of 3`));
  const route=read(`src/_data/${slug}/evidence.json`).facts.find(fact=>fact.id==='route-readiness').value;
  assert.equal(route.homeArrival,'2027-06-22T19:25:00-04:00');
  assert.equal(route.protectionVerified,false);
  assert.match(route.selectedFlightPlan[1],/June 19.*PMO.*VCE/);
  assert.doesNotMatch(route.selectedFlightPlan.join(' '),/CTA/);
  const $=load(fs.readFileSync(`locations/${slug}/index.html`,'utf8'));
  assert.match($('#air-travel').text(),/5h05.*2h.*\$6,464/s);
  assert.equal($('#map [data-region="palermo"]').length,1);
});
