const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
}, { threshold: 0.15 });
document.querySelectorAll('.fade-up, .fade-left, .fade-right').forEach(el => observer.observe(el));

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href.length < 2) return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── PROJECT POST MODAL ── */
(function () {
  const modal = document.getElementById('post-modal');
  if (!modal) return;
  const $ = id => document.getElementById(id);
  const img = $('pm-img'), time = $('pm-time'), badge = $('pm-badge'), title = $('pm-title'),
        caption = $('pm-caption'), tags = $('pm-tags'), link = $('pm-link'), like = $('pm-like');
  let lastFocus = null;
  const liked = new Set();
  let current = null;

  function setLike(on) {
    like.classList.toggle('liked', on);
    like.setAttribute('aria-pressed', on);
    like.innerHTML = on ? '&#9829;' : '&#9825;';
  }

  // QR code via the goqr.me API (api.qrserver.com), purple on white for reliable scanning
  const qr = $('pm-qr'), qrImg = $('pm-qr-img'), qrLink = $('pm-qr-link'), qrUrl = $('pm-qr-url');
  function updateQr(card) {
    if (card.dataset.qr !== 'true' || !card.dataset.link) {
      qr.hidden = true;
      qrImg.removeAttribute('src');
      return;
    }
    const url = card.dataset.link;
    qrImg.src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&format=svg&margin=0&ecc=M'
      + '&color=5A2D82&bgcolor=FFFFFF&data=' + encodeURIComponent(url);
    qrLink.href = url;
    qrUrl.textContent = url.replace(/^https?:\/\//, '');
    qr.hidden = false;
  }

  function open(card) {
    lastFocus = document.activeElement;
    current = card.dataset.project;
    const src = card.querySelector('img[src*="project"]');
    const badgeEl = card.querySelector('.w-100 span');
    const titleEl = card.querySelector('.mb-1');
    const captionEl = titleEl.nextElementSibling;
    const tagEls = card.querySelectorAll('.gap-1 span');

    img.src = src.getAttribute('src');
    img.alt = titleEl.textContent.trim() + ' screenshot';
    time.textContent = card.querySelector('div[style*="B87EC4"]').textContent.trim();
    badge.textContent = badgeEl.textContent;
    badge.style.backgroundColor = badgeEl.style.backgroundColor;
    badge.style.color = badgeEl.style.color;
    title.textContent = titleEl.textContent.trim();
    caption.textContent = captionEl.textContent.replace(/\s+/g, ' ').trim();
    tags.innerHTML = '';
    tagEls.forEach(t => tags.appendChild(t.cloneNode(true)));

    if (card.dataset.link) {
      link.href = card.dataset.link;
      link.textContent = card.dataset.linkLabel + ' \u2197';
      link.hidden = false;
    } else {
      link.hidden = true;
      link.removeAttribute('href');
    }

    updateQr(card);
    setLike(liked.has(current));
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modal.querySelector('.pm-close').focus();
  }

  function close() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('.post-card[data-project]').forEach(card => {
    card.addEventListener('click', e => { if (!e.target.closest('a')) open(card); });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); }
    });
  });

  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  like.addEventListener('click', () => {
    const on = !liked.has(current);
    on ? liked.add(current) : liked.delete(current);
    setLike(on);
  });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...modal.querySelectorAll('button, a[href]')].filter(x => !x.hidden && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
