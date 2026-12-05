'use strict';

// Each group lists physical places in the order in which the itinerary uses its bases.
// Place entries use label|hashtag, with optional Instagram topic slug and older hashtag.
const ortigia = ['Ortigia', 'Ortigia|ortigia, Piazza Duomo|piazzaduomoortigia, Castello Maniace, Noto, Fontane Bianche, Marzamemi'];
const ionian = ['Giardini Naxos', 'Giardini Naxos, Taormina, Isola Bella|isolabellataormina, Mount Etna|etna, Alcantara Gorge|goledellalcantara'];
const cefalu = ['Cefalù', 'Cefalù|cefalu, La Rocca|roccadicefalu, Cefalù Cathedral|duomodicefalu, Caldura Beach|spiaggiacaldura, Lungomare Giardina|lungomarecefalu'];
const gulf = ['Castellammare del Golfo', 'Castellammare del Golfo, Scopello, Scopello sea stacks|faraglionidiscopello, Zingaro Reserve|riservadellozingaro, Cala Capreria, Guidaloca Bay|guidaloca'];
const trapani = ['Trapani', 'Trapani, Torre di Ligny, Erice, Favignana, Lido Burrone, Cala Rossa|calarossafavignana, San Vito Lo Capo, Trapani salt pans|salineditrapani'];
const venice = ['Venice', 'Venice|venezia, Cannaregio, Rialto Bridge|pontedirialto, St Mark’s Square|piazzasanmarco, Grand Canal|canalgrande, Dorsoduro'];
const rome = ['Rome', 'Rome|roma, Colosseum|colosseo, Trevi Fountain|fontanaditrevi, Pantheon Rome|pantheonroma, Villa Borghese'];
const cascais = ['Cascais', 'Cascais, Boca do Inferno, Sintra, Quinta da Regaleira, Cabo da Roca, Praia da Rainha'];
const lisbon = ['Lisbon', 'Lisbon|lisboa, Alfama, Belém|belem, Parque das Nações|parquedasnacoes'];
const carvoeiro = ['Carvoeiro', 'Carvoeiro, Benagil Cave|benagil, Algar Seco, Praia da Marinha, Ponta da Piedade, Lagos|lagosportugal, Ferragudo'];
const lagos = ['Lagos', 'Lagos|lagosportugal, Meia Praia, Praia do Camilo, Ponta da Piedade, Praia da Luz, Cabo de São Vicente|cabodesaovicente'];
const funchal = ['Funchal', 'Funchal, Pico do Arieiro, Fanal Forest|fanal, Porto Moniz, Ponta de São Lourenço|pontadesaolourenco, Levada das 25 Fontes|25fontes'];
const chania = ['Chania', 'Chania, Chania Old Town|chaniaoldtown, Balos Lagoon|baloslagoon, Elafonissi, Imbros Gorge, Samaria Gorge'];
const rethymno = ['Rethymno', 'Rethymno, Fortezza of Rethymno|fortezzarethymno, Preveli Beach, Kourtaliotiko Gorge'];
const athens = ['Athens', 'Athens|athensgreece, Plaka, Acropolis|acropolisathens, Anafiotika'];
const naxos = ['Naxos', 'Naxos, Naxos Chora|naxoschora, Portara, Agios Prokopios, Apeiranthos'];
const paros = ['Paros', 'Paros, Naoussa|naoussaparos, Kolymbithres, Parikia'];
const milos = ['Milos', 'Milos, Kleftiko, Sarakiniko, Firopotamos, Klima|klimamilos'];
const kefalonia = ['Kefalonia', 'Kefalonia, Sami|samikefalonia, Myrtos Beach, Assos|assoskefalonia, Melissani Cave, Fiskardo, Antisamos Beach'];
const lefkada = ['Lefkada', 'Lefkada, Nydri, Porto Katsiki, Egremni, Kathisma Beach, Agios Nikitas'];
const reykjavik = ['Reykjavík', 'Reykjavík|reykjavik, Hallgrímskirkja|hallgrimskirkja, Sun Voyager, Reykjavík Old Harbour|reykjavikoldharbour'];
const goldenCircle = ['Golden Circle & south coast', 'Þingvellir|thingvellir, Strokkur, Gullfoss, Seljalandsfoss, Skógafoss|skogafoss, Reynisfjara'];
const keflavik = ['Keflavík & Reykjanes', 'Keflavík|keflavik, Reykjanes, Gunnuhver, Blue Lagoon Iceland|bluelagooniceland'];
const forio = ['Forio, Ischia', 'Forio|foriodischia, Chiesa del Soccorso, Citara Beach, Castello Aragonese|castelloaragoneseischia, La Mortella, Sorgeto'];
const cilento = ['Santa Maria di Castellabate', 'Santa Maria di Castellabate, Punta Licosa, Paestum, Palinuro'];
const palau = ['Palau', 'Palau|palausardegna, La Maddalena, Cala Corsara, Spargi, Cala Coticcio, Capo d’Orso|capodorso'];
const bonifacio = ['Bonifacio', 'Bonifacio, Bonifacio Citadel|citadelledebonifacio, Rondinara Beach|rondinara'];
const ogliastra = ['Santa Maria Navarrese', 'Santa Maria Navarrese, Pedra Longa, Cala Goloritzé|calagoloritze, Cala Mariolu, Gulf of Orosei|golfodiorosei'];
const mellieha = ['Mellieħa', 'Mellieħa|mellieha, Għadira Bay|ghadirabay, Comino, Blue Lagoon|bluelagoonmalta, Golden Bay|goldenbaymalta, Għajn Tuffieħa|ghajntuffieha, Valletta, Upper Barrakka Gardens, Mdina'];
const palma = ['Palma', 'Palma|palmademallorca, La Seu Cathedral|catedraldemallorca, Sóller|soller, Port de Sóller|portdesoller, Valldemossa'];
const muro = ['Playa de Muro', 'Playa de Muro, Alcúdia|alcudia, Formentor, Cuevas del Drach, Cala Mondragó|calamondrago'];
const bled = ['Lake Bled', 'Lake Bled|lakebled, Bled Island, Bled Castle, Vintgar Gorge, Lake Bohinj'];
const soca = ['Bovec & Soča Valley', 'Bovec, Soča Valley|socavalley, Great Soča Gorge|velikakoritasoce, Kozjak Waterfall, Tolmin Gorges'];
const piran = ['Piran', 'Piran, Fiesa Beach, Portorož|portoroz, Škocjan Caves|skocjancaves'];
const ljubljana = ['Ljubljana', 'Ljubljana, Ljubljana Castle, Dragon Bridge Ljubljana|zmajskimost'];
const berner = ['Bernese Oberland', 'Lauterbrunnen, Staubbach Falls, Jungfraujoch, Grindelwald First, Männlichen|mannlichen, Lake Brienz|brienzersee'];
const dolomites = ['San Vito di Cadore', 'San Vito di Cadore, Cortina d’Ampezzo|cortinadampezzo, Lago di Braies, Tre Cime di Lavaredo, Seceda, Cinque Torri'];
const trapaniSardinia = ['Trapani', 'Trapani, Torre di Ligny, Erice, Segesta, San Vito Lo Capo, Trapani salt pans|salineditrapani'];
const addPlaces = ([base, places], more) => [base, places + ', ' + more];
const popularGroup = 'Popular destinations';
const cefaluDetails = addPlaces(cefalu, 'Cefalù old harbor|portovecchiocefalu, Porta Pescara|portapescara, Medieval washhouse|lavatoiomedievale, Temple of Diana|tempiodidiana');
const gulfDetails = addPlaces(gulf, 'Castellammare marina|portodicastellammaredelgolfo, Scopello tuna fishery|tonnaradiscopello, Playa beach|spiaggiaplaya, Cala dell’Uzzo|caladelluzzo, Cala Marinella Zingaro|calamarinellazingaro');
const trapaniDetails = addPlaces(trapani, 'Trapani old town|trapanicentro, Mura di Tramontana|muraditramontana, Erice Castle of Venus|castellodivenere, Nubia salt pans|salinedinubia, San Giuliano beach|spiaggiasangiuliano, Bue Marino Favignana|buemarinofavignana, Cala Azzurra Favignana|calaazzurrafavignana, Punta Longa Favignana|puntalongafavignana');

