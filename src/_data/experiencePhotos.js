const local = (file, alt) => ({ src: 'assets/img/' + file, alt });
const beachPhotos = require('./beachGuidePhotos');

module.exports = {
  'https://www.caib.es/sites/espaisnaturalsprotegits/es/parque_natural_de_se_albufera_de_mallorca/': local('mallorca-sicily/google_salbufera_reed_canal_01.jpg', 'A still canal between walls of reeds at S’Albufera'),
  'https://trendesoller.com/eng/faqs': local('madeira-mallorca/google_soller_tram_palm_promenade_05.jpg', 'The wooden tram runs alongside the Port de Sóller promenade'),
  'https://covesdecampanet.com/en/visit': local('mallorca-sicily/google_campanet_cave_01.jpg', 'Limestone formations deep inside Campanet caves'),
  'https://bikehiremallorca.com/bikes/specialized-turbo-levo-sl-kids/': local('mallorca-sicily/operator_specialized_turbo_levo_sl_kids.jpg', 'The orange 24-inch Specialized Turbo Levo SL Kids listed for rent'),

  'https://www.lokki.rent/it/punto-noleggio/noleggioisidoro/default': beachPhotos.lidoburrone,
  'https://www.lidoonbike.it/': beachPhotos.lidodivenezia,
  'https://ebike.mt/': beachPhotos.ramlabay,
  "https://museovetro.visitmuve.it/en/muve-education/families/": {
    "src": "assets/img/experience-guides/google_glass_furnace_murano_01.jpg",
    "alt": "Families watch a glassworking demonstration at the Abate Zanetti Glass School on Murano",
    "source": "https://museovetro.visitmuve.it/en/muve-education/families/",
    "imageSource": "https://museovetro.visitmuve.it/wp-content/uploads/sites/11/2026/10/Vetro-Abate-Zanetti.jpg"
  },
  "https://palazzoducale.visitmuve.it/en/layout-and-collections/special-itineraries/": {
    "src": "assets/img/experience-guides/google_doges_palace_prison_corridor_01.jpg",
    "alt": "Stone corridor and cell doors in the Pozzi prisons at the Doge’s Palace",
    "source": "https://palazzoducale.visitmuve.it/en/layout-and-collections/special-itineraries/",
    "imageSource": "https://palazzoducale.visitmuve.it/wp-content/uploads/sites/2/2025/06/MUVE-DUCALE-I-Pozzi.jpg"
  },
  "https://www.teatrodeipupisiracusa.it/visite-guidate/": {
    "src": "assets/img/experience-guides/google_ortigia_sicilian_puppets_01.jpg",
    "alt": "Armored Sicilian puppets facing each other on stage in Syracuse",
    "source": "https://www.siracusaturismo.net/mobile/mscheda.asp?ID=211",
    "imageSource": "https://siracusaturismo.net/public/schede/Teatro_pupi_Siracusa_particolare.jpg"
  },
  "https://cioccolato-artigianale.it/crea-la-tua-tavoletta": {
    "src": "assets/img/experience-guides/google_modica_chocolate_workshop_01.jpg",
    "alt": "Chocolate being poured into a mold at the Modica workshop",
    "source": "https://freedome.it/en/activity/create-your-own-chocolate-bar-modica-chocolate-workshop/",
    "imageSource": "https://cdn.freedome.it/listing/286223/kAH056bkyAnKQASAfJh6iQj9LOfOjRrN0XUPMeoE.jpg?width=1400"
  },
  "https://esplora.org.mt/prices/": {
    "src": "assets/img/experience-guides/google_esplora_kalkara_planetarium_01.jpg",
    "alt": "Esplora’s spherical planetarium at Villa Bighi seen from the Kalkara waterfront",
    "source": "https://www.getyourguide.es/centro-de-ciencias-interactivas-esplora-l193122/",
    "imageSource": "https://cdn.getyourguide.com/img/location/234acf1d5112cacd79b259f5264913e977d81f6f917b706684a03e187f4f2d1f.jpeg/99.jpg"
  },
  "https://limestoneheritage.com/stone-carving/": {
    "src": "assets/img/experience-guides/google_siggiewi_limestone_carving_01.jpg",
    "alt": "Participants work limestone by hand at a bench at the Limestone Heritage in Siġġiewi",
    "source": "https://limestoneheritage.com/stone-carving/",
    "imageSource": "https://limestoneheritage.com/landingpages/images/stone3.JPG"
  },
  "https://www.seisaline.it/en/pathways-to-the-mill/": {
    "src": "assets/img/experience-guides/google_marsala_ettore_infersa_mill_01.jpg",
    "alt": "Ettore e Infersa windmill and salt pans on the Stagnone lagoon at sunset",
    "source": "https://www.seisaline.it/en/pathways-to-the-mill/",
    "imageSource": "https://www.seisaline.it/wp-content/uploads/2021/09/mulino.jpg"
  },
  "https://www.mariagrammatico.it/scuola-di-cucina-siciliana-ad-erice/": {
    "src": "assets/img/experience-guides/google_erice_maria_grammatico_pastry_01.jpg",
    "alt": "Sugar-dusted pastries from Maria Grammatico’s bakery in Erice",
    "source": "https://www.mariagrammatico.it/scuola-di-cucina-siciliana-ad-erice/",
    "imageSource": "https://www.mariagrammatico.it/wp-content/uploads/2023/11/Dolci-Tradizionali-Siciliani-Patricceria-Storica-Ericina-Maria-Grammatico-056.jpg"
  },
  "https://calabriastraordinaria.it/en/experiences/cooking-class-in-the-tropea-countryside": {
    "src": "assets/img/experience-guides/google_tropea_countryside_cooking_01.jpg",
    "alt": "A group shapes pasta dough around a worktable during the Tropea countryside cooking class",
    "source": "https://www.pelago.com/en-US/activity/private-cooking-class-in-the-tropea-countryside/",
    "imageSource": "https://www.pelago.com/img/products/IT-Italy/private-cooking-class-in-the-tropea-countryside/6fb23b52-68fc-41b9-9df3-d99b59c41e46_private-cooking-class-in-the-tropea-countryside-xlarge.jpg"
  },
  "https://www.sicilyexcursions.com/tours/IT/Alcantara/RIVER-TREKKING---ALCANTARA-GORGES/297": {
    "src": "assets/img/experience-guides/google_alcantara_guided_river_trek_01.jpg",
    "alt": "A guided group in waders works its way through the basalt walls of the Alcantara Gorge",
    "source": "https://sicilygreenadventures.com/water-trekking-in-the-alcantara-gorges/",
    "imageSource": "https://i0.wp.com/sicilygreenadventures.com/wp-content/uploads/2019/05/River-Trekking.jpg?resize=1908%2C1432&ssl=1"
  },
  'https://calabriastraordinaria.it/en/travel-tips/holidays-in-capo-vaticano-between-dream-beaches-and-sea': local('calabria-sicily/grotticelle_coves_from_above.jpg', 'The Grotticelle coves and blue sea below Capo Vaticano'),
  'https://calabriastraordinaria.it/en/destinations/scilla': local('calabria-sicily/scilla_chianalea_houses_by_sea.jpg', 'Houses along Chianalea’s rocky waterfront in Scilla'),
  "https://www.marinayachtingtour.it/en-gb/shared-gozzo-boat-tour": local("beach-guides/google_caladelluzzo_shore.jpg", "Clear water below the rocks at Cala dell’Uzzo"),
  "https://www.egadiboats.it/en/egadi-islands-tours/": local("sicily-west/google_favignana_cala_rossa_reef.jpg", "Rocky shoreline and clear water at Cala Rossa, Favignana"),
  "https://www.cefalumadoniehimera.it/pois/spiaggia-caldura/": local("beach-guides/google_caldura_shore.jpg", "The rocky Caldura cove near Cefalù at water level"),
  "https://www.funiviaerice.it/it/page/tariffe/": {
    ...local("experience-guides/cableerice.jpg", "Cable car cabins on the line between Trapani and Erice"),
    source: "https://www.getyourguide.com/casa-santa-l212201/trapani-erice-vetta-panoramic-cable-car-ticket-t1220758/",
    imageSource: "https://cdn.getyourguide.com/image/format%3Dauto%2Cfit%3Dcrop%2Cgravity%3Dauto%2Cquality%3D60%2Cwidth%3D620%2Cheight%3D400%2Cdpr%3D1/tour_img/51bf23accd502c99945a85b0fdbc765da60026f190e471990b8ab946f8b3f860.png",
  },
  "https://www.imaltaboattrips.com/book/03-hour-private-boat-tour-in-malta/": local("sicily-malta/google_comino_crystal_lagoon_02.jpg", "Turquoise water below the cliffs at Crystal Lagoon, Comino"),
  "https://www.visitmalta.co.uk/ghajn-tuffieha-beach": local("sicily-malta/google_malta_refresh_tuffieha_cove.jpg", "Red cliffs and sand at Għajn Tuffieħa Bay"),
  "https://etnaforkids.it/en": {
    ...local("experience-guides/etnatube.jpg", "A lava tube entrance on Mount Etna"),
    source: "https://www.escursionismo.it/escursioni/escursione-grotta-dei-lamponi-crateri-del-2002-eruzione-del-1923/",
    imageSource: "https://www.escursionismo.it/wp-content/uploads/2020/06/Etna-Grotta-dei-Lamponi-scaled.jpg",
  },
  "https://www.pianetamaremarzamemi.it/index.html": {
    ...local("experience-guides/capopassero.jpg", "Fortress above Isola di Capo Passero seen from the water"),
    source: "https://www.getyourguide.com/portopalo-di-capo-passero-l168826/ttd/",
    imageSource: "https://cdn.getyourguide.com/image/format%3Dauto%2Cfit%3Dcrop%2Cgravity%3Dauto%2Cquality%3D60%2Cwidth%3D400%2Cheight%3D265%2Cdpr%3D2/tour_img/99af473cbc5f55fa6532dc2771f3072b25385cba821b084852ced2d9034ddc65.jpg",
  },
  "https://ortigiatour.it/en/boat-tour-of-ortigia/": {
    ...local("experience-guides/ortigia.jpg", "A small boat inside a sea cave on the Syracuse coast"),
    source: "https://www.expedia-aarp.com/things-to-do/siracusa-boat-excursion-island-of-ortigia-and-sea-caves.a1725465.activity-details",
    imageSource: "https://mediaim.expedia.com/localexpert/1725465/1b91cdb4-5a46-46bd-b803-df07c182939a.jpg?impolicy=resizecrop&rh=900&rw=1600",
  },
  "https://www.sicilyactive.com/en/excursions/boat-tour-taormina-isola-bella": {
    ...local("experience-guides/naxosgrotto.jpg", "A sightseeing boat at the mouth of a sea cave off Taormina"),
    source: "https://freedome.it/en/activity/boat-tour-in-giardini-naxos/",
    imageSource: "https://cdn.freedome.it/listing/65464/tour-barca-giardini-naxos-651af479d63e7.jpg?width=1920",
  },
  "https://rowvenice.org/faqs/": {
    ...local("experience-guides/rowvenice.jpg", "Rowers practicing in traditional boats on the canals of Venice"),
    source: "https://www.pelago.com/en-SG/activity/p0ity98o7-learn-to-row-in-the-canals-of-venice-venice/",
    imageSource: "https://www.pelago.com/img/products/IT-Italy/learn-to-row-in-the-canals-of-venice/e9c37ae6-dc8e-4422-8544-ab3ae753b14b_learn-to-row-in-the-canals-of-venice-xlarge.jpg",
  },
  "https://www.camacana.com/en-UK/how-to-decorate-venetian-masks-course-families-groups.php": {
    ...local("experience-guides/camacana.jpg", "Participants decorating Venetian masks at Ca’ Macana"),
    source: "https://www.camacana.com/en-UK/options-for-tour-operators.php",
    imageSource: "https://www.camacana.com/Images/Thumbnails/IMG_8131-908-Zoom.jpg",
  },
  "https://eventi.parcoappiaantica.it/events/official-appian-way-catacombs-aqueducts-golf-cart-tour-shared-3/": {
    ...local("experience-guides/appian.jpg", "A rider on the Appian Way between stone walls and umbrella pines"),
    source: "https://www.getyourguide.com/fr-fr/rome-l33/appia-antica-location-de-velos-pour-une-journee-complete-avec-itineraires-personnalisables-t388571/",
    imageSource: "https://cdn.getyourguide.com/image/format%3Dauto%2Cfit%3Dcrop%2Cgravity%3Dauto%2Cquality%3D60%2Cwidth%3D375%2Cheight%3D230%2Cdpr%3D2/tour_img/a687287fb894c9f9.jpeg",
  },
  "https://www.michelangeloforaday.com/workshops/creating-a-mosaic/": {
    ...local("experience-guides/romanosaic.jpg", "Hands placing small stone tiles in a Roman-style mosaic"),
    source: "https://www.getyourguide.com/rome-l33/rome-ancient-mosaic-making-workshop-t791240/",
    imageSource: "https://cdn.getyourguide.com/image/format%3Dauto%2Cfit%3Dcrop%2Cgravity%3Dauto%2Cquality%3D60%2Cwidth%3D375%2Cheight%3D230%2Cdpr%3D2/tour_img/b5eb1e0bb70b3496cb25b92b5303ba96085022b42a39ec91e23ac24fb5439783.jpg",
  },
  "https://www.parquesdesintra.pt/media/vubpr4p4/monserrate_eng.pdf": {
    ...local("experience-guides/monserrate.jpg", "Roots framing a pointed arch in Monserrate’s ruined chapel"),
    source: "https://www.civitatis.com/br/sintra/ingresso-palacio-monserrate/",
    imageSource: "https://cdn2.civitatis.com/portugal/sintra/galeria/ruinas-jardin-monserrate.jpg",
  },
  "https://lisbontilepainting.com/booking/": {
    ...local("experience-guides/lisbontiles.jpg", "A brush painting a blue-and-white azulejo at a Lisbon tile workshop"),
    source: "https://www.tripadvisor.com/Attraction_Review-g189158-d28098781-Reviews-Workshop_De_Azulejos-Lisbon_Lisbon_District_Central_Portugal.html",
    imageSource: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2d/13/2c/ce/caption.jpg?h=600&s=1&w=1100",
  },
  "https://visitmadeira.com/en/what-to-do/sea-lovers/activities/snorkelling/snorkelling-in-garajau/": local("madeira-sicily/garajau-cliff-cable-car.jpg", "The cable car route down the cliff at Garajau, Madeira"),
  "https://visitmadeira.com/en/where-to-go/madeira/north-coast/porto-moniz/pocas-das-lesmas/": {
    ...local("experience-guides/lesmas.jpg", "A basalt arch above the Poças das Lesmas tidal pools near Seixal"),
    source: "https://www.timeout.pt/lisboa/pt/coisas-para-fazer/piscinas-naturais-em-portugal-para-mergulhar-na-natureza",
    imageSource: "https://media.timeout.com/images/105789570/1372/1029/image.jpg",
  },
  "https://ensina.rtp.pt/artigo/pegadas-de-dinossauro-em-praias-do-algarve/": {
    ...local("experience-guides/salema.jpg", "Dinosaur tracks in the rock above the water at Praia da Salema"),
    source: "https://portugal-em-pedra.blogspot.com/2018/10/pegadas-de-dinossauros-no-algarve.html",
    imageSource: "https://4.bp.blogspot.com/-K7Rt8ovnGio/W8swRQ6hKDI/AAAAAAAADJY/EOq7wK4QVMIWvI9rzot6f2WSradoo8zsgCKgBGAs/s1600/trilho-pegadas-dinossauro-salema.jpg",
  },
  "https://algarve.org/listing/algar-seco/": local("portugal/google_algar_seco_cave_windows_color_01.jpg", "Sea views framed by the limestone windows of A Boneca at Algar Seco"),
  "https://www.bomdiaboattrips.com/pt-pt/home/grotto-trip/": local("portugal-algarve-sicily/google_ponta_piedade_arches_02.jpg", "Golden limestone arches at Ponta da Piedade, Lagos"),
  "https://fajadospadres.com/visit/": {
    ...local("experience-guides/faja.jpg", "A path through banana plants beneath the cliffs at Fajã dos Padres"),
    source: "https://www.saomiguelguide.com/pt/post/o-que-visitar-madeira",
    imageSource: "https://static.wixstatic.com/media/32595b_d12c4a8bf551431da93c6443d88cc80d~mv2.jpg/v1/fill/w_980%2Ch_735%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/32595b_d12c4a8bf551431da93c6443d88cc80d~mv2.jpg",
  },
  "https://www.alcudiaseatrips.com/en/glass-bottom-boat-mallorca/": local("madeira-mallorca/coll-baix-from-the-rocks.jpg", "Coll Baix cove viewed from the rocks along the shore"),
  "https://intranet.caib.es/sites/espaisnaturalsprotegits/f/487510": {
    ...local("experience-guides/borgit.jpg", "Pines beside the water at Caló des Borgit in Mondragó"),
    source: "https://www.20minutos.es/viajes/destinos/playa-virgen-dentro-parque-natural-mallorca-calo-des-borgit-5137246/",
    imageSource: "https://imagenes.20minutos.es/files/image_1920_1080/uploads/imagenes/2023/06/13/fotografia-calo-des-borgit-1.jpeg",
  },
  "https://bonifacio.fr/decouvrir/bonifacio-grandeur-nature/balades-en-mer-et-grottes-marines-de-bonifacio/": local("sardinia-corsica/google_bonifacio_from_sea.jpg", "Bonifacio’s white cliffs and citadel viewed from the sea"),
  "https://stsogliastra.com/home/en/motorboat-tours-gulf-of-orosei/": {
    ...local("experience-guides/grottafico.jpg", "The lit walkway inside Grotta del Fico on Sardinia’s east coast"),
    source: "https://www.getyourguide.com/baunei-l159482/sardinia-cala-luna-boat-tour-with-grotta-del-fico-visit-t418442/",
    imageSource: "https://cdn.getyourguide.com/img/tour/62763e911423a.jpeg/145.jpg",
  },
  "https://www.sardegnacanyoning.com/percorsi/cala-dragunara-coasteering-tour/": {
    ...local("experience-guides/dragunara.jpg", "Pines and clear water along the shore of Cala Dragunara"),
    source: "https://www.navisarda.it/cala-dragunara/",
    imageSource: "https://www.navisarda.it/wp-content/uploads/2020/06/dragunara1.jpg",
  },
  "https://www.sardegnaturismo.it/en/explore/cea": local("beach-guides/spiaggiadicea.jpg", "Red sea stacks off Spiaggia di Cea in Ogliastra"),
  "https://www.lamaddalenaboatexcursions.it/en/itinerari.html": local("sardinia-sicily/google_cala_corsara.jpg", "Clear water and granite rocks at Cala Corsara on Spargi"),
  "https://parchiarcheologici.regione.sicilia.it/segesta/en/biglietti/": local("sardinia-sicily/google_segesta_at_sunset.jpg", "The Doric temple at Segesta at sunset"),
  "https://www.visitsicily.info/en/trapani-and-paceco-salt-pans/": local("sicily-west/google_saline1_afterglow-across-the-salt-pans.jpg", "Evening reflections across the Trapani salt pans"),
  "https://www.duomochiostromonreale.it/en/visita/orari-e-biglietti/": local("sardinia-sicily/google_monreales_golden_mosaics.jpg", "The gold mosaics inside Monreale Cathedral"),
};
