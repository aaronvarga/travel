(() => {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 959px)');
  const menu = nav.querySelector('.site-nav-menu');
  let frame = 0;

  function cancelScroll() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  window.addEventListener('wheel', cancelScroll, { passive: true });
  window.addEventListener('touchstart', cancelScroll, { passive: true });
  window.addEventListener('popstate', cancelScroll);

  nav.addEventListener('click', event => {
    const link = event.target.closest('.site-nav-links a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    cancelScroll();
    if (menu && mobile.matches) menu.open = false;
    for (let details = target.closest('details'); details; details = details.parentElement.closest('details')) {
      details.open = true;
    }
    if (location.hash !== hash) history.pushState(null, '', hash);

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });

    const start = window.scrollY;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const offset = mobile.matches ? Math.max(margin, nav.offsetHeight + 12) : margin;
    const end = start + target.getBoundingClientRect().top - offset;
    const scroll = top => window.scrollTo({ top, behavior: 'instant' });
    if (reducedMotion.matches) {
      scroll(end);
      return;
    }

    const started = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - started) / 170);
      scroll(start + (end - start) * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(step);
      else frame = 0;
    }
    frame = requestAnimationFrame(step);
  });
})();
