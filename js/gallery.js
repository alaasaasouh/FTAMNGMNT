function initGallery() {
  const filters = document.querySelectorAll('.filter-btn');
  const items   = document.querySelectorAll('.gallery-item');
  if (!filters.length) return;

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      items.forEach(item => {
        const show = cat === 'all' || item.dataset.cat === cat;
        gsap.to(item, { opacity: show ? 1 : 0.15, scale: show ? 1 : 0.97, duration: 0.35, ease: 'power2.out' });
        item.style.pointerEvents = show ? '' : 'none';
      });
    });
  });

  gsap.from('.gallery-item', {
    opacity: 0, y: 30, stagger: 0.05, duration: 0.6, ease: 'power3.out',
    scrollTrigger: { trigger: '.gallery-grid', start: 'top 85%' }
  });
}
