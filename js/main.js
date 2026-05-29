document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Register GSAP plugins ─────────────────────────── */
  gsap.registerPlugin(ScrollTrigger);

  /* ── 2. Lenis smooth scroll ───────────────────────────── */
  window.lenis = new Lenis({
    duration:    1.2,
    easing:      t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });
  window.lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => window.lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ── 3. Universal module init ─────────────────────────── */
  initNavbar();
  initMenu();
  if (typeof initModals  === 'function') initModals();
  if (typeof initGallery === 'function') initGallery();
  if (typeof initContact === 'function') initContact();

  /* ── 4. Page-specific init ────────────────────────────── */
  const isHome = !!document.getElementById('scroll-container');

  if (isHome) {
    // Homepage: wait for all frames, then start hero
    preloadFrames(() => {
      hideLoader(() => {
        initHero();
        setTimeout(() => ScrollTrigger.refresh(true), 300);
      });
    });
  } else {
    // Sub-pages: no loader, just reveal animations
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';

    gsap.from('.page-hero-title', {
      opacity: 0, y: 40, duration: 0.9, ease: 'power3.out', delay: 0.15
    });
    gsap.from('.page-hero-sub', {
      opacity: 0, y: 22, duration: 0.7, ease: 'power3.out', delay: 0.4
    });

    setTimeout(() => ScrollTrigger.refresh(true), 300);
  }
});
