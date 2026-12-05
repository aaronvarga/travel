'use strict';

(() => {
  const main = document.querySelector('.trip-handoff');
  if (!main) return;
  const days = [...main.querySelectorAll('#itinerary details.day')];
  const dayById = new Map(days.map(day => [day.id,day]));
  const stripLinks = [...main.querySelectorAll('#day-strip a')];
  const toggleDays = main.querySelector('[data-toggle-days]');
  let selectedDay = null;
  let bulk = false;
  const nav = document.querySelector('.site-nav');
  const updateDayOffset = () => {
    const height = nav && getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight : 0;
    main.style.setProperty('--day-scroll-offset', `${height + 12}px`);
  };
  updateDayOffset();
  if (nav && window.ResizeObserver) new ResizeObserver(updateDayOffset).observe(nav);
  window.addEventListener('resize', updateDayOffset);

  function markDay(day) {
    selectedDay = day;
    for (const link of stripLinks) {
      if (day && link.hash === '#'+day.id) link.setAttribute('aria-current','date');
      else link.removeAttribute('aria-current');
    }
  }

  function refreshDays() {
    if (selectedDay && !selectedDay.open) markDay(days.find(day=>day.open));
    if (toggleDays) toggleDays.textContent = days.length && days.every(day=>day.open) ? 'Collapse all' : 'Expand all';
  }

  for (const day of days) {
    const summary = day.querySelector('summary');
    let openedFromHeader = false;
    summary.addEventListener('click', event => {
      if (!event.target.closest('a')) openedFromHeader = !day.open;
    });
    day.addEventListener('toggle', () => {
      if (!bulk && day.open && (openedFromHeader || !selectedDay)) markDay(day);
      if (day.open && openedFromHeader) {
        requestAnimationFrame(() => {
          if (day.open) day.scrollIntoView({behavior:'instant',block:'start'});
        });
      }
      openedFromHeader = false;
      refreshDays();
    });
  }
  toggleDays?.addEventListener('click', () => {
    const opening = days.some(day=>!day.open);
    bulk = true;
    for (const day of days) day.open = opening;
    markDay(opening ? selectedDay || days[0] : null);
    refreshDays();
    requestAnimationFrame(() => { bulk=false; });
  });

  for (const button of main.querySelectorAll('.day-copy-toggle')) {
    const note = button.parentElement;
    const label = button.textContent;
    note.classList.add('is-clamped');
    if (note.classList.contains('day-expectations')) button.hidden = false;
    else {
      const copies = [...note.querySelectorAll('.day-option-copy')];
      const checkOverflow = () => {
        if (note.classList.contains('is-clamped')) button.hidden = !copies.some(copy => copy.scrollHeight > copy.clientHeight + 1);
      };
      if (window.ResizeObserver) new ResizeObserver(checkOverflow).observe(note);
      note.closest('details.day')?.addEventListener('toggle', checkOverflow);
    }
    button.addEventListener('click', () => {
      const collapsed = note.classList.toggle('is-clamped');
      button.setAttribute('aria-expanded', String(!collapsed));
      button.textContent = collapsed ? label : 'Read less';
    });
  }

  for (const carousel of main.querySelectorAll('.day-photo .carousel')) {
    const track = carousel.querySelector('.track');
    const current = carousel.querySelector('.counter .cur');
    const thumbs = [...carousel.querySelectorAll('.dots button')];
    if (!track || !thumbs.length) continue;
    const syncThumbs = () => {
      if (!track.clientWidth) return;
      const index = Math.round(track.scrollLeft / track.clientWidth);
      if (current) current.textContent = index + 1;
      for (const [i, thumb] of thumbs.entries()) {
        thumb.setAttribute('aria-pressed', String(i === index));
      }
    };
    track.addEventListener('scroll', syncThumbs, {passive:true});
    carousel.closest('details.day')?.addEventListener('toggle', syncThumbs);
  }

  const calendarControls = main.querySelector('.calendar-view-controls');
  if (calendarControls) {
    const views = [...calendarControls.querySelectorAll('button')];
    for (const view of views) view.addEventListener('click', () => {
      for (const button of views) {
        const active = button === view;
        button.setAttribute('aria-pressed', String(active));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
      }
    });
    calendarControls.hidden = false;
  }

  const tabs = [...main.querySelectorAll('.field-guide-tabs [role="tab"]')];
  const panels = new Map(tabs.map(tab => [tab, document.getElementById(tab.getAttribute('aria-controls'))]));
  function activate(tab, updateHash) {
    if (!tab) return;
    for (const [item,panel] of panels) {
      item.setAttribute('aria-selected',String(item===tab));
      item.tabIndex = item===tab?0:-1;
      panel.hidden = item!==tab;
    }
    const hash = '#'+panels.get(tab).id;
    if (updateHash && location.hash !== hash) history.replaceState(null,'',hash);
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click',()=>activate(tab,true));
    tab.addEventListener('keydown',event=>{
      const offsets = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:tabs.length-1};
      if (!(event.key in offsets)) return;
      event.preventDefault();
      const next = tabs[(offsets[event.key]+tabs.length)%tabs.length];
      activate(next,true);
      next.focus();
    });
  });
  activate(tabs[0],false);

  function reveal(hash) {
    const id = hash.slice(1);
    const alias = /^day-(\d+)$/.exec(id);
    const namedDay = dayById.get(id) || (alias && dayById.get('day'+alias[1]));
    const target = namedDay || document.getElementById(id);
    if (!target) return null;
    const panel = target.closest('[role="tabpanel"]');
    if (panel) activate(tabs.find(tab=>panels.get(tab)===panel),false);
    for (let details=target.closest('details'); details; details=details.parentElement.closest('details')) details.open=true;
    if (namedDay) markDay(namedDay);
    return target;
  }

  document.addEventListener('click',event=>{
    if (event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link=event.target.closest('a[href^="#"]');
    if (!link?.hash) return;
    const target=reveal(link.hash);
    if (!target || (link.hash==='#'+target.id && !link.closest('#day-strip'))) return;
    event.preventDefault();
    if (location.hash!==link.hash) history.pushState(null,'',link.hash);
    target.querySelector('summary')?.focus({preventScroll:true});
    target.scrollIntoView({behavior:'instant',block:'start'});
  },true);

  window.addEventListener('hashchange',()=>reveal(location.hash));
  if (location.hash) {
    const target=reveal(location.hash);
    if (target) requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant',block:'start'}));
  }
})();
