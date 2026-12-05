const west = require('../../src/_data/localTipsWest.cjs');
const east = require('../../src/_data/localTipsEast.cjs');
const portugal = require('../../src/_data/localTipsPortugal.cjs');
const islands = require('../../src/_data/localTipsIslands.cjs');

const regions = {
  calabria: ['Tropea, Capo Vaticano and the strait', [
    { place: 'Tropea', title: 'Start at the harbor when carrying beach gear', advice: 'The town is above the beach. If you stay up top, choose a single beach-to-town trip in the afternoon. Use the harbor approach for an easier start with towels and shade.', sources: [['Calabria coast guide', 'https://calabriastraordinaria.it/en/places/beaches-tropea'], ['Italian tourism · Tropea', 'https://www.italia.it/en/calabria/tropea']] },
    { place: 'Capo Vaticano', title: 'Keep the swim flexible and make Grotticelle the main outing', advice: 'Use the main sand, and save exposed rocky shelves for calm days. Take water shoes and plan shade before walking down.', sources: [['Calabria regional coast guide', 'https://calabriastraordinaria.it/en/travel-tips/holidays-in-capo-vaticano-between-dream-beaches-and-sea'], ['Civil Protection wind and sea guidance', 'https://rischi.protezionecivile.gov.it/en/approfondimento/meteo-hydro-risk-are-you-prepared/']] },
    { place: 'Scilla', title: 'Leave the ferry and lunch on the same travel day', advice: 'Walk the fishing lanes at Chianalea if you have time. Skip the stop if traffic is heavy and avoid booking dinner before Naxos check-in.', sources: [['Scilla visitor guide', 'https://calabriastraordinaria.it/en/destinations/scilla'], ['Strait ferry operator', 'https://www.carontetourist.it/en/strait-messina']] },
  ]],
  castellammare: ['Castellammare and Scopello', west.castellammare],
  trapani: ['Trapani and the mainland coast', west.trapani.slice(2)],
  favignana: ['Favignana and the ferry', west.trapani.slice(0, 2)],
  cefalu: ['Cefalù', west.cefalu],
  palermo: ['Palermo', west.palermo],
  malta: ['Mellieħa, Comino and Malta’s coast', west.malta],
  venice: ['Venice', west.venice],
  ortigia: ['Ortigia and southeast Sicily', east.ortigia],
  taormina: ['Giardini Naxos, Taormina and Etna', east.taormina],
  rome: ['Rome', east.rome],
  cascais: ['Cascais and Lisbon', portugal.cascais],
  algarve: ['Carvoeiro and the Algarve', portugal.algarve],
  madeira: ['Madeira', portugal.madeira],
  mallorca: ['Mallorca', portugal.mallorca],
  palau: ['Palau and La Maddalena', islands.palau],
  sardinia: ['Alghero, Ogliastra and Olbia', islands.sardinia],
  corsica: ['Bonifacio and southern Corsica', islands.corsica],
};

const routes = {
  'calabria-sicily': ['calabria', 'taormina', 'ortigia'],
  sicily: ['ortigia', 'taormina', 'cefalu'],
  'sicily-west': ['castellammare', 'trapani', 'favignana', 'cefalu'],
  'venice-rome-sicily': ['venice', 'rome', 'ortigia', 'taormina'],
  'venice-sicily': ['venice', 'cefalu', 'castellammare', 'trapani', 'favignana'],
  'sicily-rome': ['ortigia', 'taormina', 'rome'],
  'portugal-sicily': ['cascais', 'cefalu', 'palermo', 'taormina'],
  'madeira-sicily': ['madeira', 'cefalu', 'palermo', 'taormina'],
  'portugal-algarve-sicily': ['algarve', 'cefalu', 'palermo', 'taormina'],
  'sicily-malta': ['malta', 'trapani', 'favignana', 'castellammare', 'cefalu'],
  'short-sicily': ['ortigia', 'taormina'],
  'mallorca-sicily': ['mallorca', 'trapani', 'favignana', 'cefalu'],
  'madeira-mallorca': ['madeira', 'mallorca'],
  'sardinia-corsica': ['sardinia', 'corsica'],
  'sardinia-sicily': ['palau', 'trapani', 'castellammare', 'palermo'],
  'sicily-coast-to-coast': ['castellammare', 'trapani', 'favignana', 'taormina', 'cefalu'],
};

function addLocalTips($, section, slug) {
  const destinations = routes[slug];
  if (!destinations) return;
  const heading = section.children('.section-label');
  heading.children('p').not('.eyebrow').remove();
  heading.append('<p>Local guides and firsthand reports, with a specific step or fallback for each stop.</p>');
  section.children().not('.section-label').remove();

  for (const destination of destinations) {
    const [name, tips] = regions[destination];
    const group = $('<div class="local-tip-group"></div>').appendTo(section);
    group.append($('<h3></h3>').text(name));
    const grid = $('<div class="local-tip-grid"></div>').appendTo(group);
    for (const tip of tips) {
      const card = $('<article class="local-tip-card"></article>').appendTo(grid);
      card.append($('<p class="local-tip-place"></p>').text(tip.place));
      card.append($('<h4></h4>').text(tip.title), $('<p></p>').text(tip.advice));
      const sources = $('<ul class="local-tip-sources" aria-label="Sources"></ul>').appendTo(card);
      for (const [label, href] of tip.sources) {
        const link = $('<a target="_blank" rel="noopener noreferrer"></a>').attr('href', href).text(label);
        sources.append($('<li></li>').append(link));
      }
    }
  }
}

module.exports = { addLocalTips };