const trips = {
  'mallorca-sicily': [
    [popularGroup, 'Mallorca, Serra de Tramuntana|serradetramuntana, Sicily|sicilia, Palma|palmademallorca, Favignana, Cefalù|cefalu, San Vito Lo Capo'],
    ['Northern Mallorca', 'Playa de Muro, Alcúdia Old Town|alcudia, Platja d’Alcúdia|playadealcudia, Deià|deia, Sóller|soller, Port de Sóller|portdesoller, Sóller tram|tramdesoller, Fornalutx, Formentor, Mirador des Colomer|miradordescolomer, Formentor Beach|playadeformentor, Port de Pollença|portdepollenca, Pollença|pollenca, El Calvari steps|elcalvaripollenca'],
    ['Southeast Mallorca', 'Cala Llombards|calallombards, Santanyí|santanyi, Cala Figuera|calafiguera, S’Amarador|samarador, Cala Mondragó|calamondrago'],
    ['Mallorca alternatives', 'La Seu Cathedral|catedraldemallorca, S’Albufera|salbuferademallorca, Sa Calobra, Torrent de Pareis, Cala Deià|caladeia, Cala Sant Vicenç|calasantvicenc, Cala Molins|calamolins, Cala Agulla, Cala Mesquida, Campanet caves|covesdecampanet'],
    addPlaces(trapaniDetails, 'Erice cable car|funiviaerice, Marsala salt pans|salinedimarsala'), gulfDetails, cefaluDetails,
  ],
  'calabria-sicily': [
    [popularGroup,'Calabria, Sicily|sicilia, Strait of Messina|strettodimessina, Costa degli Dei|costadeglidei, Syracuse|siracusa, Val di Noto|valdinoto, Ricadi'],
    ['Tropea and Capo Vaticano', 'Tropea, Santa Maria dell’Isola|santamariadellisola, Capo Vaticano|capovaticano, Grotticelle, Baia di Riaci, Scilla, Chianalea'], ionian, ortigia,
  ],
  albania: [
    ['Tirana', 'Tirana, Skanderbeg Square, Mount Dajti|dajti'],
    ['Theth', 'Theth, Grunas Waterfall, Blue Eye of Theth|blueeyeoftheth, Valbona Pass, Lake Koman'],
    ['Ksamil', 'Ksamil, Butrint National Park, Gjipe Beach, Porto Palermo, Blue Eye of Sarandë|syriikalter'],
    ['Corfu', 'Corfu, Corfu Old Town|corfuoldtown'],
  ],
  balkans: [
    ['Mostar', 'Mostar, Stari Most, Blagaj Tekke, Kravica Waterfalls'],
    ['Bay of Kotor', 'Kotor, Perast, Our Lady of the Rocks, Sveti Stefan'],
    ['Ksamil', 'Ksamil, Sarandë|sarande, Butrint, Blue Eye of Sarandë|syriikalter'],
    ['Corfu', 'Corfu, Corfu Old Town|corfuoldtown, Paleokastritsa, Porto Timoni'],
  ],
  'california-pacific-coast': [
    ['San Diego', 'San Diego, Balboa Park, Coronado Beach'],
    ['La Jolla or Mission Bay', 'La Jolla Cove, La Jolla Shores, Mission Bay San Diego|missionbaysandiego'],
    ['Santa Barbara', 'Santa Barbara, Santa Barbara Courthouse, Stearns Wharf'],
    ['Monterey or Carmel', 'Monterey Bay, Big Sur, Point Lobos, Carmel-by-the-Sea|carmelbythesea'],
    ['San Francisco', 'San Francisco, Golden Gate Bridge, Alcatraz, Presidio San Francisco|presidiosanfrancisco'],
  ],
  'canary-islands': [
    ['North Tenerife', 'Puerto de la Cruz, Teide, Anaga|anagaruralpark, Playa de las Teresitas, Masca'],
    ['West La Palma', 'La Palma, Caldera de Taburiente, Los Tilos, Roque de los Muchachos, Tazacorte'],
    ['Tenerife airport area', 'Tenerife, Tenerife South Airport|tenerifesouthairport'],
  ],
  crete: [chania,rethymno,['Agios Nikolaos', 'Agios Nikolaos, Spinalonga, Voulisma Beach, Kritsa']],
  croatia: [
    ['Split', 'Split|splitcroatia, Diocletian’s Palace|diocletianspalace, Bačvice Beach|bacvice, Krka National Park, Trogir'],
    ['Hvar Town', 'Hvar, Fortica Hvar|forticahvar, Dubovica, Stari Grad, Pakleni Islands'],
    ['Korčula Town', 'Korčula|korcula, Vela Pržina|velaprzina, Lumbarda, Ston, Mljet National Park'],
  ],
  'dolomites-sardinia': [venice,dolomites,['Cannigione','Cannigione, Costa Smeralda, La Maddalena, La Pelosa'],['Cala Gonone','Cala Gonone, Cala Goloritzé|calagoloritze, Gulf of Orosei|golfodiorosei, Gorropu']],
  'greece-cyclades': [athens,naxos,paros,milos],
  'greece-ionian': [kefalonia,lefkada,['Athens airport area','Athens International Airport|athensinternationalairport']],
  'greece-via-lisbon': [cascais,['Athens airport area','Athens International Airport|athensinternationalairport'],athens,chania,rethymno],
  hawaii: [
    ['Waikīkī', 'Waikīkī|waikiki, Hanauma Bay, Haleʻiwa|haleiwa, Pearl Harbor'],
    ['Kailua-Kona', 'Kailua-Kona|kailuakona, Kealakekua Bay, Hāpuna Beach|hapunabeach, Mauna Kea'],
    ['Volcano Village', 'Volcano Village, Hawaiʻi Volcanoes National Park|hawaiivolcanoesnationalpark, Punaluʻu Black Sand Beach|punaluublacksandbeach, Rainbow Falls Hilo|rainbowfallshilo'],
  ],
  iceland: [reykjavik,goldenCircle,['Höfn & southeast','Höfn|hofn, Jökulsárlón|jokulsarlon, Diamond Beach Iceland|diamondbeachiceland, Vestrahorn, Skaftafell'],keflavik],
  'iceland-ischia-cilento': [reykjavik,forio,cilento,['Fiumicino','Fiumicino, Canale di Fiumicino']],
  'italy-salento-amalfi': [
    ['Gallipoli','Gallipoli, Porto Cesareo, Punta Prosciutto, Pescoluse, Otranto'],
    ['Maratea','Maratea, Cristo Redentore Maratea|cristoredentoremaratea'],
    ['Sorrento','Sorrento, Amalfi, Ravello, Atrani, Procida, Ischia'],
  ],
  'madeira-crete': [funchal,lisbon,chania,rethymno],
  'madeira-kefalonia': [funchal,kefalonia],
  'madeira-mallorca': [funchal,lisbon,palma,muro],
  'madeira-sicily': [funchal,lisbon,cefalu,ionian],
  'maui-kauai': [
    ['Kīhei','Kīhei|kihei, Kamaʻole Beach|kamaolebeach, Molokini, Haleakalā|haleakala, Waiʻānapanapa|waianapanapa'],
    ['Poʻipū','Poʻipū|poipu, Nā Pali Coast|napalicoast, Waimea Canyon, Kalalau Lookout'],
    ['Princeville','Princeville, Hanalei Bay, Kīlauea Point|kilaueapoint, Kēʻē Beach|keebeach, Wailua Falls'],
  ],
  portugal: [cascais,carvoeiro,['Ponta do Sol','Ponta do Sol, Porto Moniz, Seixal, Jardim do Mar, Cabo Girão|cabogirao, Ponta de São Lourenço|pontadesaolourenco']],
  'portugal-algarve-sicily': [carvoeiro,cefalu,ionian],
  'portugal-crete': [cascais,chania,rethymno],
  'portugal-sicily': [cascais,cefalu,ionian],
  'sardinia-corsica': [['Alghero','Alghero, Capo Caccia, Neptune’s Grotto|grottadinettuno, La Pelosa'],bonifacio,ogliastra,['Olbia area','Olbia, Pittulongu, Tavolara']],
  'sardinia-sicily': [palau,trapaniSardinia,['Palermo','Palermo, Ballarò|ballaro, Palermo Cathedral|cattedraledipalermo, Monreale']],
  'short-acadia': [['Bar Harbor','Bar Harbor, Acadia National Park, Sand Beach Acadia|sandbeachacadia, Cadillac Mountain, Jordan Pond, Bass Harbor Head Light']],
  'short-alaska': [['Seward','Seward Alaska, Kenai Fjords, Exit Glacier, Aialik Bay'],['Girdwood','Girdwood, Turnagain Arm, Portage Glacier, Virgin Creek Falls, Alyeska']],
  'short-algarve': [lagos],
  'short-azores': [['Ponta Delgada','Ponta Delgada, Sete Cidades, Lagoa do Fogo, Furnas, Terra Nostra Garden, Mosteiros, Ribeira dos Caldeirões|ribeiradoscaldeiroes']],
  'short-iceland': [reykjavik,['Hella & Hvolsvöllur','Hella Iceland, Hvolsvöllur|hvolsvollur, Seljalandsfoss, Skógafoss|skogafoss, Reynisfjara, Gullfoss'],keflavik],
  'short-ischia': [forio],
  'short-joshua-tree': [
    ['Los Angeles arrival','Hollywood, Hollywood Walk of Fame, TCL Chinese Theatre, Griffith Observatory'],
    ['Joshua Tree','Joshua Tree National Park, Hidden Valley|hiddenvalleyjoshuatree|hidden-valley-joshua-tree|hiddenvalley, Hall of Horrors, Barker Dam||barker-dam-joshua-tree, Arch Rock||arch-rock-joshua-tree, Heart Rock|heartrockjoshuatree|heart-rock-joshua-tree|heartrock, Split Rock||split-rock-joshua-tree|splitrocktrail, Face Rock|facerockjoshuatree, Discovery Trail|discoverytrailjoshuatree'],
    ['More park viewpoints','Cap Rock||cap-rock-joshua-tree, Keys View, Ryan Mountain, Fortynine Palms Oasis, Skull Rock, Cholla Cactus Garden, Joshua Tree sunsets|joshuatreesunset, Joshua Tree at night'],
    ['Pioneertown and the High Desert','Pioneertown, Mane Street|manestreetpioneertown, Pappy & Harriet’s|pappyandharriets, Joshua Tree village|joshuatree, Yucca Valley, Noah Purifoy Outdoor Desert Art Museum|noahpurifoy, Twentynine Palms'],
    ['Palm Springs inspiration','Palm Springs, Downtown Palm Springs, Palm Springs architecture|palmspringsarchitecture, Palm Springs Aerial Tramway, Indian Canyons|indiancanyons, Moorten Botanical Garden, Tahquitz Canyon, Palm Springs Art Museum'],
  ],
  'short-madeira': [funchal],
  'short-portugal': [lisbon,lagos],
  'short-puerto-rico': [['San Juan','Old San Juan, Castillo San Felipe del Morro|elmorro, San Juan Puerto Rico'],['Luquillo','Luquillo, La Monserrate, El Yunque, Cayo Icacos, Laguna Grande Fajardo|lagunagrandefajardo']],
  'short-sicily': [ortigia,ionian],
  sicily: [
    [popularGroup,'Sicily|sicilia, Taormina, Mount Etna|etna, Ortigia, Noto, Cefalù|cefalu, Isola Bella|isolabellataormina'],
    addPlaces(ortigia, 'Syracuse|siracusa, Ortigia market|mercatodiortigia, Fountain of Arethusa|fontearetusa, Greek Theatre of Syracuse|teatrogrecosiracusa, Noto Cathedral|cattedraledinoto, San Lorenzo beach|spiaggiasanlorenzo, Calamosche, Vendicari Reserve|riservadivendicari, Piazza Regina Margherita|piazzareginamargheritamarzamemi'),
    addPlaces(ionian, 'Greek Theatre of Taormina|teatrogrecotaormina, Piazza IX Aprile|piazzaixaprile, Corso Umberto|corsoumbertotaormina, Mazzarò Beach|spiaggiamazzaro, Recanati Beach|spiaggiarecanati, Rifugio Sapienza, Silvestri Craters|craterisilvestri'),
    cefaluDetails,
  ],
  'sicily-coast-to-coast': [gulf,trapani,[ionian[0],ionian[1]+', Ortigia'],cefalu],
  'sicily-malta': [
    [popularGroup,'Malta, Valletta, Blue Lagoon|bluelagoonmalta, Comino, Mdina, Golden Bay|goldenbaymalta, Sicily|sicilia, Favignana, Cefalù|cefalu'],
    addPlaces(mellieha, 'Crystal Lagoon Comino|crystallagooncomino, Santa Marija Bay|santamarijabay, Cirkewwa|cirkewwa, Red Tower Mellieħa|redtowermalta, Għadira Nature Reserve|ghadiranaturereserve, Il-Majjistral Park|majjistralpark, St John’s Co-Cathedral|stjohnscocathedral, Lower Barrakka Gardens'),
    addPlaces(trapaniDetails, 'Castellammare del Golfo, Scopello, Guidaloca Bay|guidaloca, Zingaro Reserve|riservadellozingaro, Scopello sea stacks|faraglionidiscopello, Cala Capreria'),
    cefaluDetails,
  ],
  'sicily-rome': [ortigia,ionian,rome],
  'sicily-west': [
    [popularGroup,'Sicily|sicilia, Favignana, San Vito Lo Capo, Cefalù|cefalu, Scopello, Zingaro Reserve|riservadellozingaro, Trapani, Erice'],
    gulfDetails,
    trapaniDetails,
    cefaluDetails,
  ],
  'slovenia-adriatic': [bled,soca,piran,ljubljana],
  'southern-france': [
    ['Nice','Nice France, Villefranche-sur-Mer|villefranchesurmer, Èze|ezevillage, Antibes, Saint-Jean-Cap-Ferrat|saintjeancapferrat'],
    ['Cassis','Cassis, Port-Miou|portmiou, Calanques National Park|parcnationaldescalanques'],
    ['Aix-en-Provence','Aix-en-Provence|aixenprovence, Plateau de Valensole, Lac de Sainte-Croix|lacdesaintecroix, Avignon, Pont du Gard'],
  ],
  spain: [
    ['Seville','Seville|sevilla, Real Alcázar|realalcazardesevilla, Córdoba Mezquita|mezquitadecordoba'],
    ['Granada','Granada, Alhambra, Albaicín|albaicin, Mirador de San Nicolás|miradordesannicolas'],
    ['Nerja / Torrox Costa','Nerja, Caves of Nerja|cuevadenerja, Frigiliana, Maro, Málaga|malaga'],
  ],
  'switzerland-crete': [berner,chania,rethymno],
  'switzerland-sicily': [berner,[ionian[0],ionian[1]+', Cefalù|cefalu'],ortigia],
  'turkish-riviera': [
    ['Antalya','Antalya, Kaleiçi|kaleici, Mermerli Beach, Konyaaltı|konyaalti, Termessos'],
    ['Kaş or Kalkan','Kaş|kasturkey, Kalkan, Kaputaş Beach|kaputas, Patara Beach, Kekova'],
    ['Fethiye','Fethiye, Ölüdeniz|oludeniz, Saklıkent Gorge|saklikent, Kayaköy|kayakoy, Butterfly Valley|kelebeklervadisi'],
  ],
  'venice-rome-sicily': [venice,rome,ortigia,ionian],
  'venice-sicily': [
    [popularGroup,'Venice|venezia, Grand Canal|canalgrande, Rialto Bridge|pontedirialto, St Mark’s Square|piazzasanmarco, St Mark’s Basilica|basilicadisanmarco, Doge’s Palace|palazzoducalevenezia, Bridge of Sighs|pontedeisospiri, Sicily|sicilia, Cefalù|cefalu, Favignana, San Vito Lo Capo'],
    addPlaces(venice, 'Accademia Bridge|pontedellaccademia, Zattere, Punta della Dogana, Fondamenta della Misericordia, Santa Maria della Salute, Rialto Market|mercatodirialto, Gallerie dell’Accademia|galleriedellaccademia'),
    cefaluDetails,
    gulfDetails,
    trapaniDetails,
  ],
};

