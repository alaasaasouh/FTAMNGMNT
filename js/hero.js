// FRAME_COUNT lives in loading.js — do NOT redeclare here
const IMAGE_SCALE = 0.87;
let currentFrame  = 0;
let sampledBg     = '#060606';
let canvas, ctx;

/* ─── Entry point ───────────────────────────────────────── */
function initHero() {
  canvas = document.getElementById('canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');

  setupCanvas();
  window.addEventListener('resize', setupCanvas);
  drawFrame(0);

  // Reveal: canvas fades in, then hero text staggers in on top
  revealHero();

  initScrollDriven();
  initScrollSections();
  initStatCounters();
  initRoleCycle();
  initRevealAnimations();
}

/* ─── Canvas ─────────────────────────────────────────────── */
function setupCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = window.innerWidth  * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width  = window.innerWidth  + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawFrame(currentFrame);
}

function drawFrame(index) {
  if (!ctx) return;
  const img = window.frameImages && window.frameImages[index];
  const cw  = window.innerWidth;
  const ch  = window.innerHeight;

  ctx.fillStyle = sampledBg;
  ctx.fillRect(0, 0, cw, ch);

  if (img && img.naturalWidth) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const isPortrait   = ch > cw;
    const videoIsWider = (iw / ih) > (cw / ch);
    const s = (isPortrait && videoIsWider)
      ? (cw / iw) * 0.97
      : Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
    ctx.drawImage(img,
      (cw - iw * s) / 2,
      (ch - ih * s) / 2,
      iw * s, ih * s
    );
    if (index % 20 === 0) sampleBg(img);
  }

  // Subtle dark tint so text always reads well over any frame
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.fillRect(0, 0, cw, ch);
}

function sampleBg(img) {
  try {
    const tmp = document.createElement('canvas');
    tmp.width = img.naturalWidth; tmp.height = img.naturalHeight;
    const t = tmp.getContext('2d');
    t.drawImage(img, 0, 0);
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const c = [
      t.getImageData(0,      0,      1, 1).data,
      t.getImageData(iw - 1, 0,      1, 1).data,
      t.getImageData(0,      ih - 1, 1, 1).data,
      t.getImageData(iw - 1, ih - 1, 1, 1).data,
    ];
    sampledBg = `rgb(${
      Math.round(c.reduce((s,p)=>s+p[0],0)/4)},${
      Math.round(c.reduce((s,p)=>s+p[1],0)/4)},${
      Math.round(c.reduce((s,p)=>s+p[2],0)/4)})`;
  } catch (_) {}
}

/* ─── Reveal animation (once, after loader hides) ────────── */
function revealHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Canvas fades in first
  tl.to('#canvas-wrap', { opacity: 1, duration: 0.7, ease: 'power2.out' });

  // Hero elements stagger in on top of canvas
  tl.from('.hero-eyebrow',          { opacity: 0, y: -12, duration: 0.6 },               '<+0.15')
    .from('.hero-logo-img',         { opacity: 0, y:  28, scale: 0.97, duration: 1.0, ease: 'power4.out' }, '<+0.1')
    .from('.hero-role-row',         { opacity: 0, y:  16, duration: 0.7 },               '<+0.45')
    .from('.hero-desc',             { opacity: 0, y:  14, duration: 0.7 },               '<+0.18')
    .from('.hero-ctas',             { opacity: 0, y:  10, duration: 0.65, stagger: 0.1 }, '<+0.15')
    .from('.hero-scroll-indicator', { opacity: 0,         duration: 0.6 },               '<+0.25');
}

/* ─── Scroll driver — native + Lenis ────────────────────── */
function initScrollDriven() {
  const hero = document.getElementById('hero');
  const sc   = document.getElementById('scroll-container');
  if (!hero || !sc) return;

  function tick(scrollY) {
    const heroH  = hero.offsetHeight;   // ~100vh
    const scH    = sc.offsetHeight;     // 800vh
    const totalH = heroH + scH;         // full experience height

    // Frames run from the very first scroll (hero area included)
    const totalP = Math.min(1, Math.max(0, scrollY / totalH));
    const frame  = Math.min(Math.floor(totalP * FRAME_COUNT), FRAME_COUNT - 1);
    if (frame !== currentFrame) {
      currentFrame = frame;
      requestAnimationFrame(() => drawFrame(currentFrame));
    }

    // Sections/marquee/overlay remain relative to scroll-container start
    const scP = Math.min(1, Math.max(0, (scrollY - heroH) / scH));
    updateSections(scP);
    updateMarquee(scP);
    updateOverlay(scP);
  }

  // Lenis exposes real virtual scrollY via its event
  if (window.lenis) {
    window.lenis.on('scroll', e => {
      tick(typeof e.scroll !== 'undefined' ? e.scroll : window.scrollY);
    });
  }

  // Native scroll as fallback
  window.addEventListener('scroll', () => tick(window.scrollY), { passive: true });

  tick(window.scrollY);
}

