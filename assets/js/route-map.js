/* global window, document */
'use strict';

window.createRouteMap = function (L, map, {bases, endpoints}) {
  const positions = place => [place.lat, place.lng];
  const [arrival, departure] = endpoints;
  const order = [arrival, ...bases, departure].filter(Boolean);
  const style = {color:'#174f56', weight:4, opacity:.88, interactive:false};
  if (bases.length > 1) L.polyline(bases.map(positions), style).addTo(map);
  if (arrival) L.polyline([arrival,bases[0]].map(positions), {...style, dashArray:'7 7'}).addTo(map);
  if (departure) L.polyline([bases.at(-1),departure].map(positions), {...style, dashArray:'7 7'}).addTo(map);

  function addMarker(place, label, type, title) {
    const marker = document.createElement('span');
    marker.className = 'route-map-pin route-map-' + type;
    marker.textContent = label;
    if (place.color) marker.style.setProperty('--base',place.color);
    const content = document.createElement('div');
    const name = document.createElement('b');
    name.textContent = title;
    const directions = document.createElement('a');
    directions.href = 'https://www.google.com/maps/search/?api=1&query=' + place.lat + ',' + place.lng;
    directions.target = '_blank';
    directions.rel = 'noopener';
    directions.textContent = 'Open in Google Maps';
    content.append(name, document.createElement('br'), directions);
    const overlaps = type === 'airport' && bases.some(base => base.lat === place.lat && base.lng === place.lng);
    L.marker(positions(place), {
      icon: L.divIcon({className:'route-map-icon', html:marker, iconSize:[42,26], iconAnchor:[21,overlaps ? 40 : 13]}),
      title,
      alt:title,
      zIndexOffset: 400,
    }).bindPopup(content).addTo(map);
  }

  bases.forEach((place, index) => addMarker(place, place.nights + 'n', 'base', (index + 1) + '. ' + place.name + ' · ' + place.nights + ' nights'));
  const sameAirport = arrival && departure && arrival.lat === departure.lat && arrival.lng === departure.lng;
  if (arrival) addMarker(arrival, '✈', 'airport', (sameAirport ? 'Arrival and departure' : 'Arrival') + ' · ' + arrival.name);
  if (departure && !sameAirport) addMarker(departure, '✈', 'airport', 'Departure · ' + departure.name);

  return {
    fit() {
      map.invalidateSize();
      map.fitBounds(L.latLngBounds(order.map(positions)), {padding:[40,40], maxZoom:12, animate:false});
    },
    clearDetails(active, render) {
      for (const key of Object.keys(active)) active[key] = false;
      for (const box of document.querySelectorAll('.layers-list input[type=checkbox]')) box.checked = false;
      render();
    },
  };
};
