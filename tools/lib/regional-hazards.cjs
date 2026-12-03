'use strict';

const { dayDate } = require('./trip-route.cjs');

const floodAlerts = ['Sicily flood and landslide alerts', 'https://www.protezionecivilesicilia.it/it/75-rischio-idrogeologico.asp'];
const floodAdvice = ['Civil Protection flood guidance', 'https://iononrischio.protezionecivile.gov.it/en/get-ready/flood/what-do/'];
const heat = ['Italy’s heat alerts', 'https://www.salute.gov.it/new/en/tema/ondate-di-calore/heatwave-bulletins/'];
const etnaAlert = ['Etna alert and access guidance', 'https://rischi.protezionecivile.gov.it/en/volcanic/volcanoes-italy/etna/'];
const ingv = ['INGV volcano and aviation monitoring', 'https://www.ingv.it/monitoraggio-e-infrastrutture/sorveglianza/servizio-sorveglianza-vulcani-attivi/sorveglianza-aree-siciliane'];
const maltaWeather = ['Malta weather warnings', 'https://www.meteoalarm.org/en/live/region/MT'];
const marine = ['Civil Protection wind and sea guidance', 'https://rischi.protezionecivile.gov.it/en/approfondimento/meteo-hydro-risk-are-you-prepared/'];
const palermoClimate = ['Palermo climate normals', 'https://meteo.oapa.inaf.it/normali-climatiche.php?lang=en'];
const likelihoodLabels = { likely: 'Likely', possible: 'Possible', unlikely: 'Unlikely', rare: 'Rare', unrated: 'No seasonal rating' };

