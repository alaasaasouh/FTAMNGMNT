function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === currentFile) link.classList.add('active');
  });

  let lastScroll = 0;
  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 60);
    navbar.classList.toggle('hidden', y > lastScroll && y > 200);
    lastScroll = Math.max(0, y);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}
