'use strict';

(() => {
  const elements = document.querySelectorAll('[data-stay-bounds]');
  if (!elements.length) return;

  function observeMaps(leaflet) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const area = leaflet.latLngBounds(JSON.parse(target.dataset.stayBounds));
        const map = leaflet.map(target, { scrollWheelZoom: false, zoomSnap: .25 });
        leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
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

  if (window.L) {
    observeMaps(window.L);
    return;
  }

  const cdn = 'https://unpkg.com/leaflet@1.9.4/dist/';
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = cdn + 'leaflet.css';
  style.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
  style.crossOrigin = 'anonymous';
  const script = document.createElement('script');
  script.src = cdn + 'leaflet.js';
  script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
  script.crossOrigin = 'anonymous';
  script.onload = () => observeMaps(window.L);
  document.head.append(style, script);
})();
