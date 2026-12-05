'use strict';

const { dayDate, nightMs, normalize, plain } = require('./trip-route.cjs');

const displayDate = new Intl.DateTimeFormat('en-US', {weekday:'short', month:'numeric', day:'numeric', timeZone:'UTC'});
const dateOnly = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'UTC'});
const baseColor = (trip, base, index) => trip.mapColors?.[base?.point?.r] || ['var(--c1)', 'var(--c3)', 'var(--c4)', 'var(--c2)', 'var(--gold)'][index % 5] || 'var(--muted)';
const dayBase = (route, date) => route.bases.find(base => date >= base.start && date < base.start + base.nights * nightMs);
const included = /^Included in the family allowances below[.!]?$/i;

function hasContent(item) {
  return Boolean(item.text().trim() || item.find('a[href],img[src], iframe[src]').length);
}

const practicalNoteStarts = [
  'In strong onshore wind,',
  'In strong winds, stay',
  'If the skipper calls off the tour, ask to move it',
  'If traffic or parking is slow:',
  'If the family is tired after the drive, save the swim',
  'Keep the first Malta afternoon easy',
  'Għajn Tuffieħa has a stair approach.',
  'Any Palermo sightseeing belongs on an earlier day.',
  'Cala Rossa is the viewpoint with a difficult rocky entry.',
  'Move the crossing to ',
  'Use this land day for Comino',
  'Swap with Golden Bay or Valletta if the wind is wrong.',
  'Early repack',
  'Early night, no plans',
  'Early sailing to keep the afternoon',
  'Book the ferry ahead',
  "Korčula's west-end ports",
  'Go on the clearest forecast day',
  'Swap with the west-coast day for a clear summit forecast.',
  'Swap with Porto Moniz when the forest is clearer',
  'Turn-back at the first viewpoint',
  'Mule for the kids on the ascent',
  'Skip the beach descent',
  'Skip the descent and enjoy the viewpoint',
  'Skip the full castle loop',
  'Skip the lava fields entirely',
  'Skip Drogarati if the kids have had enough',
  'Skip if heavy rain',
  'Skip in high water',
  'Skip entirely ',
  'Skip the evening drive',
  'Skip the longest queue',
  'Skip the bio bay without regret',
  'Do not add Murano/Burano',
  'Return south early',
  'Return early for an apartment dinner',
  'Move the swim to the following recovery day',
  'Stay at the hotel if volcanic access is restricted',
  'Stay in Funchal if the official page',
  'Stay at the pool if the beach has red flags',
  'Hotel reset if arrival is late',
  'Short bay walk, then pool or nap.',
  'Use a grocery picnic or plain takeaway pizza',
  'Flight delay:',
  'Late arrival:',
  'Late start:',
  'High wind: shorten',
  'High surf: stay behind',
  'Red beach warning:',
  'Severe weather: turn around',
  'Trail closures: use open official lookouts',
  'Trail closed: use open park areas',
  'Nervous swimmer: request flotation',
  'Altitude symptoms: descend',
  'Motion sensitivity:',
  'Ocean advisory: watch sunset from shore',
  'Boat reschedule: use the morning',
  'Boat canceled: move it to the next morning',
  'No reservation:',
  'Traffic: skip Wailua',
  'Mobility/heat fallback:',
  'Wind/fire restriction:',
  'Extreme heat: ',
  'Capri is deliberately skipped',
];

function separatePracticalNotes($, options) {
  const list = options.children('.alt-list');
  const notes = list.children('li').filter((_, item) => {
    const text = $(item).text().trim();
    return practicalNoteStarts.some(prefix => text.startsWith(prefix));
  });
  if (!notes.length) return;

  const noteList = $('<ul class="alt-list"></ul>').append(notes);
  options.before($('<aside class="spot-practical-notes"></aside>').append(
    '<p class="mini-h">Practical notes</p>', noteList));
  if (!list.children().length) options.remove();
}

function removeEmptySpotFields($, spot) {
  const info = spot.children('.spot-grid').children('.spot-info');
  let removed = false;
  info.children('.kv,.resto,.altbox,.bloglinks').each((_, element) => {
    const item = $(element);
    const body = item.clone().children('summary,.mini-h,span').remove().end();
    if (!hasContent(body)) {
      item.remove();
      removed = true;
    }
  });
  info.children('.altbox').each((_, box) => separatePracticalNotes($,$(box)));
  const emptyCallouts = info.children('.callout').filter((_, element) => !hasContent($(element)));
  emptyCallouts.remove();
  if (removed || emptyCallouts.length) info.contents().filter((_,node)=>node.type==='text' && !node.data.trim()).remove();
  const carousel = spot.children('.carousel');
  if (!carousel.find('img').length) carousel.remove();
}

