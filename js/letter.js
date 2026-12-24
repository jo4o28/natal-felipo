/* =====================================================================
   Cartão de Natal Virável (4 páginas):
   0: Capa → 1: Mensagem → 2: 3 Fotos → 3: Contracapa (Abraço pixel art)
   Inclui swipe para celular/iOS, setas, pontinhos, lightbox e corações!
   ===================================================================== */

(function () {
  'use strict';

  let currentPage = 0;
  let pages = [];
  let dots = [];
  let counterEl = null;
  let prevBtn = null;
  let nextBtn = null;
  let nextLabel = null;
  let hugStarted = false;

  function goToPage(index, direction) {
    if (!pages.length) return;
    const clamped = Math.max(0, Math.min(pages.length - 1, index));
    if (clamped === currentPage && pages[clamped].classList.contains('is-active')) {
      return;
    }

    const dir = direction || (clamped >= currentPage ? 'next' : 'prev');

    pages.forEach((p) => {
      p.classList.remove('is-active', 'flip-in-next', 'flip-in-prev');
    });

    const target = pages[clamped];
    // Força reflow para reiniciar a animação de virar página
    void target.offsetWidth;
    target.classList.add('is-active', dir === 'next' ? 'flip-in-next' : 'flip-in-prev');
    currentPage = clamped;

    dots.forEach((d, idx) => {
      const active = idx === clamped;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (counterEl) {
      counterEl.textContent = clamped === 3
        ? 'Contracapa (4 de 4)'
        : clamped === 0
          ? 'Capa (1 de 4)'
          : `Página ${clamped + 1} de 4`;
    }

    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextBtn) {
      nextBtn.disabled = clamped === pages.length - 1;
    }
    if (nextLabel) {
      nextLabel.textContent =
        clamped === 2 ? 'Contracapa' : clamped === 3 ? 'Fim ♥' : 'Virar';
    }

    // Inicia a animação pixel art do abraço somente quando a contracapa aparecer (ou ao pré-abrir)
    if (clamped === 3 && !hugStarted && typeof window.initHugCanvas === 'function') {
      hugStarted = true;
      window.initHugCanvas();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.revealLetterItems = function () {
    currentPage = 0;
    if (!pages.length) return;
    pages.forEach((p, idx) => {
      p.classList.remove('is-active', 'flip-in-next', 'flip-in-prev');
      if (idx === 0) p.classList.add('is-active');
    });
    dots.forEach((d, idx) => {
      const active = idx === 0;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (counterEl) counterEl.textContent = 'Capa (1 de 4)';
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = false;
    if (nextLabel) nextLabel.textContent = 'Virar';
  };

  document.addEventListener('DOMContentLoaded', () => {
    pages = Array.from(document.querySelectorAll('.card-page'));
    dots = Array.from(document.querySelectorAll('.p-dot'));
    counterEl = document.getElementById('page-counter');
    prevBtn = document.getElementById('btn-prev-page');
    nextBtn = document.getElementById('btn-next-page');
    nextLabel = document.getElementById('next-label');

    if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1, 'prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1, 'next'));

    document.querySelectorAll('.js-next-page').forEach((btn) => {
      btn.addEventListener('click', () => goToPage(currentPage + 1, 'next'));
    });

    document.querySelectorAll('.js-go-cover').forEach((btn) => {
      btn.addEventListener('click', () => goToPage(0, 'prev'));
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.dataset.target, 10);
        if (!Number.isNaN(idx)) goToPage(idx);
      });
    });

    // Swipe lateral para virar páginas no celular / iOS!
    const bookStage = document.getElementById('book-stage');
    const lightbox = document.getElementById('lightbox');
    let sx = null;
    let sy = null;
    if (bookStage) {
      bookStage.addEventListener('touchstart', (e) => {
        if (lightbox && lightbox.classList.contains('is-open')) return;
        if (e.touches && e.touches.length === 1) {
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
        }
      }, { passive: true });
      bookStage.addEventListener('touchend', (e) => {
        if (sx === null || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        sx = null; sy = null;
        if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0 && currentPage < pages.length - 1) goToPage(currentPage + 1, 'next');
          else if (dx > 0 && currentPage > 0) goToPage(currentPage - 1, 'prev');
        }
      }, { passive: true });
    }

    // Setas do teclado no desktop
    window.addEventListener('keydown', (e) => {
      const letterView = document.getElementById('letter-view');
      if (!letterView || letterView.classList.contains('is-hidden')) return;
      if (lightbox && lightbox.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') goToPage(currentPage + 1, 'next');
      if (e.key === 'ArrowLeft') goToPage(currentPage - 1, 'prev');
    });

    // Inicializa estado
    window.revealLetterItems();

    /* ----------------------------------------------------------------
       Lightbox das 3 fotos (com suporte a toque/swipe para iOS!)
       ---------------------------------------------------------------- */
    const zoomTargets = Array.from(document.querySelectorAll('.js-zoom'));
    const lbImg = document.getElementById('lb-img');
    const lbCaption = document.getElementById('lb-caption');
    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    let lbIndex = 0;
    let lbTouchX = null;

    function showLightbox(index) {
      if (!lightbox || zoomTargets.length === 0) return;
      lbIndex = (index + zoomTargets.length) % zoomTargets.length;
      const el = zoomTargets[lbIndex];
      lbImg.src = el.dataset.src;
      lbImg.alt = el.querySelector('img')?.alt || '';
      lbCaption.textContent = el.dataset.caption || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    }

    function hideLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    zoomTargets.forEach((el, idx) => {
      el.addEventListener('click', () => showLightbox(idx));
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showLightbox(idx);
        }
      });
    });

    if (lbClose) lbClose.addEventListener('click', hideLightbox);
    if (lbPrev) lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showLightbox(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', (e) => { e.stopPropagation(); showLightbox(lbIndex + 1); });
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) hideLightbox();
      });
      lightbox.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) lbTouchX = e.touches[0].clientX;
      }, { passive: true });
      lightbox.addEventListener('touchend', (e) => {
        if (lbTouchX === null || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - lbTouchX;
        lbTouchX = null;
        if (Math.abs(dx) > 48) showLightbox(dx < 0 ? lbIndex + 1 : lbIndex - 1);
      }, { passive: true });
    }

    window.addEventListener('keydown', (e) => {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') hideLightbox();
      if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
    });

    /* ----------------------------------------------------------------
       Chuva de corações na contracapa
       ---------------------------------------------------------------- */
    const heartBtn = document.getElementById('btn-hearts');
    const canvas = document.getElementById('hearts-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    let particles = [];
    let raf = null;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function burstHearts() {
      if (!ctx || !canvas) return;
      resize();
      const cols = ['#ff5b8b', '#f6b2c3', '#f4c95d', '#fcf2e2', '#b83258'];
      for (let i = 0; i < 46; i++) {
        particles.push({
          x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 160,
          y: window.innerHeight * 0.62 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 4.6,
          vy: -3.2 - Math.random() * 5.2,
          size: 5 + Math.random() * 7,
          color: cols[Math.floor(Math.random() * cols.length)],
          life: 1,
          decay: 0.008 + Math.random() * 0.008,
        });
      }
      if (!raf) step();
    }

    function drawMiniHeart(x, y, s, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s * 0.5, -s * 0.25, -s, s * 0.2, 0, s);
      ctx.bezierCurveTo(s, s * 0.2, s * 0.5, -s * 0.25, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    }

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.09;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        drawMiniHeart(p.x, p.y, p.size, p.color, Math.max(0, p.life));
      }
      if (particles.length > 0) {
        raf = requestAnimationFrame(step);
      } else {
        raf = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    if (heartBtn) heartBtn.addEventListener('click', burstHearts);
  });
})();
