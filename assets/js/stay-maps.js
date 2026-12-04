'use strict';

(() => {
  const elements = document.querySelectorAll('[data-stay-bounds]');
  if (!elements.length || !window.L?.maplibreGL) return;

  function observeMaps(leaflet) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const area = leaflet.latLngBounds(JSON.parse(target.dataset.stayBounds));
        const map = leaflet.map(target, { scrollWheelZoom: false, zoomSnap: .25 });
        leaflet.maplibreGL({
          style: 'https://tiles.openfreemap.org/styles/liberty',
          attribution: '© <a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        leaflet.rectangle(area, { color: '#0c605c', weight: 3, fillOpacity: .14, interactive: false }).addTo(map);
        map.fitBounds(area, { padding: [32, 24], maxZoom: 17.5 });
        const size = new ResizeObserver(() => {
          map.invalidateSize({ pan: false });
          map.fitBounds(area, { padding: [32, 24], maxZoom: 17.5 });
        });
        size.observe(target);
      }
    });
    for (const element of elements) observer.observe(element);
  }

  observeMaps(window.L);
})();
