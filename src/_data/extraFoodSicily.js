const areas = {
  ortigia: {
    area: 'Ortigia',
    options: [
      {
        name: '4Formaggi Ortigia', type: 'Pizza · easy dinner', address: 'Via Trieste 8, Siracusa',
        order: 'Margherita or marinara for the kids. Adults can try a house pizza with Sicilian toppings.',
        why: 'Near the market end of Ortigia. The restaurant publishes both simple pizzas and takeaway ordering, useful after a transfer day.',
        url: 'https://www.4formaggiortigia.it/en/menu/pizza/', sourceLabel: 'Pizzeria menu',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g187891-d26812406-Reviews-4Formaggi-Syracuse_Province_of_Syracuse_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Caseificio Borderi', type: 'Market sandwich', address: 'Via Emanuele de Benedictis 6, Siracusa',
        order: 'Ask for a small prosciutto and mozzarella sandwich with the vegetables left off. Share a bigger market sandwich.',
        why: 'A lunch stop for market morning. The long sandwich line turns up in visitor reports, so keep Fratelli Burgio as the nearby fallback.',
        url: 'https://www.multimenu.it/wp-content/uploads/clienti/caseificio-borderi/MENU02.pdf', sourceLabel: 'Caseificio menu',
        reviewUrl: 'https://www.tripadvisor.com/Restaurant_Review-g187891-d2441975-Reviews-Caseificio_Borderi-Syracuse_Province_of_Syracuse_Sicily.html', reviewLabel: 'Diner reviews and line reports',
      },
      {
        name: 'Fratelli Burgio', type: 'Salumeria · lunch or picnic', address: 'Piazza Cesare Battisti, Ortigia, Siracusa',
        order: 'Choose a cheese and cured-meat board and set aside a few plain bites for the kids. Ask what bread is available.',
        why: 'Useful for a quick lunch or supplies near the market before driving to a beach.',
        url: 'https://fratelliburgio.com/en-eu/pages/il-menu-della-salumeria', sourceLabel: 'Salumeria menu',
      },
      {
        name: 'Casa Trimarchi', type: 'Sicilian sit-down dinner', address: 'Via Laberinto 1–5, Siracusa',
        order: 'Try seasonal pasta and a vegetable side. Ask about plain pasta before reserving if the kids need it.',
        why: 'An old-town dinner near the Duomo with seasonal produce from the family farm. A good choice when everyone wants to sit and linger.',
        url: 'https://www.casatrimarchi.it/', sourceLabel: 'Restaurant and sample menu',
        reviewUrl: 'https://www.tripadvisor.com/Restaurant_Review-g187891-d17848324-Reviews-Casa_Trimarchi_Ortigia-Syracuse_Province_of_Syracuse_Sicily.html', reviewLabel: 'Diner reviews',
      },
    ],
  },
  southeast: {
    area: 'Noto and Marzamemi day trips',
    options: [
      {
        name: 'Caffè Sicilia', type: 'Granita and pastry · Noto', address: 'Corso Vittorio Emanuele 125, Noto',
        order: 'Try an almond granita and brioche. Ask which fruit granitas are on that day.',
        why: 'A stop on the main baroque street. The granita and pastry are the reason to go. Pair it with sightseeing and keep lunch flexible.',
        url: 'https://www.caffesicilia.it/wp-content/uploads/2026/05/eng-12-menu-A5.pdf', sourceLabel: 'Café menu',
        reviewUrl: 'https://www.reddit.com/r/sicily/comments/1lqypek/best_granita_in_southeastern_sicily/', reviewLabel: 'Traveler discussion on granita in southeast Sicily',
      },
      {
        name: 'Cortile Arabo', type: 'Seafood splurge · Marzamemi', address: 'Vicolo Villadorata, Marzamemi',
        order: 'Choose from the seafood menu. Call first if you need a plain children’s dish or prefer the more casual osteria menu.',
        why: 'A sit-down village meal for a day you are already spending near Marzamemi. Allow a proper lunch window between the village and the beach.',
        url: 'https://www.cortilearabo.it/osteria/', sourceLabel: 'Osteria menu',
        reviewUrl: 'https://guide.michelin.com/en/sicilia/marzamemi/restaurant/cortile-arabo', reviewLabel: 'Michelin Guide',
      },
    ],
  },
  naxos: {
    area: 'Giardini Naxos and Taormina',
    options: [
      {
        name: 'Gambrinus', type: 'Seafront pizza and seafood', address: 'Lungomare Tysandros 80, Giardini Naxos',
        order: 'Choose a simple pizza for the kids. Adults can order one of the fish pastas or local seafood mains.',
        why: 'On the promenade with a view up to Taormina. A good fallback when the family wants dinner near the beach rather than another trip uphill.',
        url: 'https://www.ristorantegambrinus.com/pizzeria', sourceLabel: 'Pizzeria',
      },
      {
        name: 'La Cambusa', type: 'Harbor dinner option', address: 'Via Schisò 3, Giardini Naxos',
        order: 'Check whether the pizzeria is serving at your hour. If so, split a plain pizza and let adults try seafood.',
        why: 'Convenient at the Schisò end of the waterfront, especially after the archaeological park or a boat day.',
        url: 'https://www.tripadvisor.com/Restaurant_Review-g194774-d3470333-Reviews-La_Cambusa-Giardini_Naxos_Province_of_Messina_Sicily.html', sourceLabel: 'Listing and diner reviews',
      },
      {
        name: 'Pasticceria Casablanca Franco', type: 'Beachfront pastry stop', address: 'Via Umberto I 6, Giardini Naxos',
        order: 'Share a cannolo, get gelato or choose a plain brioche for breakfast.',
        why: 'An easy waterfront stop. Travelers describe using it for both breakfast and an afternoon gelato. Aim for the Via Umberto address since there is another Casablanca in town.',
        url: 'https://www.tripadvisor.com/Restaurant_Review-g194774-d4745241-Reviews-Pasticceria_Casablanca_Franco-Giardini_Naxos_Province_of_Messina_Sicily.html', sourceLabel: 'Shop listing and diner reviews',
      },
      {
        name: 'Pizzeria Villa Zuccaro', type: 'Taormina pizza garden', address: 'Piazza Carmine 5, Taormina',
        order: 'Order a Margherita for the kids and share a second pizza with local toppings.',
        why: 'An easy meal on the Taormina town day near Porta Catania. Use the restaurant booking page if you want a particular dinner time.',
        url: 'https://www.villazuccaro.com/prenota-pizzeria/', sourceLabel: 'Pizzeria and booking',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g187892-d1577246-Reviews-Pizzeria_Villa_Zuccaro-Taormina_Province_of_Messina_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Bam Bar', type: 'Taormina granita break', address: 'Via di Giovanni 45, Taormina',
        order: 'Granita with brioche. Let the kids choose among the day’s fruit flavors.',
        why: 'Fits a short stop on a Taormina walking day. Visitors praise the granita and brioche and report variable waits. Skip the line when the kids need food right away.',
        url: 'https://www.tripadvisor.com/Restaurant_Review-g187892-d1524359-Reviews-Bam_Bar-Taormina_Province_of_Messina_Sicily.html', sourceLabel: 'Listing and line reports',
      },
    ],
  },
  cefalu: {
    area: 'Cefalù',
    options: [
      {
        name: 'Bottega Tivitti', type: 'Beachfront pizza and burgers', address: 'Lungomare Giuseppe Giardina 7, Cefalù',
        order: 'Pizza or a burger with preferred toppings. Adults can order seafood pasta from the same menu.',
        why: 'A practical post-beach table on the Lungomare. Its menu covers both easy food and seafood, so nobody needs a second stop.',
        url: 'https://www.bottegativitti.it/en/english-menu-bottega-tivitti-cefalu/', sourceLabel: 'Restaurant menu',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g194726-d7991218-Reviews-Tivitti_Bottega_Pizzeria-Cefalu_Province_of_Palermo_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'White Horse', type: 'Family-run pizzeria', address: 'Via Roma 106, Cefalù',
        order: 'Keep it simple with pizza or choose a pasta from the menu.',
        why: 'A fallback a short walk inland from the Lungomare when the seafront tables are busy.',
        url: 'https://www.cefalu.website/en/pizza/white-horse/itm/270/', sourceLabel: 'Cefalù visitor listing',
        reviewUrl: 'https://restaurantguru.com/White-Horse-Cefalu', reviewLabel: 'Diner reviews and menu photos',
      },
      {
        name: 'La Brace', type: 'Small old-town dinner', address: 'Via XXV Novembre 10, Cefalù',
        order: 'Choose one of the Sicilian pastas or grilled mains. Check ahead if the kids need plain pasta.',
        why: 'A change from the waterfront pizza routine. Reserve if you want to eat at a specific time after a La Rocca climb.',
        url: 'https://ristorantelabrace.com/IT/Menu.aspx', sourceLabel: 'Restaurant menu',
        reviewUrl: 'https://cefalu.it/en/food-en/restaurants/la-brace/', reviewLabel: 'Local Cefalù restaurant guide',
      },
      {
        name: 'L’Angolo delle Dolcezze', type: 'Gelato and pastries', address: 'Via Pietro Novelli, EGV Center, Cefalù',
        order: 'Choose gelato or take pastries back for the next morning.',
        why: 'A useful break near the station side of town. Pair it with a grocery run or a walk inland from the beach.',
        url: 'https://www.tripadvisor.it/Restaurant_Review-g187886-d3416895-Reviews-L_Angolo_Delle_Dolcezze_Pasticceria_Gelateria-Sicily.html', sourceLabel: 'Shop listing and diner reviews',
      },
    ],
  },
  castellammare: {
    area: 'Castellammare del Golfo and Scopello',
    options: [
      {
        name: 'Canale Vecchio Pizzeria', type: 'Harbor pizza', address: 'Via Don Leonardo Zangara 33, Castellammare del Golfo',
        order: 'Ask for a simple tomato and mozzarella pizza. Share one with more toppings if everyone wants a taste.',
        why: 'A practical dinner on the harbor walk, especially before the first grocery shop.',
        url: 'https://www.thefork.it/ristorante/canale-vecchio-pizzeria-r543177', sourceLabel: 'Menu, address and booking',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g608929-d17839864-Reviews-Canale_Vecchio_Pizzeria-Castellammare_del_Golfo_Province_of_Trapani_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Egesta Mare', type: 'Sicilian seafood dinner', address: 'Via Fiume 10, Castellammare del Golfo',
        order: 'Try sweet-and-sour tuna or a seafood first course. Ask about plain pasta when reserving.',
        why: 'A good town dinner after a beach day when adults want a seafood meal. Choose the pizzeria on an evening when simple food comes first.',
        url: 'https://www.egestamare.it/en', sourceLabel: 'Restaurant specialties and address',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g608929-d953337-Reviews-Ristorante_Egesta_Mare-Castellammare_del_Golfo_Province_of_Trapani_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Gelateria Vernaci', type: 'Gelato · town-center walk', address: 'Corso Bernardo Mattarella 40, Castellammare del Golfo',
        order: 'Pick gelato or look for fruit granita and brioche.',
        why: 'Easy to combine with a town-center walk. The shop posts its own product page and visitors describe both gelato and brioche.',
        url: 'https://www.vernaci.it/gelateria/', sourceLabel: 'Gelateria',
        reviewUrl: 'https://www.tripadvisor.com/Restaurant_Review-g608929-d7018562-Reviews-Gelateria_Vernaci-Castellammare_del_Golfo_Province_of_Trapani_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Bar Nettuno', type: 'Scopello patio lunch', address: 'Baglio Isonzo, Scopello',
        order: 'Look for a light lunch or local pasta. Use a bakery picnic if you need something fast and portable.',
        why: 'A village stop after the cove or reserve. It gives everyone a seat in Scopello before the drive back.',
        url: 'https://www.tripadvisor.it/Restaurant_Review-g1199297-d2703810-Reviews-Ristorante_Bar_Nettuno-Scopello_Castellammare_del_Golfo_Province_of_Trapani_Sici.html', sourceLabel: 'Restaurant listing and diner reviews',
      },
    ],
  },
  trapani: {
    area: 'Trapani and Erice',
    options: [
      {
        name: 'Pizzeria Stefy', type: 'Trapani-style pizza · sit down or takeaway', address: 'Viale Duca d’Aosta 11, Trapani',
        order: 'Keep the kids’ pizza simple and ask about the traditional Trapani toppings on one pie for the table.',
        why: 'A family pizza backup near the western end of the old town. Check evening hours and call ahead for takeaway if everyone is worn out after the hydrofoil.',
        url: 'https://www.tripadvisor.com/Restaurant_Review-g494955-d1584580-Reviews-Pizzeria_Stefy-Trapani_Province_of_Trapani_Sicily.html', sourceLabel: 'Address, ordering and diner reviews',
        reviewUrl: 'https://www.youtube.com/watch?v=YUFhA977gh8', reviewLabel: 'Traveler video on Trapani-style pizza',
      },
      {
        name: '210 Grammi', type: 'Fresh pasta workshop', address: 'Via Giardini 14, Trapani',
        order: 'Adults can try the busiate. Ask whether the kitchen can serve a simple small pasta for the kids before ordering.',
        why: 'The kitchen makes pasta in view. It gives the kids something to watch and fits a Trapani evening without another drive.',
        url: 'https://www.210grammi.it/en/trapani-what-to-eat-menu/', sourceLabel: 'Restaurant menu',
        reviewUrl: 'https://www.thefork.it/ristorante/210-grammi-trapani-r200985', reviewLabel: 'Diner reviews and booking',
      },
      {
        name: 'Cantina Siciliana', type: 'Traditional Trapani dinner', address: 'Via Giudecca, Trapani',
        order: 'Try fish couscous or pasta with Trapani-style pesto, which contains almonds. Tomato bruschetta is a simpler side.',
        why: 'A local option for the couscous dinner. A Sicily forum recommendation also singles it out for that dish.',
        url: 'https://www.cantinasiciliana.it/menu/', sourceLabel: 'Restaurant menu',
        reviewUrl: 'https://www.reddit.com/r/sicily/comments/1sfvnag/restaurant_recs_for_trapani_and_erice/', reviewLabel: 'Trapani dining discussion',
      },
      {
        name: 'Pasticceria Colicchia', type: 'Old-town granita', address: 'Via delle Arti and Via dei Crociferi, Trapani',
        order: 'Share granita with brioche and choose whatever fruit flavor is on that day.',
        why: 'A short stop on an old-town walk after the ferry or before heading to the sea walls.',
        url: 'https://www.pasticceriacolicchia.com/', sourceLabel: 'Pasticceria',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g494955-d4070128-Reviews-Pasticceria_Colicchia-Trapani_Province_of_Trapani_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Antica Pasticceria del Convento', type: 'Erice pastry alternative', address: 'Via Vittorio Emanuele, Erice',
        order: 'Share a custard-filled genovese and choose a second pastry to compare.',
        why: 'An additional Erice stop if you want to compare its pastries with Maria Grammatico’s or keep moving past a long line.',
        url: 'https://www.gamberorosso.it/ristoranti/erice-sicilia-pasticceria/', sourceLabel: 'Gambero Rosso guide to Erice bakeries',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g194757-d3475957-Reviews-or45-Antica_Pasticceria_del_Convento-Erice_Province_of_Trapani_Sicily.html', reviewLabel: 'Diner reviews',
      },
    ],
  },
  favignana: {
    area: 'Favignana ferry day',
    options: [
      {
        name: 'La Pinnata', type: 'Seafood or simple lunch · harbor town', address: 'Via Giuseppe Garibaldi 41, Favignana',
        order: 'Try the local seafood and ask about a simple pasta for the kids before sitting down.',
        why: 'Near the harbor-town end of the ride. Eat here before the ferry if you want a proper lunch and have enough time.',
        url: 'https://www.thefork.com/restaurant/la-pinnata-r500333/menu', sourceLabel: 'Restaurant menu and address',
        reviewUrl: 'https://www.tripadvisor.com/Restaurant_Review-g657290-d3323337-Reviews-La_Pinnata-Isola_di_Favignana_Aegadian_Islands_Islands_of_Sicily_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Lido Punta Burrone', type: 'Beach bar and lunch', address: 'Lido Burrone beach, Favignana',
        order: 'Ask the bar for the day’s light snacks or check the restaurant menu when you arrive.',
        why: 'An option right at the sandy beach if no one wants to pack up for lunch. Bring a small backup snack in case beach service has limited hours.',
        url: 'https://www.lidopuntaburrone.it/bar-and-ristorante', sourceLabel: 'Beach bar and restaurant',
      },
      {
        name: 'La Pasticceria FC', type: 'Cannoli and takeaway snacks', address: 'Via Giuseppe Garibaldi 28, Favignana',
        order: 'Get a cannolo to share. Check the counter for savory options if you need a snack for the ride.',
        why: 'Good on the way back through town. Multiple visitors report a long line. Leave enough time for the hydrofoil or save dessert for Trapani.',
        url: 'https://www.tripadvisor.com/Restaurant_Review-g657290-d2211662-Reviews-La_Pasticceria_FC-Isola_di_Favignana_Aegadian_Islands_Islands_of_Sicily_Sicily.html', sourceLabel: 'Shop listing and queue reports',
      },
    ],
  },
  sanVito: {
    area: 'San Vito Lo Capo beach day',
    options: [
      {
        name: 'Lo Stagnone Gastronomia', type: 'Takeaway · couscous and arancine', address: 'Via Savoia 165, San Vito Lo Capo',
        order: 'Share couscous and let the kids choose an arancina or another savory item from the counter.',
        why: 'The takeaway counter keeps the beach day flexible. Look for the Via Savoia address to find the gastronomy counter rather than the sit-down restaurant of the same name.',
        url: 'https://lostagnonegastronomia.it/', sourceLabel: 'Gastronomia and address',
        reviewUrl: 'https://www.tripadvisor.it/Restaurant_Review-g656840-d3217396-Reviews-Lo_Stagnone_2_Gastronomia-San_Vito_lo_Capo_Province_of_Trapani_Sicily.html', reviewLabel: 'Diner reviews',
      },
      {
        name: 'Pizzeria Da Salvo', type: 'Pizza after the beach', address: 'Via Savoia, San Vito Lo Capo',
        order: 'Try a simple pizza or split a more substantial order before driving back.',
        why: 'An easy fallback for a picky dinner. Check kitchen hours if you are coming straight off the beach in midafternoon.',
        url: 'https://www.sluurpy.it/san-vito-lo-capo/ristorante/173081/pizzeria-da-salvo', sourceLabel: 'Menu and diner listing',
      },
      {
        name: 'Gelateria Belli Freschi', type: 'Caldofreddo · San Vito dessert', address: 'Via Savoia 107, San Vito Lo Capo',
        order: 'Share a caldofreddo, the local ice-cream dessert with hot chocolate sauce, or choose individual cones.',
        why: 'Fits the walk away from the beach. Several travelers mention evening queues, so try it earlier if dinner is back in Trapani.',
        url: 'https://www.tripadvisor.it/Restaurant_Review-g656840-d2306408-Reviews-Gelateria_Belli_Freschi-San_Vito_lo_Capo_Province_of_Trapani_Sicily.html', sourceLabel: 'Gelateria listing and diner reviews',
      },
    ],
  },
  palermo: {
    area: 'Palermo old town',
    options: [
      {
        name: 'Frida Pizzeria', type: 'Classic pizza evening', address: 'Piazza Sant’Onofrio 37–38, Palermo',
        order: 'Choose a classic pizza for the kids and share a house pizza if everyone wants to compare.',
        why: 'A family dinner just off the busy Via Maqueda pedestrian route. Book if returning to the airport early the next day and you want an early evening.',
        url: 'https://www.fridapizzeria.it/', sourceLabel: 'Pizzeria and booking',
      },
      {
        name: 'Ke Palle', type: 'Takeaway arancine', address: 'Via Maqueda 270, Palermo',
        order: 'Try the classic ragù or ham-and-cheese filling, depending on what’s at the counter.',
        why: 'A quick Palermo taste midway between Quattro Canti and Teatro Massimo when a sit-down meal would cost too much time.',
        url: 'https://www.kepalle.it/menu-prodotti/', sourceLabel: 'Arancina menu',
        reviewUrl: 'https://www.touringclub.it/destinazioni/palermo/mangiare/259776-ke-palle', reviewLabel: 'Touring Club Italiano',
      },
      {
        name: 'Antica Focacceria San Francesco', type: 'Historic counter and dining room', address: 'Via Alessandro Paternostro 58, Palermo',
        order: 'Try panelle, the chickpea fritters, and one of the potato croquettes. Keep the stronger-flavored offal sandwich for anyone who asks for one.',
        why: 'A convenient place to try several kinds of Palermo street food together in the Kalsa.',
        url: 'https://www.thefork.com/restaurant/antica-focacceria-san-francesco-r872617/menu', sourceLabel: 'Restaurant menu and booking',
        reviewUrl: 'https://elpais.com/elviajero/2026-02-19/claves-para-redescubrir-palermo-la-gran-escapada-en-sicilia.html', reviewLabel: 'El País Palermo food and neighborhoods guide',
      },
      {
        name: 'Casa Stagnitta', type: 'Coffee, granita and gelato', address: 'Discesa dei Giudici 46, Palermo',
        order: 'Order coffee for adults and fruit granita or gelato for the kids.',
        why: 'A useful reset between Piazza Pretoria, the Martorana and a walk through the Kalsa.',
        url: 'https://www.casastagnitta.it/', sourceLabel: 'Café and gelateria',
      },
    ],
  },
};

