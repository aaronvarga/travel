import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {load} from 'cheerio';
const require=createRequire(import.meta.url);
const nunjucks=require('nunjucks');
const {formatDisplayDates}=require('../lib/display-date.cjs');

test('readiness renders the flight booking status and wildfire fact',()=>{
 const trip=require('../../src/_data/trips.js')().find(t=>t.slug==='sicily');
 const env=new nunjucks.Environment(new nunjucks.FileSystemLoader('src/_includes'));
 env.addFilter('displayDate',formatDisplayDates);
 env.addFilter('moneyK',v=>'$'+v/1000+'k');
 const $=load(env.render('itinerary/readiness.njk',{trip,verificationLog:{events:[]}}));
 const route=$('.evidence-summary-grid article').eq(1);
 assert.equal(route.find('strong').text(),trip.readiness.label);
 assert.equal(route.find('p').text(),trip.readiness.reason);
 const fire=$('.evidence-summary-grid article').last().text();
 assert.match(fire,/Moderate/);assert.match(fire,/5–10%/);
});

test('western Sicily trips link each wildfire disruption to its sources', () => {
  const {incidents} = require('../../src/_data/shared/westSicilyWildfires.json');
  const sources = require('../../src/_data/shared/evidenceSources.json');
  for (const slug of ['sicily-west', 'venice-sicily', 'sicily-malta']) {
    const $ = load(fs.readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const section = $('#appendix > #wildfire-evidence');
    assert.equal(section.find('li').length, incidents.length, slug);
    assert.ok($('#risks a[href="#wildfire-evidence"]').length >= 1, slug);
    section.find('li').each((index, incident) => {
      assert.ok($(incident).text().includes(formatDisplayDates(incidents[index].impact)), slug);
      assert.deepEqual($(incident).find('a').map((_, a) => a.attribs.href).get(),
        incidents[index].sources.map(id => sources[id].url), slug);
    });
  }
});

function worker(fetch,caches){
 const context={self:{addEventListener(){}},fetch,caches};
 vm.runInNewContext(fs.readFileSync('sw.js','utf8'),context);
 return context.networkFirst;
}

test('network-first caches a delayed response before its body is consumed',async()=>{
 let openCache,stored;
 const gate=new Promise(resolve=>{openCache=resolve});
 const networkFirst=worker(async()=>new Response('fresh page'),{open:()=>gate});
 const delivered=networkFirst('page','shell').then(r=>r.text());
 await new Promise(resolve=>setImmediate(resolve));
 openCache({put:async(_,r)=>{stored=await r.text()}});
 assert.equal(await delivered,'fresh page');
 assert.equal(stored,'fresh page');
});

test('network-first preserves network success on cache failure and serves offline hits',async()=>{
 const online=worker(async()=>new Response('online'),{open:async()=>{throw new Error('quota')},match:async()=>new Response('old')});
 assert.equal(await (await online('page','shell')).text(),'online');
 const offline=worker(async()=>{throw new Error('offline')},{match:async()=>new Response('saved page')});
 assert.equal(await (await offline('page','shell')).text(),'saved page');
});

test('expired Joshua Tree checkout is explicitly historical and unbooked',()=>{
 const evidence=JSON.parse(fs.readFileSync('src/_data/short-joshua-tree/evidence.json'));
 const fact=evidence.facts.find(f=>f.id==='selected-airbnb');
 assert.equal(fact.value.historicalQuoteObservedAt,'2026-10-08');
 assert.equal(fact.value.historicalQuoteExpiredAt,'2026-10-15');
 assert.equal(fact.proxyStatus,'unknown');
 assert.equal(fact.value.currentQuoteVerified,false);
 assert.equal(fact.value.booked,false);
});


test('Sicily itineraries show regional hazards that apply to their actual routes', () => {
  const matching = {
    sicily: ['etna'],
    'sicily-west': [],
    'sicily-malta': ['malta-weather'],
    'venice-sicily': ['venice-tide'],
    'short-sicily': ['etna'],
  };
  const likelihood = { flood: 'unlikely', heat: 'likely', wildfire: 'possible', sea: 'possible', etna: 'possible',
    'malta-weather': 'possible', 'venice-tide': 'unlikely', 'earthquake-tsunami': 'rare' };
  for (const [slug, routeSpecific] of Object.entries(matching)) {
    const expected = ['flood', 'heat', 'wildfire', 'sea', ...routeSpecific, 'earthquake-tsunami'];
    const $ = load(fs.readFileSync(`locations/${slug}/index.html`, 'utf8'));
    const hazards = $('#decision-zone #regional-hazards');
    assert.equal(hazards.length, 1, slug);
    assert.equal($('nav.site-nav a[href="#regional-hazards"]').length, 1, slug);
    const cards = hazards.find('[data-hazard]');
    assert.deepEqual(cards.map((_, card) => $(card).attr('data-hazard')).get(), expected, slug);
    assert.match(cards.filter('[data-hazard="heat"]').find('.hazard-history').text(), /8 to 23 June.*1991–2020/, slug);
    for (const card of cards.toArray()) {
      const badge = $(card).children('.hazard-likelihood');
      assert.equal(badge.attr('data-likelihood'), likelihood[$(card).attr('data-hazard')], slug);
      assert.equal(badge.text().toLowerCase(), badge.attr('data-likelihood'), slug);
      assert.ok($(card).find('.hazard-history a[href^="https://"]').length, slug);
      assert.ok($(card).find('a[href^="https://"]').length, slug);
      assert.deepEqual($(card).children('p').slice(0, 2).find('strong').map((_, el) => $(el).text().trim()).get(), ['If','Then']);
    }
    assert.equal(hazards.find('a[href*="aeroporto.catania.it"]').length, Number(slug === 'short-sicily'), slug);
    const hike = hazards.find('[data-hazard="etna"] h4 a').attr('href');
    if (expected.includes('etna')) assert.equal($(hike).length, 1, slug);
    assert.equal(hazards.find('a[href*="/tsunami/"]').length, 1, slug);
  }
});
