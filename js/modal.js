function initModals() {
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      e.preventDefault();
      openModal(trigger.dataset.modal);
    });
  });

  document.querySelectorAll('.modal-overlay, .modal-close').forEach(el => {
    el.addEventListener('click', () => {
      const wrap = el.closest('.modal-wrap');
      if (wrap) closeModal(wrap.id);
    });
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.modal-box');
      box.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      box.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = box.querySelector('#tab-' + btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  document.querySelectorAll('.modal-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const wrap = form.closest('.modal-wrap');
      if (wrap) closeModal(wrap.id);
      showToast('Thank you! We\'ll be in touch within 24 hours.');
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-wrap.open').forEach(m => closeModal(m.id));
    }
  });
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  const box = modal.querySelector('.modal-box');
  if (box) gsap.fromTo(box, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  const box = modal.querySelector('.modal-box');
  if (box) {
    gsap.to(box, { opacity: 0, y: 16, duration: 0.3, ease: 'power2.in',
      onComplete: () => { modal.classList.remove('open'); document.body.style.overflow = ''; }
    });
  } else {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  gsap.timeline()
    .fromTo(t, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 })
    .to(t, { opacity: 0, y: -12, duration: 0.4, delay: 2.8, onComplete: () => t.remove() });
}
