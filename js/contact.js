function initContact() {
  const form = document.getElementById('apply-form') || document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    if (btn) { btn.textContent = 'SENT!'; btn.disabled = true; }
    showToast('Thank you! We\'ll review your application and be in touch soon.');
    setTimeout(() => {
      if (btn) { btn.textContent = 'SUBMIT APPLICATION'; btn.disabled = false; }
      form.reset();
    }, 4000);
  });

  gsap.from('.form-section', {
    opacity: 0, y: 40, duration: 0.7, ease: 'power3.out',
    scrollTrigger: { trigger: '.form-section', start: 'top 80%' }
  });
}