function shortDayLabel(day, index, total, startsStay) {
  if (day.stripLabel) return day.stripLabel;
  if (index === 0 && /fly|depart|pittsburgh/i.test(day.heading)) return 'Fly out';
  if (index === total - 1 && /fly|home|pittsburgh/i.test(day.heading)) return 'Head home';
  if (startsStay && /^(arrive|land)/i.test(day.heading)) return 'Arrive';
  if (startsStay) return 'Change base';
  return plain(day.spots?.[0]?.name || day.heading).replace(/^(?:the|a|an)\s+/i,'').split(/\s+|\s*[+·→]\s*/).filter(word => /\p{L}/u.test(word)).slice(0,2).join(' ');
}

function shortMove(day) {
  const fact = day.facts?.find(item => /^(?:drive|ferry|train|rail|road|flight|depart|ground transfer)$/i.test(item.label?.trim()));
  if (!fact) return '';
  const value = plain(fact.valueHtml);
  const time = value.match(/\b\d{1,2}:\d{2}\s*[AP]M\b|\b\d+(?:¼|½|¾|\.\d+)?(?:\s*[–-]\s*\d+)?\s*(?:min(?:ute)?s?|hours?|hrs?)\b|\b\d+(?:¼|½|¾|\.\d+)?h(?:\s*\d{1,2}m?)?/i)?.[0];
  return time ? time + (/^drive$/i.test(fact.label) && !/[AP]M$/i.test(time) ? ' drive' : '') : '';
}

function showTimeBlocks($, calendar) {
  const grid = calendar.children('.cal-scroll');
  if (!grid.length) return;

  const agenda = $('<div class="calendar-agenda"></div>');
  grid.find('.cal-week').each((_, week) => {
    const body = $(week).find('.cal-bd');
    const times = body.children('.tl').map((_, time) => $(time).text().trim()).get();
    const events = body.children('.ev').toArray().map(node => {
      const style = $(node).attr('style');
      const column = Number(style.match(/grid-column:\s*(\d+)/)[1]);
      const [, start, end] = style.match(/grid-row:\s*(\d+)\s*\/\s*(\d+)/);
      return {node, column, start: Number(start), end: Number(end)};
    }).sort((a,b) => a.start-b.start);

    $(week).find('.cal-hd').children().each((index, header) => {
      const dayEvents = events.filter(event => event.column === index+1);
      if (!dayEvents.length) return;
      const date = $(header);
      const list = $('<ul></ul>');
      for (const {node,start,end} of dayEvents) {
        const label = times[start-1];
        const until = times[end-1];
        const time = until ? label+'–'+until : label+' onward';
        const event = $(node).clone().removeAttr('style');
        event.prepend($('<strong class="calendar-event-time"></strong>').text(time));
        list.append($('<li></li>').append(event));
      }
      agenda.append($('<section class="calendar-agenda-day"></section>').append(
        $('<h4></h4>').text(date.find('.dow').text()+' '+date.find('.dnum').text()),list));
    });
  });
  const schedule = $('<div class="calendar-schedule"></div>');
  const controls = $('<div class="calendar-view-controls" role="group" aria-label="Schedule view" hidden></div>');
  controls.append('<button type="button" aria-pressed="true" aria-controls="calendar-time-grid">Time grid</button>',
    '<button type="button" aria-pressed="false" aria-controls="calendar-day-cards">Day cards</button>');
  grid.before(schedule);
  schedule.append($('<div class="calendar-schedule-heading"></div>').append('<h3>Schedule by day</h3>', controls),
    calendar.children('.cal-legend'), grid.attr('id','calendar-time-grid'), agenda.attr({id:'calendar-day-cards',hidden:''}));
}

