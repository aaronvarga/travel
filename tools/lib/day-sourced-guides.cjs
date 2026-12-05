'use strict';

const { baseColor, dayBase } = require('./trip-days.cjs');
const { dayDate, plain, normalize } = require('./trip-route.cjs');
const swims = /\b(beach|spiaggia|snorkel|swim|swimming|lagoon|praia|playa|tidal pools?|lava pools?|thermal pools?|sea decks?|cala|coves?)\b/i;
const outings = /\b(guided|boat|hike|caves?|gorge|toboggan|tram|cable car|summit|market|museum|castle|fortress|train|safari|volcano|etna|theatre|theater|aquarium|zoo|historic|snorkel|climbing|waterfall|whale|zipline|kayak|waterpark|wildlife)\b/i;

function addDaySourcedGuides($, trip, route) {
  const entries = [];
  for (const day of trip.itinerary.days) {
    const base = dayBase(route,dayDate(day));
    const article = $('#itinerary .day[id]').filter((_, node)=>node.attribs.id===day.id);
    article.find('.spot').each((_, el)=>{
      const spot=$(el);
      const name=spot.find('.spot-name').first().text().trim();
      if (name) entries.push({name,day,base,spot});
    });
  }
  const unique = (items,key) => [...new Map(items.map(item=>[key(item),item])).values()];
  const onePerDay = items => unique(items,item=>item.day.id);
  const mapLink = spot => spot.find('.gmap-btn').first().clone();
  const beachStops = entries.filter(item=>swims.test(item.name));
  const firstVisit = beachStops.filter((item, index) =>
    beachStops.findIndex(other=>normalize(other.name)===normalize(item.name))===index);
  const selected = [
    ['beach-guide','Where to swim',firstVisit],
    ['food-guide','Family meals by stop',unique(entries.filter(item=>item.spot.find('.resto li').length),item=>normalize(item.spot.find('.resto').text()))],
    ['photo-guide','Photographer Guide',onePerDay(entries.filter(item=>item.spot.find('.carousel img').length))],
    ['unique-experience-guide','Unique Experience Guide',onePerDay(entries.filter(item=>outings.test(item.name)))],
  ];
  for (const [id,title,items] of selected) {
    const placeholder=$('#'+id).first();
    if ((placeholder.length && !placeholder.find('.verification-empty').length) || !items.length) continue;
    const guide=$('<section class="divider itinerary-guide sourced-guide"></section>').attr('id',id);
    const intro=$('<div class="section-label"></div>').append($('<h2></h2>').text(title),'<p>From the day-by-day plan.</p>');
    guide.append(intro);
    const panel=$('<details class="guide-panel"><summary></summary><div class="guide-panel-body"></div></details>');
    panel.children('summary').append($('<span class="guide-summary-title"></span>').text(title));
    guide.append(panel);
    const body=panel.children('.guide-panel-body');
    const swimGuide = id === 'beach-guide';
    const grouped = Map.groupBy(items,item=>item.base||null);
    const groups = swimGuide ? grouped.keys() : [...route.bases, null];
    for (const base of groups) {
      const matches=grouped.get(base) || [];
      if (!matches.length) continue;
      const group=$('<section class="guide-region guide-from-plan"></section>')
        .attr('style','--base:'+(base?baseColor(trip,base,route.bases.indexOf(base)):'var(--muted)'));
      group.append($('<h3></h3>').text(base?'From '+base.name:'On a travel day'));
      const list=$('<div class="guide-grid"></div>').appendTo(group);
      for (const {name,day,spot} of matches) {
        const card=$('<article class="guide-card"></article>').append($('<h4></h4>').text(name));
        const link=$('<a class="field-day-link"></a>').attr('href','#'+day.id).text(/^day\s/i.test(day.badge) ? day.badge : 'Day '+day.badge);
        if (id==='beach-guide') {
          const maps = mapLink(spot).removeClass('gmap-btn');
          const query = maps.length ? new URL(maps.attr('href'), 'https://www.google.com').searchParams.get('query') : null;
          const description = plain(spot.find('.climate p').text().trim());
          const surface = spot.text().match(/\b(sandy (?:beach|entry)|pebble (?:beach|entry)|rocky (?:beach|entry)|fine sand|white sand)\b/i)?.[0];
          const media = $('<div class="guide-media swim-media"></div>');
          const image = spot.find('.carousel img').first().clone().removeAttr('id fetchpriority');
          card.prepend($('<p class="swim-meta"></p>').append(link));
          if (plain(day.feel)) card.append($('<p class="guide-pick"></p>').text(plain(day.feel)));
          const facts = $('<dl class="swim-facts"></dl>');
          for (const [label, value] of [['Beach', surface], ['Water and waves', description]]) {
            if (value) facts.append($('<div></div>').append($('<dt></dt>').text(label), $('<dd></dd>').text(value)));
          }
          if (facts.children().length) card.append(facts);
          if (image.length) media.append($('<a class="sourced-guide-photo"></a>').attr('href','#'+day.id).append(image));
          if (query) media.append($('<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>').attr({
            title: 'Map of '+name,
            src: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s'+encodeURIComponent(query)+'!6i14',
          }));
          if (media.children().length) card.append(media);
          if (maps.length) card.append($('<div class="guide-links"></div>').append(maps));
          list.append(card);
          continue;
        }
        let maps = mapLink(spot).removeClass('gmap-btn');
        if (id==='food-guide') card.append(spot.find('.resto ul').first().clone());
        else {
          const image=spot.find('.carousel img').first().clone().removeAttr('id fetchpriority');
          const photo = $('<a class="sourced-guide-photo"></a>').attr('href','#'+day.id).append(image);
          const conditions=plain(spot.find('.climate p').text().trim());
          const description=conditions || plain(day.feel);
          if (description) card.append($('<p></p>').text(description));
          if (id==='unique-experience-guide') {
            const cost=spot.find('.kv:not(.climate)').first().find('p').text().trim();
            if (cost) card.append($('<p></p>').text(cost));
            const existingQuery = maps.length ? new URL(maps.attr('href'), 'https://www.google.com').searchParams.get('query') : null;
            const query = encodeURIComponent(existingQuery || name.split(':')[0]);
            if (!maps.length) maps = $('<a target="_blank" rel="noopener noreferrer">Map</a>').attr('href', 'https://www.google.com/maps/search/?api=1&query='+query);
            const frame=$('<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>').attr({
              title: 'Map of '+name,
              src: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s'+query+'!6i13',
            });
            const media=$('<div class="guide-media experience-media"></div>');
            if (image.length) media.append(photo);
            card.append(media.append(frame));
          } else if (image.length) card.prepend(photo);
        }
        card.append($('<div class="guide-links"></div>').append(link,maps));
        list.append(card);
      }
      body.append(group);
    }
    if (placeholder.length) {
      placeholder.removeAttr('id').attr('aria-label','Original draft notes');
      guide.append($('<details><summary>Original draft notes</summary></details>').append(placeholder));
    }
    $('#itinerary').after(guide);
  }
}

module.exports={addDaySourcedGuides};
