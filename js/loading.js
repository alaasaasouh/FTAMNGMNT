const FRAME_COUNT = 145;
window.frameImages = new Array(FRAME_COUNT).fill(null);

function preloadFrames(onComplete) {
  const loaderBar = document.getElementById('loader-bar');
  const loaderPct = document.getElementById('loader-percent');
  const phase1    = Math.min(14, FRAME_COUNT);
  let   p1done    = 0;
  let   timerDone = false;
  let   framesDone = false;

  function tryLaunch() {
    if (timerDone && framesDone) onComplete && onComplete();
  }

  // Animated fake progress (visually satisfying, 900 ms)
  let fakeP = 0;
  const ticker = setInterval(() => {
    fakeP = Math.min(98, fakeP + Math.random() * 14 + 4);
    if (loaderBar) loaderBar.style.width = fakeP + '%';
    if (loaderPct) loaderPct.textContent = Math.round(fakeP);
  }, 70);

  setTimeout(() => {
    clearInterval(ticker);
    fakeP = 100;
    if (loaderBar) loaderBar.style.width = '100%';
    if (loaderPct) loaderPct.textContent = 100;
    timerDone = true;
    tryLaunch();
  }, 1000);

  // Load first 14 frames (enough for initial display)
  function loadFrame(i, cb) {
    const img = new Image();
    img.src   = 'frames/frame_' + String(i + 1).padStart(4, '0') + '.jpg';
    img.onload = img.onerror = () => {
      window.frameImages[i] = img;
      if (cb) cb();
    };
  }

  for (let i = 0; i < phase1; i++) {
    loadFrame(i, () => {
      p1done++;
      if (p1done === phase1) {
        framesDone = true;
        tryLaunch();
        // Load remaining 131 frames silently in background
        for (let j = phase1; j < FRAME_COUNT; j++) {
          loadFrame(j, null);
        }
      }
    });
  }
}

function hideLoader(callback) {
  const loader = document.getElementById('loader');
  if (!loader) { callback && callback(); return; }
  gsap.timeline()
    .to('.loader-logo',  { opacity: 0, y: -18, duration: 0.5, ease: 'power2.in' })
    .to('.loader-tagline', { opacity: 0, duration: 0.3 }, '<')
    .to(loader, {
      opacity: 0, duration: 0.55, ease: 'power2.inOut',
      onComplete: () => { loader.style.display = 'none'; callback && callback(); }
    }, '-=0.15');
}