/* ─── Fixed scroll-section animations ───────────────────── */
const sectionData = [];

function initScrollSections() {
  document.querySelectorAll('.scroll-section').forEach(el => {
    const enter = parseFloat(el.dataset.enter) / 100;
    const leave = parseFloat(el.dataset.leave) / 100;
    const anim  = el.dataset.animation || 'fade-up';
    const kids  = el.querySelectorAll(
      '.section-label, .section-heading, .section-body'
    );

    gsap.set(el,   { autoAlpha: 0 });
    gsap.set(kids, fromState(anim));

    const tl = gsap.timeline({
      paused: true,
      onStart()           { gsap.set(el, { autoAlpha: 1 }); },
      onReverseComplete() { gsap.set(el, { autoAlpha: 0 }); }
    });
    tl.to(kids, toState(anim));

    sectionData.push({ el, enter, leave, tl, active: false });
  });
}

function fromState(anim) {
  if (anim === 'slide-left')  return { x: -60, opacity: 0 };
  if (anim === 'slide-right') return { x:  60, opacity: 0 };
  if (anim === 'scale-up')    return { scale: 0.88, opacity: 0 };
  return { y: 40, opacity: 0 };
}
function toState(anim) {
  const base = { stagger: 0.13, duration: 0.85, ease: 'power3.out' };
  if (anim === 'slide-left')  return { x: 0, opacity: 1, ...base };
  if (anim === 'slide-right') return { x: 0, opacity: 1, ...base };
  if (anim === 'scale-up')    return { scale: 1, opacity: 1, ...base };
  return { y: 0, opacity: 1, ...base };
}

function updateSections(p) {
  sectionData.forEach(s => {
    const vis = p >= s.enter && p < s.leave;
    if ( vis && !s.active) { s.tl.play();    s.active = true;  }
    if (!vis &&  s.active) { s.tl.reverse(); s.active = false; }
  });
}

/* ─── Marquee ────────────────────────────────────────────── */
function updateMarquee(p) {
  const wrap = document.getElementById('hero-marquee');
  if (!wrap) return;
  let op = 1;
  if (p < 0.05) op = p / 0.05;
  if (p > 0.93) op = Math.max(0, (0.97 - p) / 0.04);
  wrap.style.opacity = op;
  const txt = wrap.querySelector('.marquee-text');
  if (txt) txt.style.transform = `translateX(${-28 * p}%)`;
}

/* ─── Dark overlay ───────────────────────────────────────── */
function updateOverlay(p) {
  const ov = document.getElementById('dark-overlay');
  if (!ov) return;
  let op = 0;
  if      (p >= 0.44 && p <= 0.52) op = (p - 0.44) / 0.08 * 0.88;
  else if (p >  0.52 && p <  0.58) op = 0.88;
  else if (p >= 0.58 && p <= 0.64) op = 0.88 * (1 - (p - 0.58) / 0.06);
  ov.style.opacity = op;
}

/* ─── Stat counters ──────────────────────────────────────── */
function initStatCounters() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target   = parseFloat(el.dataset.value   || 0);
    const decimals = parseInt(el.dataset.decimals  || 0);
    const proxy    = { val: 0 };

    gsap.to(proxy, {
      val: target,
      duration: 2.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el.closest('.stat-item') || el,
        start: 'top 85%',
        toggleActions: 'play none none reset'
      },
      onUpdate() {
        el.textContent = decimals
          ? proxy.val.toFixed(decimals)
          : Math.round(proxy.val);
      },
      onComplete() {
        el.textContent = decimals ? target.toFixed(decimals) : target;
      }
    });
  });
}

/* ─── Role cycle ─────────────────────────────────────────── */
function initRoleCycle() {
  const el = document.getElementById('hero-role');
  if (!el) return;
  const roles = ['CASTING', 'MODELING', 'PRODUCTION', 'PUBLIC RELATIONS'];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % roles.length;
    gsap.timeline()
      .to(el, { opacity: 0, y: -8, duration: 0.3,  ease: 'power2.in' })
      .call(() => { el.textContent = roles[i]; })
      .to(el, { opacity: 1, y:  0, duration: 0.35, ease: 'power2.out' });
  }, 2600);
}

/* ─── Below-canvas entrance animations ──────────────────── */
function initRevealAnimations() {
  gsap.from('.bento-item', {
    opacity: 0, y: 50, stagger: 0.1, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: '.bento-grid', start: 'top 82%' }
  });
  gsap.from('.pill', {
    opacity: 0, x: -28, stagger: 0.1, duration: 0.7, ease: 'power3.out',
    scrollTrigger: { trigger: '.pills-wrap', start: 'top 82%' }
  });
  gsap.from('.footer-heading, .footer-sub', {
    opacity: 0, y: 28, stagger: 0.12, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: '.footer-cta', start: 'top 82%' }
  });
}
