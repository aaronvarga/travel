const west = require('../../src/_data/localTipsWest.cjs');
const east = require('../../src/_data/localTipsEast.cjs');
const portugal = require('../../src/_data/localTipsPortugal.cjs');
const islands = require('../../src/_data/localTipsIslands.cjs');

const regions = {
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
