(() => {
  document.querySelectorAll('.carousel').forEach((carousel) => {
    const track = carousel.querySelector('.track');
    const current = carousel.querySelector('.cur');
    const dots = [...carousel.querySelectorAll('.dot')];
    const count = Number(carousel.dataset.n || 0);
    const index = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    const sync = () => { const active = index(); if (current) current.textContent = active + 1; dots.forEach((dot, i) => dot.classList.toggle('on', i === active)); };
    const go = (value) => track.scrollTo({ left: Math.max(0, Math.min(count - 1, value)) * track.clientWidth, behavior: 'smooth' });
    carousel.querySelector('.prev')?.addEventListener('click', () => go(index() - 1));
    carousel.querySelector('.next')?.addEventListener('click', () => go(index() + 1));
    dots.forEach((dot) => dot.addEventListener('click', () => go(Number(dot.dataset.i))));
    let timer; track.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(sync, 80); }); sync();
  });

  const menu = document.querySelector('.site-nav-menu');
  const desktop = window.matchMedia('(min-width:960px)');
  const syncMenu = () => { if (menu) menu.open = desktop.matches; };
  syncMenu(); desktop.addEventListener?.('change', syncMenu);
  document.querySelectorAll('.site-nav-links a[href^="#"]').forEach((link) => link.addEventListener('click', () => { if (menu && !desktop.matches) menu.open = false; }));

  const points = window.__COMPOSER_MAP_POINTS__ || [];
  const mapElement = document.getElementById('tripmap');
  if (mapElement && window.L && points.length) {
    const map = L.map(mapElement, { scrollWheelZoom: false });
    L.maplibreGL?.({
      style: 'https://tiles.openfreemap.org/styles/liberty',
      attribution: '© <a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })?.addTo(map);
    const route = window.__COMPOSER_ROUTE__;
    if (route && window.createRouteMap) {
      const routeMap = window.createRouteMap(L, map, route);
      routeMap.fit();
      const options = document.querySelector('#map .mapbtns');
      const whole = options?.querySelector('[data-region="all"]');
      if (whole) {
        const sights = document.createElement('button');
        sights.type = 'button';
        sights.textContent = 'Show sights';
        sights.setAttribute('aria-pressed', 'false');
        const markers = L.layerGroup(points.map(point => {
          const label = document.createElement('b');
          label.textContent = point.n;
          return L.circleMarker([point.lat, point.lng], {radius:5,color:'#176458'}).bindPopup(label);
        }));
        sights.addEventListener('click', () => {
          const shown = map.hasLayer(markers);
          if (shown) map.removeLayer(markers);
          else markers.addTo(map);
          sights.textContent = shown ? 'Show sights' : 'Hide sights';
          sights.setAttribute('aria-pressed', String(!shown));
        });
        whole.addEventListener('click', routeMap.fit);
        options.append(sights);
      }
    } else {
      map.fitBounds(points.map(point => [point.lat, point.lng]), {padding:[30,30], maxZoom:8});
    }
    setTimeout(() => map.invalidateSize(), 200);
  }
})();
