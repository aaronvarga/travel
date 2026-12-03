'use strict';

(() => {
  const data = JSON.parse(document.getElementById('comparison-data').textContent);
  const trips = new Map(data.map(trip => [trip.slug, trip]));
  const form = document.getElementById('comparison-controls');
  const initialRound = new URLSearchParams(location.search).get('round');
  if (['1','2','3','all','drafts'].includes(initialRound)) form.elements.round.value = initialRound;
  const dateLine = document.getElementById('calendar-dates');
  const scatter = document.getElementById('cmp-scatter');
  const dayMs = 86_400_000;
  const juneStart = Date.UTC(2027,5,1);
  const juneEnd = Date.UTC(2027,6,1);
  const dateFormat = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  const svgNS = 'http://www.w3.org/2000/svg';
  const rowBySlug = new Map(data.map(trip => [trip.slug, [...document.querySelectorAll(`[data-trip="${trip.slug}"]`)]]));
  const criteria = {
    pto: trip => trip.pto <= 8 ? '' : 'over 8 PTO days',
    arrival: trip => trip.arrival == null ? 'arrival drive unverified' : trip.arrival > 180 ? 'arrival drive over 3h' : '',
    moves: trip => trip.moves == null ? 'lodging moves unverified' : trip.moves > 2 ? 'over 2 lodging moves' : '',
    budget: trip => trip.budget.ceilUsd >= 14000 ? 'high case $14k or more' : '',
  };

  function svg(tag, attrs, text) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    if (text) node.textContent = text;
    return node;
  }

  function renderScatter(rows) {
    scatter.replaceChildren();
    if (!rows.length) return;
    const top = 24, bottom = 234, left = 51, right = 793;
    const floor = Math.min(10000, ...rows.map(({trip}) => Math.floor(trip.budget.floorUsd / 2000) * 2000));
    const ceiling = Math.max(18000, ...rows.map(({trip}) => Math.ceil(trip.budget.ceilUsd / 2000) * 2000));
    const minScore = Math.max(0, Math.floor((Math.min(...rows.map(({trip}) => trip.score)) - 3) / 5) * 5);
    const maxScore = 55;
    const x = cost => left + (cost - floor) / (ceiling - floor) * (right - left);
    const y = score => bottom - (score - minScore) / (maxScore - minScore) * (bottom - top);

    scatter.append(svg('rect',{x:x(15000),y:top,width:right-x(15000),height:bottom-top,fill:'#f8eee4'}));
    for (let score = minScore; score <= maxScore; score += 5) {
      scatter.append(svg('line',{x1:left,y1:y(score),x2:right,y2:y(score),class:'cmp-gridline'}),
        svg('text',{x:left-8,y:y(score)+4,'text-anchor':'end'},String(score)));
    }
    const tick = Math.max(2000, Math.ceil((ceiling-floor)/7/1000)*1000);
    for (let cost = floor; cost <= ceiling; cost += tick) {
      scatter.append(svg('text',{x:x(cost),y:bottom+20,'text-anchor':'middle'},'$'+cost/1000+'k'));
    }
    scatter.append(svg('line',{x1:x(15000),y1:top,x2:x(15000),y2:bottom,class:'cmp-budget-line'}),
      svg('text',{x:x(15000),y:top-8,'text-anchor':'middle'},'$15k preference'),
      svg('text',{x:(right+left)/2,y:bottom+43,'text-anchor':'middle'},'Estimated family cost'));

    for (const [index,{trip, misses}] of rows.entries()) {
      const group = svg('a',{href:trip.href+'#budget',class:misses.length?'cmp-mark cmp-miss':'cmp-mark','aria-label':trip.name+', '+trip.budgetLabel+', '+trip.score+' out of 55'});
      const center = x(trip.budgetPoint), high = x(trip.budget.ceilUsd), low = x(trip.budget.floorUsd), height = y(trip.score);
      group.append(svg('title', {}, trip.name+' · '+trip.budgetLabel+' · '+trip.score+'/55'),
        svg('path',{d:`M${low} ${height-4}v8m0 -4 H${high}m0 -4v8`,class:'cmp-whisker',fill:'none'}),
        svg('circle',{cx:center,cy:height,r:9,class:'cmp-dot'}),
        svg('text',{x:center,y:height,class:'cmp-mark-number'},String(index+1)));
      scatter.append(group);
    }
  }

  function renderCalendar(rows) {
    const june = rows.filter(({trip}) => trip.start >= juneStart && trip.start < juneEnd);
    const start = Math.min(Date.UTC(2027,5,6),...june.map(({trip}) => trip.start));
    const end = Math.max(Date.UTC(2027,5,24),...june.map(({trip}) => trip.end));
    const dateCount = (end-start)/dayMs;
    dateLine.parentElement.parentElement.style.setProperty('--date-columns',dateCount);
    dateLine.replaceChildren();
    for (let day = 0; day < dateCount; day += dateCount > 21 ? 4 : 2) {
      const tick = document.createElement('span');
      tick.style.gridColumn = day+1;
      tick.textContent = dateFormat.format(start+day*dayMs);
      dateLine.append(tick);
    }
    for (const {trip} of rows) {
      const track = rowBySlug.get(trip.slug)[0].querySelector('.cmp-calendar-track');
      if (!track) continue;
      const outOfJune = trip.start < juneStart || trip.start >= juneEnd;
      const startDate = outOfJune ? trip.start : start;
      track.style.setProperty('--date-columns',outOfJune ? (trip.end-trip.start)/dayMs : dateCount);
      track.classList.toggle('cmp-off-calendar',outOfJune);
      track.setAttribute('aria-label',outOfJune ? dateFormat.format(trip.start)+'–'+dateFormat.format(trip.end)+' outside June' : 'June lodging');
      track.dataset.calendarLabel = outOfJune ? dateFormat.format(trip.start)+'–'+dateFormat.format(trip.end) : '';
      for (const item of track.children) item.style.gridColumn = ((Number(item.dataset.start)-startDate)/dayMs+1)+' / span '+item.dataset.nights;
    }
  }

  function render() {
    const round = form.elements.round.value;
    const rows = [];
    for (const [slug,trip] of trips.entries()) {
      const visible = round === 'all' ? !trip.draft : round === 'drafts' ? trip.draft : trip.rounds.includes(Number(round));
      const misses = Object.entries(criteria).filter(([key]) => form.elements[key].checked).map(([, check]) => check(trip)).filter(Boolean);
      if (trip.excluded) misses.push('reference trip');
      for (const row of rowBySlug.get(slug)) {
        row.classList.toggle('is-other-round',!visible);
        row.classList.toggle('cmp-miss',misses.length > 0);
        const note = row.querySelector('.cmp-filter-note');
        if (note) note.textContent = misses.join(' · ');
      }
      if (visible) rows.push({trip,misses});
    }
    document.getElementById('fit-count').textContent = rows.filter(row => !row.misses.length).length+' of '+rows.length+' meet the selected limits.';
    document.querySelector('main').style.setProperty('--plan-day-scale',Math.max(1,...rows.map(({trip}) => trip.dayCount)));
    renderCalendar(rows);
    renderScatter(rows);
  }

  form.addEventListener('change',render);
  render();
})();
