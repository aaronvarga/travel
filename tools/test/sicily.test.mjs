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
test('full Sicily plan includes an airport night and reaches home June 23',()=>{
 const sleeps=main.itinerary.days.flatMap(d=>d.facts.filter(f=>f.label==='Sleep').map(f=>f.valueHtml));
 for(const [name,nights] of [['Ortigia',4],['Naxos',4],['Cefalù',3],['Catania Airport',1]])assert.equal(sleeps.filter(s=>s.includes(name)).length,nights);
 assert.equal(main.itinerary.days.length,14);
 assert.equal(main.itinerary.days.at(-1).heading,'Catania → Pittsburgh');
 assert.equal(main.scorecard.pto.days,ptoDays('2027-06-10','2027-06-23')+1);
 const evidence=read('src/_data/sicily/evidence.json');
 const route=evidence.facts.find(f=>f.category==='route').value;
  assert.equal(route.exact2027FlightsVerified,true);
  assert.equal(route.status,'confirmed');
 const variant=read('src/_data/sicily/variants.json').variants[0];
 assert.equal(variant.nights,12);assert.equal(variant.budget.lowUsd,main.scorecard.budget.floorUsd);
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
  assert.equal(section.find('.seg[data-mode="air"]').length,3);
  assert.equal(section.find('.seg[data-mode="wait"]').length,2);
  assert.equal(section.find('.seg[data-mode="road"]').length,1);
  const segments=section.find('.tt-bar .seg');
  assert.equal(segments.length,6);
  assert.equal(segments.toArray().reduce((total,element)=>total+Number(document(element).attr('data-minutes')),0),2857);
  for(const element of segments.toArray()){
    assert.equal(document(element).attr('tabindex'),'0');
    assert.ok(document(element).attr('title').length>20);
  }
  assert.match(section.text(),/not a door-to-door total/);
  assert.match(section.text(),/9:55 AM/);
});

test('Sicily preserves the historical checkout and uses the longer JFK connections',()=>{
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
  assert.equal(route.listedFamilyFareUsd,6285);
  assert.equal(route.protectionVerified,false);
  assert.equal(route.homeArrival,'2027-06-23T21:26:00-04:00');
  assert.equal(evidence.flightAudit.historical,true);
  assert.equal(evidence.flightAudit.expiresAt,audit.expiresAt);
  const document=load(main.parts.map(part=>part.html||'').join(''));
  const air=document('#air-travel').text();
  assert.match(air,/3h19/);
  assert.match(air,/5h10/);
  assert.match(air,/\$6,285/);
  assert.doesNotMatch(air,/Exact flights · unknown|No usable exact-date canonical fare was found/);
  const calendar=document('#calendar').text();
  assert.match(calendar,/PIT 11:49 AM → JFK → CTA/);
  assert.match(calendar,/CTA 9:55 AM → JFK → PIT 9:26 PM/);
  assert.match(calendar,/CTA 7:55 AM · bags \+ rental/);
});

test('Malta comes before Sicily with recovery time before the flight home',()=>{
  const slug='sicily-malta';
  const trip=read(`src/_data/${slug}/main.json`);
  const {tripWindows}=read('src/_data/decisionProfile.json');
  assert.deepEqual(tripWindows[slug],['2027-06-09','2027-06-22']);
  const sleeps=trip.itinerary.days.flatMap(day=>day.facts.filter(fact=>fact.label==='Sleep').map(fact=>fact.valueHtml));
  assert.deepEqual(sleeps.slice(0,3),[1,2,3].map(n=>`Valletta / Sliema · night ${n} of 3`));
  assert.equal(sleeps.length,12);
  assert.match(sleeps.at(-1),/Ortigia/);
  const route=read(`src/_data/${slug}/evidence.json`).facts.find(fact=>fact.id==='route-readiness').value;
  assert.equal(route.homeArrival,'2027-06-22T21:26:00-04:00');
  assert.equal(route.listedFamilyFareUsd,5189);
  assert.match(route.selectedFlightPlan[1],/June 13.*MLA.*CTA/);
  const $=load(fs.readFileSync(`locations/${slug}/index.html`,'utf8'));
  assert.equal($('#family-case-heading').text(),'Start in Malta and fly home from Sicily');
  assert.match($('#family-case').text(),/three car-free nights in Malta.*nine nights in Sicily/i);
});
