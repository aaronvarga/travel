'use strict';

const stayBounds = require('../../src/_data/stayMapBounds.json');

function addStayMaps($) {
  const stays = $('#stays').first();
  const cards = stays.find('.plan-grid > .pcard, .bases > .base');
  let count = 0;
  cards.each((_, element) => {
    const card = $(element);
    const namedArea = card.find('.stay-area-name').first();
    const zone = card.find('.prow').filter((_, row) => $(row).children('span').text().trim() === 'Zone').first();
    const area = namedArea.text().trim() || zone.children('strong').text().trim();
    const bounds = stayBounds[area];
    if (!bounds) return;

    const [south,west,north,east] = bounds;
    const fallback = `https://www.openstreetmap.org/#map=17/${(south+north)/2}/${(west+east)/2}`;
    const map = $('<div class="stay-neighborhood-map" role="group"></div>').attr({
      'aria-label': 'Map of '+area,
      'data-stay-bounds': JSON.stringify([[south,west],[north,east]]),
    }).append($('<a class="stay-map-fallback">Open neighborhood map</a>').attr('href',fallback));
    const figure = $('<figure class="stay-neighborhood"></figure>').append(map,
      $('<figcaption>Outlined area shows where to look for lodging.</figcaption>'));
    const description = namedArea.closest('.stay-area');
    if (description.length) {
      const layout = $('<div class="stay-area-layout"></div>');
      description.before(layout);
      layout.append(description,figure);
    } else zone.after(figure);
    count++;
  });
  if (count) $('head').append('<script src="../../assets/js/stay-maps.js?v=openfreemap" defer></script>');
}

module.exports = { addStayMaps };