function arrangeDays($, trip, route) {
  const itinerary = $('#itinerary').first();
  const days = trip.itinerary?.days || [];
  if (!itinerary.length || !days.length) return;
  const calendar = $('#calendar').first();
  const strip = $('<nav id="day-strip" class="day-strip" aria-label="Jump to an itinerary day"></nav>');
  const legend = $('<ul class="day-strip-legend" aria-label="Lodging bases"></ul>');
  route.bases.forEach((base, index) => legend.append($('<li></li>').attr('style', '--base:' + baseColor(trip,base,index)).text(base.name)));
  legend.append('<li style="--base:var(--muted)">Travel</li>');
  const controls = $('<div class="day-list-actions"><button type="button" data-toggle-days>Expand all</button></div>');
  const dayList = itinerary.find('.day[id]').first().parent().addClass('trip-day-list');
  dayList.before(controls);

  let hadIncluded = false;
  days.forEach((day, index) => {
    const article = itinerary.find('.day[id]').filter((_, node) => node.attribs.id === day.id).first();
    if (!article.length) return;
    const date = dayDate(day);
    const base = dayBase(route,date);
    const color = base && !article.hasClass('c0') ? baseColor(trip,base,route.bases.indexOf(base)) : 'var(--muted)';
    const head = article.children('.day-head');
    const title = head.find('.day-title');
    const label = shortDayLabel(day,index,days.length,base?.start === date);
    const rowDate = date != null ? displayDate.format(date) : plain(day.eyebrow);
    const status = day.status;
    const badge = $('<span class="day-row-number"></span>').text(plain(day.badge) || String(index+1));
    const summary = $('<summary class="day-head day-row"></summary>').append(badge);
    const annotation = plain(day.eyebrow).split(/\b[A-Za-z]{3}\s+\d{1,2}\b/)[1]?.replace(/^\s*(?:[·–—,-])\s*/, '').trim();
    const time = $('<time class="day-row-date"></time>').attr('datetime',date != null ? new Date(date).toISOString().slice(0,10) : null).text(rowDate);
    if (annotation) time.append($('<small></small>').text(annotation));
    summary.append(time);
    const copy = $('<div class="day-title"></div>').append(title.children('h3,.feel').filter((_, element) => hasContent($(element))));
    if (status) copy.children('h3').append($('<span class="day-status"></span>').text(status));
    article.find('.spot').each((_, element) => removeEmptySpotFields($,$(element)));
    const cost = title.children('.daycost');
    hadIncluded ||= included.test(cost.text().trim());
    const hasDailyCost = hasContent(cost) && !included.test(cost.text().trim());
    const meta = $('<span class="day-row-meta"></span>').append($('<span class="day-row-transfer"></span>').text(shortMove(day)));
    const budgetLink = hasDailyCost && /^See (?:the )?family budget\.?$/i.test(cost.text().trim()) && $('#budget').length;
    if (budgetLink) meta.append($('<a class="day-row-budget" href="#budget"></a>').text(cost.text().trim().replace(/\.$/, '')));
    summary.append(copy,meta);
    const details = $('<details></details>').attr({id:day.id,class:article.attr('class'),style:'--base:' + color});
    if (status) details.attr('data-day-status',status.toLowerCase());
    const body = $('<div class="day-body"></div>');
    if (hasDailyCost && !budgetLink) body.append(cost);
    body.append(article.children().not('.day-head'));
    details.append(summary,body);
    article.replaceWith(details);
    const link = $('<a></a>').attr({href:'#'+day.id, style:'--base:'+color, title:plain(day.heading),'aria-label':rowDate+' · '+plain(day.heading)})
      .append($('<span></span>').text(rowDate),$('<strong></strong>').text(label));
    strip.append(link);
  });

  if (hadIncluded) itinerary.children('.section-label').append('<p>Daily costs are included in the family allowances below.</p>');
  if (calendar.length) {
    calendar.contents().filter((_,node)=>node.type==='text' && !node.data.trim()).remove();
    showTimeBlocks($, calendar);
    calendar.children('.section-label').find('h2').first().text('Calendar and days');
    const calendarCard = $('<div class="day-strip-card"></div>').append(
      $('<div class="day-strip-heading"></div>').append($('<h3></h3>').text(days.length+' days by base'),legend), strip);
    const heading = calendar.children('.section-label').first();
    if (heading.length) heading.after(calendarCard);
    else calendar.prepend(calendarCard);
  } else itinerary.children('.section-label').after($('<div class="day-strip-card"></div>').append(legend,strip));
}

function arrangeDayPhoto($, carousel, spotHead) {
  if (!carousel.length) return;
  const frame = $('<div class="day-photo-frame"></div>').append(carousel.children('.track,.nav,.counter'));
  carousel.prepend(frame);
  const place = spotHead.find('.spot-name').text().trim();
  let links = spotHead.children('.explore');
  if (place) {
    if (!links.length) links = $('<div class="explore"></div>');
    const query = encodeURIComponent(place);
    const ig = $('#instagram a[href]').filter((_, link) => {
      const label = normalize($(link).children('span').not('.instagram-tag,.instagram-visit-dot').first().text());
      return label && (' ' + normalize(place) + ' ').includes(' ' + label + ' ');
    }).first();
    for (const [cls,label,url,existing] of [
      ['xg','Photos','https://www.google.com/search?tbm=isch&q=' + query, 'a[href*="tbm=isch"],a[href*="udm=2"]'],
      ['xi','IG',ig.attr('href'),'a.xi'],
      ['xf','Flickr','https://www.flickr.com/search/?text=' + query + '&sort=interestingness-desc','a.xf'],
    ]) {
      if (url && !links.find(existing).length) links.append($('<a></a>').attr({class:cls,href:url,target:'_blank',rel:'noreferrer'}).text(label));
    }
  }
  const photoLinks = links.children('a.xi,a.xf,a[href*="tbm=isch"],a[href*="udm=2"]');
  if (photoLinks.length) frame.append($('<div class="explore"></div>').append(photoLinks));
  if (!links.find('a').length) links.remove();
  const figures = frame.find('.track > figure');
  const thumbs = carousel.children('.dots').attr({role:'group','aria-label':'Choose a photo'});
  thumbs.children('button').each((index, element) => {
    const figure = figures.eq(index);
    const image = figure.find('img').first();
    const caption = figure.find('figcaption strong').first().text().trim() || image.attr('alt');
    $(element).attr({
      type:'button', 'data-thumb-src':image.attr('src'), 'aria-pressed':String(index === 0),
      'aria-label':`Photo ${index + 1} of ${figures.length}${caption ? ': ' + caption : ''}`,
    }).toggleClass('on', index === 0);
  });
  if (figures.length < 2) frame.children('.nav,.counter').add(thumbs).attr('hidden','');
}