function addRegionalHazards($, decision, trip, route) {
  if (!/(?:^|-)sicily(?:-|$)/.test(trip.slug)) return;
  const dates = trip.itinerary.days.map(dayDate).filter(date => date !== null);
  const june = dates.length > 0 && dates.every(date => new Date(date).getUTCMonth() === 5);
  const etnaDay = trip.itinerary.days.find(day =>
    /\betna\b/i.test(day.heading) && day.spots?.some(spot => /\betna\b/i.test(spot.name)));
  const cataniaFlight = route.endpoints.some(point => /Catania Airport/i.test(point?.n || ''));
  const westAirports = route.endpoints.length && route.endpoints.every(point => /Palermo Airport|Trapani Airport|Malta International Airport|Venice Marco Polo Airport/i.test(point?.n || ''));
  const malta = /(?:^|-)malta(?:-|$)/.test(trip.slug);
  const venice = route.bases.some(base => base.name === 'Venice');

  const hazards = [
    {
      id: 'flood', title: 'Sicily flash floods and landslides',
      likelihood: 'unlikely',
      history: 'Palermo averaged 0.37 days with over 10 mm of rain each June, compared with 2.77 in October (1991–2020). An island-wide rain-gauge study also found that convective storms peaked in September and October. These are rainfall records, a proxy for local flood and slide risk.',
      records: [palermoClimate, ['Sicily storm study, Fig. 8', 'https://doi.org/10.1002/joc.7758']],
      when: 'Heavy-rain alerts or road closures affect a transfer, gorge, or coastal trail.',
      action: 'Delay the drive or outing until authorities confirm access. Never drive through floodwater or enter flooded underpasses. Skip gorges and streambeds during heavy rain upstream.',
      sources: [floodAlerts, floodAdvice],
    },
    {
      id: 'heat', title: 'Afternoon heat on exposed outings',
      likelihood: 'likely',
      history: 'From 8 to 23 June, Palermo’s average daily highs ranged from 25.6 to 28.5 °C (78–83 °F) in 1991–2020. Plan for warm afternoons in direct sun and use local alerts to judge dangerous heat.',
      records: [palermoClimate],
      when: 'The afternoon is hot and the route has little shade, or a heat alert covers your base.',
      action: 'Start exposed walks early and move the middle of the day indoors. Carry water and shorten the walk if shade is scarce.',
      sources: malta ? [heat, maltaWeather] : [heat],
    },
    {
      id: 'wildfire', title: 'Sicily wildfire and smoke',
      likelihood: 'possible',
      history: 'Sicily’s 2007–2020 records show about 35,000 hectares burned across the 14 Junes combined. More area burned in July and August. Closures depend on the specific trail or road.',
      records: [['Sicily fire records, Fig. 5', 'https://nhess.copernicus.org/articles/23/2937/2023/#Ch1.F5']],
      when: 'A fire warning, smoke, or a closure affects your route.',
      action: 'Check the regional bulletin and the park’s access notice. Use a town stop away from smoke if the trail or road closes.',
      sources: [['Sicily fire and heat alerts', 'https://www.protezionecivilesicilia.it/it/news/?pageid=80']],
    },
  ];

  hazards.push({
    id: 'sea', title: 'Rough seas and lightning in Sicily',
    likelihood: 'possible',
    history: 'June wave power at the Palermo buoy averaged 1.0 kW/m versus 6.2 in January (2002–2011). Sicily’s 2002–2018 rain-gauge record also shows summer convective storms. Conditions vary by beach and crossing.',
    records: [['Sicily buoy records, Table 2', 'https://www.mdpi.com/1996-1073/10/3/376'], ['Sicily storm study, Fig. 8', 'https://doi.org/10.1002/joc.7758']],
    when: 'The operator suspends sailings, beach flags rule out a swim, or thunder develops.',
    action: 'Move the boat trip to a calm day and switch to an indoor stop during lightning. Stay out of the water on a red flag and keep back from wave-washed rocks.',
    sources: [marine],
  });
  if (etnaDay || cataniaFlight) hazards.push({
    id: 'etna', title: cataniaFlight ? 'Etna activity and Catania flights' : 'Etna eruption or access closure',
    likelihood: 'possible',
    history: 'INGV recorded intense summit activity on 2 June 2025 and repeated lava fountains on 14–23 June 2021. Activity varies by eruption cycle.' + (cataniaFlight
      ? ' Ash closed Catania’s runway for part of 5 July 2024. The June eruption records alone give no frequency for flight closures.'
      : ' Local access orders determine whether you can visit.'),
    records: [['INGV bulletin, June 2025', 'https://www.ct.ingv.it/joomlatools-files/docman-files/multidisciplinari/BollettinoSettimanaleEtna20250610.pdf'], ['Etna eruption archive, June 2021', 'https://volcano.si.edu/volcano.cfm?vn=211060&vtab=Bulletin']],
    when: cataniaFlight
      ? 'Ash affects Catania Airport or local orders restrict access to Etna.'
      : 'Local orders restrict access to Etna, or the operator cancels the outing.',
    action: [
      etnaDay && 'Drop the volcano outing and use a low-elevation town or beach stop if local conditions allow.',
      cataniaFlight && 'If your flight is affected, let the airline confirm rebooking before driving to another airport. Check Palermo options and ground transfer time if the airline offers a switch.',
    ].filter(Boolean).join(' '),
    sources: cataniaFlight ? [etnaAlert, ingv, ['Catania flight status', 'https://www.aeroporto.catania.it/en']] : [etnaAlert, ingv],
    day: etnaDay,
  });
  if (malta) hazards.push({
    id: 'malta-weather', title: 'Malta storms and exposed coast',
    likelihood: 'possible',
    history: 'Luqa averaged one thunderstorm day per June and a monthly peak gust of 34 knots in 1991–2020. That measures island weather. The operator decides whether conditions are suitable for the Comino crossing.',
    records: [['Malta thunderstorm records, Chart 8.2', 'https://nso.gov.mt/wp-content/uploads/Climate-publication-2022.pdf#page=50'], ['Malta gust records, Chart 5.6', 'https://nso.gov.mt/wp-content/uploads/Climate-publication-2022.pdf#page=43']],
    when: 'Heavy-rain or strong-wind warnings affect Mellieħa, the airport drive, or a Comino boat day.',
    action: 'Keep the crossing flexible. Avoid exposed headlands and low roads that flood, and wait for operator and local clearance before travelling during a severe warning.',
    sources: [maltaWeather],
  });
  if (venice) hazards.push({
    id: 'venice-tide', title: 'Venice high water',
    likelihood: 'unlikely',
    history: 'Venice recorded one June tide at or above 110 cm in its 1872–2008 record, reaching 121 cm on 6 June 2002. Around three-quarters of tides at that threshold occurred from October through December. Lower tides can still affect low spots.',
    records: [['Venice tide records, monthly chart', 'https://www.comune.venezia.it/sites/default/files/publicCPSM2/pubblicazioni/Venezia_altimetria_2009.pdf#page=8']],
    when: 'The city forecasts high water around San Marco or your lodging and transfer route.',
    action: 'Use the city’s raised routes where available, move low-lying stops to a later tide, and confirm how to reach your lodging or vaporetto stop.',
    sources: [['Venice tide forecast and alerts', 'https://www.comune.venezia.it/it/content/centro-previsioni-e-segnalazioni-maree-beta']],
  });
  hazards.push({
    id: 'earthquake-tsunami', title: 'Damaging earthquake or coastal tsunami',
    likelihood: 'rare', impact: 'Time-critical', yearRound: true,
    history: 'INGV documents major events in southeast Sicily in January 1693 and in the Strait of Messina in December 1908. This is a year-round hazard. Those historical events give no reliable June odds.',
    records: [['INGV Val di Noto record', 'https://cat.ingv.it/en/media-and-documents/news-en/456-tsu-memo-11-january-1693-the-val-di-noto-tsunami-in-eastern-sicily'], ['INGV Italian tsunami history', 'https://cat.ingv.it/en/tsunami-hazard/tsunamis-in-italy']],
    when: 'You feel strong or prolonged shaking, or receive a tsunami alert near the coast.',
    action: 'Protect yourself during shaking. Near the shore, move inland or uphill as soon as you can do so safely after strong or prolonged shaking, or if a tsunami alert is issued. Follow local instructions.',
    sources: [['Earthquake guidance', 'https://www.protezionecivile.gov.it/en/approfondimento/during-an-earthquake/'], ['Tsunami guidance', 'https://iononrischio.protezionecivile.gov.it/en/get-ready/tsunami/what-do/']],
  });

  const section = $('<section id="regional-hazards" aria-labelledby="regional-hazards-title"></section>').append(
    '<h3 id="regional-hazards-title">Floods, heat and other regional hazards</h3>',
    $('<p></p>').text(`${june ? 'The June badges are planning judgments based on past records. ' : ''}Check local alerts the evening before exposed outings and again before starting.`),
  );
  const link = ([label, url]) => $('<a target="_blank" rel="noopener noreferrer"></a>').attr('href', url).text(label);
  const cards = $('<div class="decision-risk-grid"></div>');
  for (const hazard of hazards) {
    const rated = june || hazard.yearRound;
    const likelihood = rated ? hazard.likelihood : 'unrated';
    const history = $('<p class="hazard-history"></p>');
    if (rated) {
      history.append($('<span></span>').text(hazard.history + ' '));
      hazard.records.forEach((record, i) => {
        if (i) history.append(' · ');
        history.append(link(record));
      });
    }
    const sources = $('<p class="decision-risk-source"></p>');
    hazard.sources.forEach((source, i) => {
      if (i) sources.append(' · ');
      sources.append(link(source));
    });
    const heading = $('<h4></h4>').text(hazard.title);
    if (hazard.day && $('#itinerary .day[id]').filter((_, node) => node.attribs.id === hazard.day.id).length) {
      heading.wrapInner($('<a></a>').attr('href', '#' + hazard.day.id));
    }
    cards.append($('<article class="pcard"></article>').attr({
      'data-hazard': hazard.id,
      'data-impact': hazard.impact || 'Plan change',
    }).append(
      heading,
      $('<span class="hazard-likelihood"></span>').attr('data-likelihood', likelihood).text(likelihoodLabels[likelihood]),
      $('<p></p>').append('<strong>If </strong>', $('<span></span>').text(hazard.when)),
      $('<p></p>').append('<strong>Then </strong>', $('<span></span>').text(hazard.action)),
      rated ? history : null,
      sources,
    ));
  }
  section.append(cards);
  if (!etnaDay && !cataniaFlight && westAirports) {
    section.append($('<p></p>').append(
      '<strong>Etna on this route. </strong>',
      'The itinerary stays off the volcano and uses other airports. If there is an ash advisory, check your own flight with the airline. ',
      link(etnaAlert),
    ));
  }
  const risks = decision.children('#risks').first();
  const riskIntro = risks.children('.section-label, .decision-risk-grid').last();
  if (riskIntro.length) riskIntro.after(section);
  else (risks.length ? risks : decision).append(section);
}

module.exports = { addRegionalHazards };
