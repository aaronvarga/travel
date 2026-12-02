import { readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { sectionLabel } from '../../.codex/skills/travel-itinerary/scripts/itinerary-helpers.mjs';

const escape = (text) => text.replace(/[&<>"]/g, (char) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[char]));
const map = (query) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
const anchor = (className, url, label) =>
  `<a class="${className}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;

export function westGuides(photos, urls) {
  const photoAreas = [
    ['Giardini Naxos, Etna and Taormina', 'June 9–12', [
      ['June 9 or another Naxos morning', 'Giardini Naxos promenade', 'Lungomare Tysandros Giardini Naxos', 'naxos', [0,2,3,4],
        'Start on the public seafront. Look for the stone planters where the walkway follows the bend of the bay.',
        'Early for the sun coming up over the Ionian Sea, or late for warm light on the façades.',
        'Use the line of planters as a foreground. At the beach, put the ridge behind a small figure to show the scale of the bay.',
        'Beach and promenade', urls.isolaBella],
      ['June 10 or 11', 'Rifugio Sapienza and the Silvestri craters', 'Crateri Silvestri Rifugio Sapienza', 'etna', [0,1,2,3],
        'Start at the marked lower-crater paths near Rifugio Sapienza when they are open. The higher cable-car area is an optional second viewpoint.',
        'Start in the morning for a clearer chance of seeing the slopes. Low cloud can quickly change the view.',
        'Frame rusty cinders against black lava. A longer lens picks out trail lines and people for scale without leaving the path.',
        'Etna access and safety', urls.etnaAccess],
      ['June 10 or 11', 'Piazza IX Aprile and the Taormina terraces', 'Piazza IX Aprile Taormina', 'taormina', [4,3,5,6],
        'Walk Corso Umberto to the public terrace at Piazza IX Aprile. The theatre view requires separate admission if you decide to go.',
        'Early for a quiet square. Clear morning air gives the best chance of seeing Etna behind the town.',
        'Use the checkerboard paving as a leading line and a longer lens for the roofs, cliffs and sea.',
        'Taormina guide', urls.taormina],
      ['June 10 or 11', 'Isola Bella and Mazzarò', 'Isola Bella viewpoint Via Pirandello Taormina', 'taormina', [0,1,2,6],
        'Start with a public roadside viewpoint from a safe sidewalk or terrace, then use the beach for eye-level views.',
        'When the sun is high, the water color is more visible. Later, the cove gets softer contrast.',
        'Show both halves of the cove with the narrow strip of beach as the link. At water level, use wet pebbles to bring texture into the frame.',
        'Mazzarò cable car', urls.cableTaormina],
    ]],
    ['Cefalù', 'June 12–14', [
      ['June 12 or 13', 'Cefalù sand and old harbor', 'Porta Pescara Cefalù', 'cefalu', [0,1,2,5],
        'Walk from Lungomare Giardina toward the old harbor and Porta Pescara. Use the beach to include both the town and La Rocca.',
        'Late light and blue hour for the waterfront. Early for a quiet harbor and softer light in the lanes.',
        'Bring the curve of the surf in from one corner. Try a tighter frame with the cathedral above the houses once their lights come on.',
        'Cefalù beach access', urls.cefalu],
    ]],
    ['Castellammare del Golfo and Scopello', 'June 14–16', [
      ['June 14', 'Castellammare harbor', 'Belvedere Castellammare del Golfo SS187', 'gulf', [0,1,2,4],
        'Use the signed belvedere above town or stay at harbor level by the fishing boats and castle.',
        'Arrive before sunset and stay into blue hour if the family is still out for dinner.',
        'Make the wide frame from above. At the harbor, use boat reflections and warm windows for tighter compositions.',
        'Castellammare visitor info', urls.castellammare],
      ['June 15', 'Zingaro south trail and Cala Capreria', 'Cala Capreria Riserva dello Zingaro', 'zingaro', [0,1,2,3],
        'Start at the south gate if open. Use marked trail viewpoints and the beach at Cala Capreria when accessible.',
        'Go early for cooler walking. Later morning puts more light into the clear water.',
        'Use dwarf palms to frame a wide view. From the shore, point down into the shallows to show the water and pale stone.',
        'Rules, hours and route updates', urls.zingaro],
      ['June 15', 'Scopello sea stacks', 'Tonnara di Scopello', 'zingaro', [4,6],
        'For the old tonnara and sea-stack frame, use the visitor area when ticketed access is available. Guidaloca is the easy beach fallback.',
        'Late morning emphasizes the water color. Look for shadows on the stacks later in the day.',
        'Try one wide frame with the buildings and stacks, then a tighter frame of a boat beside the limestone.',
        'Tonnara tickets and access', 'https://www.tonnaradiscopello.it/en/tickets/'],
      ['June 15 fallback', 'Guidaloca Bay', 'Spiaggia di Guidaloca', 'zingaro', [7,8],
        'Use the established beach entrances and work from the pebbles or a public view above the bay.',
        'Bright late-morning light shows the water color. Later light works for the headlands.',
        'Follow the pale shore around the bay in one frame. Look down at the changing water color close to the beach in another.',
        'Guidaloca visitor info', urls.guidaloca],
    ]],
    ['Trapani, Favignana, San Vito and Erice', 'June 16–20', [
      ['June 16 or a Trapani evening', 'Trapani old town and Torre di Ligny', 'Torre di Ligny Trapani', 'trapani', [0,1,2,3],
        'Walk west from Corso Vittorio Emanuele toward the end of the peninsula. Use the marked promenade by Torre di Ligny when the sea is calm.',
        'Late light for the seaward walls. Blue hour for the lit streets back near the cathedral.',
        'Follow the seawall into the frame. In the center, use the rhythm of balconies or frame the cathedral at the end of the street.',
        'Trapani visitor info', urls.trapani],
      ['June 17, 18 or 19', 'Favignana harbor and Lido Burrone', 'Lido Burrone Favignana', 'favignana', [3,4,6,7],
        'Catch a few frames in the public harbor after stepping off the ferry, then go to the sandy entry at Lido Burrone.',
        'Morning works for boats. Brighter light helps show where the sand meets the shallow water.',
        'Frame fishing boats with the harbor buildings behind them. At the beach, keep the sand, shallows and ridge in view to show the shape of the bay.',
        'Favignana beaches and island access', urls.favignana],
      ['June 17, 18 or 19', 'Cala Rossa from shore', 'Cala Rossa Favignana', 'favignana', [0,2,5,9],
        'Use a stable set-back viewpoint above Cala Rossa along the established approach. Plan the family swim for Lido Burrone.',
        'Clear midday light makes the pale seabed and blue water stand out.',
        'Shoot wide with a strip of limestone at the bottom, then zoom in on a few anchored boats. The aerial samples show the shape of the cove.',
        'Island beach and access notes', urls.favignana],
      ['June 18 or ferry swap', 'San Vito Lo Capo beach', 'Spiaggia San Vito Lo Capo', 'san-vito', [0,1,2,3],
        'Walk the town beach until the sweep of sand and Monte Monaco line up. Stay in the public beach area.',
        'Early for quieter sand. Brighter light makes the color changes in the water easier to see.',
        'Go low with the wave edge leading toward the mountain. Take a second frame from farther back to give the whole bay room.',
        'San Vito beaches and coast', urls.sanVito],
      ['June 19 or ferry swap', 'Erice lanes and ridge', 'Castello di Venere Erice', 'erice', [0,1,2,3],
        'Follow public lanes through the center and use the public overlooks near the Balio gardens for views toward the coast.',
        'Early for empty lanes. Wait for a clear opening if the ridge is in cloud.',
        'Use the cobbles as a leading line. Bring a longer lens to pick out headlands below from the ridge.',
        'Erice visitor info', urls.erice],
      ['June 19 if the evening stays open', 'Nubia salt pans and windmills', 'Museo del Sale Nubia Paceco', 'saline', [0,1,2,3],
        'Use public access near the windmill and salt museum at Nubia. Keep off the raised working dikes unless a guide takes you there.',
        'Arrive before sunset. Stay for reflections after the sun drops if the public area is still accessible.',
        'Use basin edges as repeating lines and the windmill as a silhouette. Calm evenings give stronger reflections.',
        'Trapani and Paceco salt reserve', urls.salt],
    ]],
  ];
  const paneTitles = ['Where to stand', 'Best light', 'Shot plan', 'Access and hours'];
  const photography = photoAreas.map(([area, dates, spots]) =>
    `<section class="pg-area"><div class="pg-area-head"><p class="pg-eyebrow">${dates}</p><h2>${area}</h2></div>` +
    spots.map(([day, name, pin, group, picks, where, light, shot, label, access]) => {
      const gallery = picks.map((index) => {
        const {src, alt, captionTitle, credit} = photos[`west-${group}`][index];
        return `<button class="pg-gitem" type="button" data-full="${src}" data-cap="${escape(`${captionTitle} · ${credit}`)}" aria-label="Enlarge ${escape(captionTitle)}"><img src="${src}" alt="${escape(alt)}" loading="lazy" decoding="async"></button>`;
      }).join('');
      return `<article class="pg-spot"><div class="pg-spot-head"><p class="pg-tag">${day}</p><h3>${name}</h3>${anchor('pg-map', map(pin), 'Open map')}</div>
<div class="pg-gallery" data-gallery>${gallery}</div><div class="pg-grid">${[where,light,shot,anchor('pg-source',access,label)]
  .map((copy, i) => `<section><h4>${paneTitles[i]}</h4><p>${copy}</p></section>`).join('')}</div></article>`;
    }).join('\n') + '</section>').join('\n');

  const foodAreas = [
    ['Giardini Naxos', 'June 9–12', [
      ['La Spelonca', 'Pizza and seafood', 'Easy first-night dinner in Recanati. The current pizza menu lists a €9 Margherita.', 'Margherita after the long travel day.', urls.naxosPizza],
      ['Ottospikki', 'Pizzeria', 'A second pizza option in Giardini Naxos if the family wants a quick dinner after Etna.', 'Start with a plain pizza. The menu also lists a fries-topped option.', urls.naxosPizza2],
    ]],
    ['Cefalù', 'June 12–14', [
      ['Al Porticciolo', 'Waterfront dinner', 'A sit-down old-town meal after the beach or harbor walk.', 'Pizza and fries are on the published menus.', urls.cefaluPizza],
      ['Fermento', 'Pizzeria', 'An old-town pizza alternative for an evening on foot.', 'Choose a familiar pizza or split a pie for a lighter dinner.', urls.cefaluPizza2],
    ]],
    ['Castellammare del Golfo and Scopello', 'June 14–16', [
      ['Pizzeria Panineria Al Capriccio', 'Pizza and sandwiches', 'A flexible stop for a full pie or sandwiches after the drive.', 'Margherita is on the menu.', urls.gulfPizza, 'Pizzeria Panineria Al Capriccio Castellammare del Golfo'],
      ['Gastronomia Scaraglino', 'Takeaway pizza', 'Pick up pizza by the slice or a full pie and eat by the harbor or at the apartment.', 'Ask what plain slices are ready.', urls.gulfPizza2, 'Gastronomia Scaraglino Castellammare del Golfo'],
      ['Pane Cunzatu Scopello', 'Bakery lunch', 'Try the village’s seasoned bread after Zingaro. Ask what fish and cheese go into the filling if needed.', 'Ask for plain bread or bring a sandwich for the trail.', 'https://www.panecunzatuscopello.it/', 'Pane Cunzatu Scopello'],
    ]],
    ['Trapani', 'June 16–20', [
      ['Pizzeria Calvino', 'Old-town pizza', 'Near the old-town walk. Useful on check-in night or after the Favignana ferry.', 'Share a Margherita and order a smaller second pie if everyone is still hungry.', urls.trapaniPizza, 'Pizzeria Calvino Trapani'],
      ['Osteria San Pietro', 'Trapani specialties', 'The published menu lists busiate alla trapanese with almonds and seafood couscous.', 'Ask about a plain pasta order. Flag any nut or shellfish allergies when you order.', 'https://osteriasanpietro.com/menu/', 'Osteria San Pietro Trapani'],
      ['La Bettolaccia', 'Seasonal dinner', 'A more leisurely dinner near the center when the family is up for local dishes.', 'Check the current menu together or use Calvino for pizza.', 'https://www.labettolaccia.it/', 'La Bettolaccia Trapani'],
    ]],
    ['Favignana, San Vito and Erice', 'June 17–19, flexible', [
      ['Ristorante Nautilus', 'Favignana pizza', 'A village meal if the kitchen hours fit around the ferry and beach.', 'The pizzeria menu lists Margherita. Bring lunch from Trapani if service timing is uncertain.', urls.islandPizza, 'Ristorante Nautilus Favignana'],
      ['Profumi di Cous Cous', 'San Vito sit-down meal', 'A place to try seafood couscous near the beach when everyone wants to sit down.', 'Check service times and the menu first. A grocery picnic is the easy alternative.', 'https://www.ghiblihotel.it/ristoranteprofumidicouscous/', 'Profumi di Cous Cous San Vito Lo Capo'],
      ['Pasticceria Maria Grammatico', 'Erice pastry stop', 'Pick up genovesi, Erice’s custard-filled pastries, while walking the old town.', 'Try one to share before buying a box. Ask about almonds in the other pastries.', 'https://www.mariagrammatico.it/', 'Pasticceria Maria Grammatico Erice'],
    ]],
  ];
  const dining = foodAreas.map(([area, dates, places]) =>
    `<section class="fg-hub"><div class="fg-hub-head"><h2>${area}</h2><span class="fg-hub-days">${dates}</span></div><div class="fg-list">` +
    places.map(([name, type, why, kids, web, pin]) =>
      `<article class="fg-spot"><div class="fg-spot-main"><div class="fg-spot-top"><h3>${name} <span class="fg-tag">${type}</span></h3></div>
<p class="fg-why">${why}</p><p class="fg-meta"><strong>For the kids</strong> ${kids}</p><div class="fg-link-buttons">${anchor('fg-map',map(pin ?? `${name} ${area}`),'Map')} ${anchor('fg-web',web,'Menu or website')}</div></div></article>`).join('\n') +
    '</div></section>').join('\n');

  const guide = (kind, prefix, icon, label, title, details, heading, intro, body) => {
    const peer = JSON.parse(readFileSync(`src/_data/sicily/${kind}Guide.json`, 'utf8'));
    const $ = load(peer.html);
    return `<section id="${kind}-guide" class="divider">${sectionLabel(label, heading)}${$('style').first().toString()}
<details class="${prefix}-wrap"><summary><span class="${prefix}-sum-ico" aria-hidden="true">${icon}</span><span class="${prefix}-sum-txt"><h3>${title}</h3><p>${details}</p></span><span class="${prefix}-chev" aria-hidden="true">▾</span></summary>
<div class="${prefix}-body"><div class="${prefix}-strategy"><div class="${prefix}-strategy-card"><p>${intro}</p></div></div>${body}</div></details>
${$('#pg-lightbox').toString()}${$('script').last().toString()}</section>`;
  };
  return {
    photo: guide('photo','pg','📸','Photographer Guide','Where to shoot in north and west Sicily',
      'Map pins, reference photos, best light and practical access.',
      'From Etna’s craters to the salt pans',
      'Use the good-light windows that fit the family’s day. The photography stops follow the itinerary’s weather swaps for Etna and the Favignana ferry.', photography),
    food: guide('food','fg','🍽️','Food Guide','Where to eat on the Sicily West Coast route',
      'Menu links, map pins and familiar choices for the kids.',
      'Pizza nights, picnic lunches and local specialties',
      'Keep breakfast at the apartment and a picnic in reserve on beach days. Check June 2027 hours before relying on a kitchen between ferry sailings or after a long drive.', dining),
  };
}