function arrangeDayRows($, container, body, spot) {
  const primary = Boolean(body);
  const info = spot.children('.spot-grid').children('.spot-info');
  const head = spot.children('.spot-head');
  const carousel = spot.children('.carousel');
  arrangeDayPhoto($, carousel, head);
  const gallery = $('<div class="day-photo"></div>').append(carousel);
  if (head.find('.spot-name,.at-badge,.explore a').length) gallery.append(head);

  const logistics = primary && body.children('.logistics');
  const itinerary = $('<div class="day-plan"></div>');
  if (primary) {
    const facts = $('<div class="day-facts"></div>').append(body.children('.day-transport'),
      logistics.children('.facts').children().filter((_, node) => hasContent($(node))));
    itinerary.append(body.children('.daycost'), logistics.children('.note').filter((_, node) => hasContent($(node))));
    if (facts.children().length) itinerary.append(facts);
    itinerary.append(body.children('.spots-wrap').children('.travel-note').filter((_, node) => hasContent($(node))));
    logistics.children('.facts').remove();
    if (hasContent(logistics)) itinerary.append(logistics);
    else logistics.remove();
  }
  const callouts = info.children('.callout');
  if (callouts.length) itinerary.append($('<div class="day-callouts"></div>').append(callouts));
  itinerary.append(spot.children('.spot-grid').children('.spot-map').filter((_, node) => hasContent($(node))));
  const lead = $('<div class="day-lead"></div>');
  if (gallery.children().length) lead.append(gallery);
  if (itinerary.children().length) lead.append(itinerary);

  const details = $('<div class="day-secondary"></div>');
  if (primary) {
    const expectations = body.children('.day-expectations');
    if (expectations.length) {
      const count = expectations.find('.day-expectation-sources a').length;
      const label = count ? `Read more + ${count} ${count === 1 ? 'source' : 'sources'}` : 'Read more';
      const sources = expectations.children('.day-expectation-sources');
      const textId = body.parent().attr('id') + '-expectation-copy';
      expectations.children('p').first().attr('id', textId);
      if (count) sources.attr('id', textId + '-sources');
      const button = $('<button class="day-copy-toggle" type="button" aria-expanded="false" hidden></button>').attr(
        'aria-controls', count ? textId + ' ' + sources.attr('id') : textId).text(label);
      expectations.append(button);
      details.append(expectations);
    }
    const alternatives = body.children('.day-alternatives');
    if (alternatives.length) {
      const list = alternatives.children('.alt-list').attr('id', body.parent().attr('id') + '-alternative-list');
      list.children('li').each((_, node) => {
        const item = $(node);
        item.prepend($('<div class="day-option-copy"></div>').append(item.contents().not('a')));
      });
      alternatives.append($('<button class="day-copy-toggle" type="button" aria-expanded="false" hidden>Read full alternatives</button>')
        .attr('aria-controls', list.attr('id')));
      details.append(alternatives);
    }
  }
  const notes = $('<div class="day-spot-notes"></div>').append(info.children('.kv,.spot-practical-notes,.altbox'));
  if (notes.children().length) details.append(notes);
  const footer = $('<div class="day-resources"></div>').append(info.children('.resto,.bloglinks'));
  const oldGrid = spot.children('.spot-grid');
  if (!hasContent(oldGrid)) oldGrid.remove();
  for (const row of [footer,details,lead]) {
    if (row.children().length) container.prepend(row);
  }
}

function arrangeExpandedDays($) {
  $('#itinerary .day-body').each((_, element) => {
    const body = $(element);
    const spots = body.children('.spots-wrap');
    const first = spots.children('.spot').first();
    // Keep the first stop's original section and bring the day details into it.
    if (first.length) body.prepend(first);
    arrangeDayRows($, first.length ? first : body, body, first);
    spots.children('.spot').each((_, node) => arrangeDayRows($, $(node), null, $(node)));
    if (!hasContent(spots)) spots.remove();
  });
}

module.exports = { arrangeDays, arrangeExpandedDays, baseColor, dayBase, dateOnly };
