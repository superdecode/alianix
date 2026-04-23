/* ═══════════════════════════════
   ALIANIX — main.js
═══════════════════════════════ */

// ── NAVBAR SCROLL
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── HERO CANVAS — particle network with scroll parallax
(function initCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const LIME       = '189,254,0';
  const NODE_COUNT = 38;
  const MAX_DIST   = 130;
  let W, H, scrollY = 0;

  /* resize */
  function resize() {
    const wrap = canvas.parentElement;
    W = canvas.width  = wrap.offsetWidth;
    H = canvas.height = wrap.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* scroll parallax + canvas fade-out as user scrolls past hero */
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    const heroH = canvas.parentElement.closest('section')?.offsetHeight || 600;
    canvas.style.opacity = Math.max(0, 1 - scrollY / (heroH * 0.65));
  });

  /* nodes */
  const nodes = Array.from({ length: NODE_COUNT }, () => ({
    x:  Math.random() * 1,   // 0-1 relative
    y:  Math.random() * 1,
    vx: (Math.random() - 0.5) * 0.0006,
    vy: (Math.random() - 0.5) * 0.0006,
    r:  Math.random() * 2.2 + 1.2,
    pulse: Math.random() * Math.PI * 2,
  }));

  /* special "active" nodes that glow */
  const activeIdx = new Set([0, 5, 12, 19, 27]);

  let frame = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const parallax = scrollY * 0.18;
    frame++;

    /* update positions */
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > 1) n.vx *= -1;
      if (n.y < 0 || n.y > 1) n.vy *= -1;
      n.pulse += 0.018;
    });

    /* draw edges */
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const ax = a.x * W, ay = a.y * H - parallax;
        const bx = b.x * W, by = b.y * H - parallax;
        const dist = Math.hypot(ax - bx, ay - by);
        if (dist > MAX_DIST) continue;
        const alpha = (1 - dist / MAX_DIST) * 0.22;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = `rgba(${LIME},${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    /* draw nodes */
    nodes.forEach((n, i) => {
      const px = n.x * W;
      const py = n.y * H - parallax;
      const isActive = activeIdx.has(i);
      const pulse = isActive ? 0.6 + Math.sin(n.pulse) * 0.4 : 0.45;

      if (isActive) {
        /* outer glow ring */
        const grad = ctx.createRadialGradient(px, py, 0, px, py, n.r * 5);
        grad.addColorStop(0,   `rgba(${LIME},0.18)`);
        grad.addColorStop(1,   `rgba(${LIME},0)`);
        ctx.beginPath();
        ctx.arc(px, py, n.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(px, py, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${LIME},${pulse})`;
      ctx.fill();
    });

    /* animated data-flow packet: a bright dot moving along one edge */
    const t = (frame % 220) / 220;
    const src = nodes[3], dst = nodes[17];
    const fx = (src.x + (dst.x - src.x) * t) * W;
    const fy = (src.y + (dst.y - src.y) * t) * H - parallax;
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${LIME},0.9)`;
    ctx.fill();

    requestAnimationFrame(draw);
  }

  draw();
})();

// ── HAMBURGER MOBILE MENU
function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
}

// ── INTERSECTION OBSERVER — fade-up animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

// ── MODAL OPEN / CLOSE
function openModal() {
  document.getElementById('modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.body.style.overflow = '';
}
function handleOverlayClick(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── FORM SUBMIT
function handleSubmit(e) {
  e.preventDefault();
  const name  = document.getElementById('f-name').value.trim();
  const email = document.getElementById('f-email').value.trim();
  if (!name || !email) { alert('Por favor completa los campos requeridos.'); return; }

  document.getElementById('diag-form').style.display = 'none';
  document.querySelector('.modal-title').style.display = 'none';
  document.querySelector('.modal-sub').style.display = 'none';
  document.getElementById('form-success').style.display = 'block';
}
