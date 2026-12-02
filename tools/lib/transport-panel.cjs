const modes = {
  air: { icon: '✈️', label: 'Flight' },
  wait: { icon: '⏱️', label: 'Layover' },
  road: { icon: '🚗', label: 'Road or local transfer' },
  rail: { icon: '🚆', label: 'Train' },
  sea: { icon: '⛴️', label: 'Boat' },
};

function duration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const remainder = minutes % 60;
  return `${Math.floor(minutes / 60)}h${remainder ? String(remainder).padStart(2, '0') : ''}`;
}

function addTransportPanel($, slug, legs) {
  const section = $('#getting-around');
  const grid = section.find('.plan-grid').first();
  if (!grid.length || !legs?.length) throw new Error(`Missing Getting Around content for ${slug}`);

  const sectionLabel = section.children('.section-label');
  if (!sectionLabel.find('.eyebrow').length) sectionLabel.prepend('<p class="eyebrow"></p>');
  sectionLabel.find('.eyebrow').first().text('Getting Around');
  const cards = grid.children('.pcard');
  cards.filter((_, card) => $(card).children('h4').text().trim() === 'Main flights').remove();
  const panel = $('<div class="tt-panel transport-panel"></div>');
  const meter = $('<div class="tt-meter"></div>').appendTo(panel);
  const minutesShown = legs.reduce((total, [, , minutes]) => total + (minutes ?? 0), 0);
  const timing = legs.some(([, , minutes]) => minutes === null) ? 'timed legs' : 'shown';
  const heading = $('<div class="tt-h"><p>Main travel legs, in order</p></div>').appendTo(meter);
  heading.append($('<span class="tt-tot"></span>').text(`${legs.length} stages · ~${duration(minutesShown)} ${timing}`));

  const bar = $('<div class="tt-bar" tabindex="0" role="region" aria-label="Travel time chart"></div>').appendTo(meter);
  const route = $('<details class="tt-route"><summary>Route and duration for each leg</summary></details>').appendTo(meter);
  const list = $('<ol></ol>').appendTo(route);
  for (const [mode, label, minutes, detail] of legs) {
    const { icon, label: modeLabel } = modes[mode];
    const time = minutes === null ? 'Check time' :
      `${mode === 'road' || mode === 'rail' || label.includes('↔') ? '~' : ''}${duration(minutes)}`;
    const description = [modeLabel, label, time, detail].filter(Boolean).join(' · ');
    const segment = $('<div class="seg"></div>').addClass(mode).attr({
      'data-mode': mode,
      'data-minutes': minutes ?? undefined,
      style: `flex: ${minutes ?? 0}`,
      title: description,
    });
    segment.append($('<span class="ic" aria-hidden="true"></span>').text(icon), $('<b></b>').text(time));
    bar.append(segment);
    const item = $('<li></li>').append($('<strong></strong>').text(label), $('<span></span>').text(`${modeLabel} · ${time}`));
    if (detail) item.append($('<p></p>').text(detail));
    list.append(item);
  }
  bar.after('<p class="tt-note">Hover over a bar or open the list for details. Bar widths roughly follow durations. Allow extra time for check-in, border checks, rental desks, port queues and breaks.</p>');

  const mainFlights = $('<div class="pcard"><h4><span class="dot"></span>Main flights</h4></div>');
  const inFlight = ([mode]) => mode === 'air' || mode === 'wait';
  const outbound = legs.slice(0, legs.findIndex(leg => !inFlight(leg)));
  const home = legs.slice(legs.findLastIndex(leg => !inFlight(leg)) + 1);
  for (const [label, stages] of [['Outbound', outbound], ['Return', home]]) {
    const row = $('<div class="prow"></div>').appendTo(mainFlights);
    const airports = stages.filter(([mode]) => mode === 'air').map(([, leg]) => leg.split(' → '));
    const routeLabel = [airports[0][0], ...airports.flatMap(leg => leg.slice(1))].join(' → ');
    row.append($('<span></span>').text(label), $('<strong></strong>').text(routeLabel));
  }
  mainFlights.append('<p class="tip"><a href="#air-travel">See flight dates, times and family fares</a></p>');
  grid.prepend(mainFlights);

  section.children('style, .tt-panel').remove();
  section.contents().filter((_, node) => node.type === 'text' && !node.data.trim()).remove();
  section.append(panel.append(grid));
}

module.exports = { addTransportPanel };