const legs = {
  algarve:[carvoeiro],
  mallorca:[palma,muro],
  malta:[mellieha],
  sicily:[ortigia,ionian,cefalu],
  'athens-cyclades':[athens,naxos,paros,milos],
  crete:[chania,rethymno],
  corsica:[bonifacio],
  sardinia:[palau,ogliastra],
  iceland:[reykjavik,goldenCircle,keflavik],
  'ischia-cilento':[forio,cilento],
  kefalonia:[kefalonia],
  lefkada:[lefkada],
  'lisbon-cascais':[lisbon,cascais],
  madeira:[funchal],
  slovenia:[bled,soca,piran,ljubljana],
  switzerland:[berner],
  'venice-dolomites':[venice,dolomites],
};

const scheduledTags = {
  'short-joshua-tree': new Set([
    'hollywood', 'hollywoodwalkoffame', 'tclchinesetheatre', 'griffithobservatory',
    'joshuatreenationalpark', 'hiddenvalleyjoshuatree', 'hallofhorrors', 'barkerdam',
    'archrock', 'heartrockjoshuatree', 'splitrock', 'joshuatreeatnight', 'pioneertown',
    'manestreetpioneertown', 'yuccavalley',
  ]),
  'mallorca-sicily': new Set([
    'playademuro', 'alcudia', 'deia', 'soller', 'portdesoller', 'tramdesoller', 'fornalutx',
    'formentor', 'miradordescolomer', 'playadeformentor', 'pollenca', 'calallombards', 'santanyi',
    'trapani', 'trapanicentro', 'favignana', 'lidoburrone', 'erice', 'funiviaerice',
    'cefalu', 'lungomarecefalu', 'duomodicefalu', 'portovecchiocefalu',
  ]),
};

module.exports = { trips, legs, popularGroup, scheduledTags };