const east = ['ortigia', 'southeast', 'naxos'];
const west = ['castellammare', 'trapani', 'favignana', 'sanVito', 'cefalu'];
const northAndEast = ['cefalu', 'palermo', 'naxos'];
const routes = {
  sicily: [...east, 'cefalu'],
  'mallorca-sicily': west.filter(base => base !== 'castellammare'),
  'sicily-west': west,
  'venice-rome-sicily': east,
  'venice-sicily': ['cefalu', 'castellammare', 'trapani', 'favignana', 'sanVito'],
  'sicily-rome': east,
  'portugal-sicily': northAndEast,
  'madeira-sicily': northAndEast,
  'portugal-algarve-sicily': northAndEast,
  'sicily-malta': ['trapani', 'favignana', 'castellammare', 'cefalu'],
  'short-sicily': east,
  'sardinia-sicily': ['trapani', 'castellammare', 'sanVito', 'palermo'],
  'calabria-sicily': ['naxos', 'ortigia'],
  'sicily-coast-to-coast': ['castellammare', 'trapani', 'favignana', 'sanVito', 'naxos', 'cefalu'],
  'switzerland-sicily': ['naxos', 'cefalu', 'ortigia', 'southeast'],
};

module.exports = Object.fromEntries(
  Object.entries(routes).map(([slug, stops]) => [slug, stops.map(stop => areas[stop])]),
);
