/**
 * ECHO – Shared JavaScript Utilities
 * Particle Engine, Navigation, Toasts, XP Bars
 */

// ─── Particle Background Engine ─────────────────────────────────
class ParticleEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouseX = 0;
    this.mouseY = 0;
    this.resize();
    this.init();
    this.animate();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('mousemove', e => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    this.particles = [];
    const count = Math.min(120, Math.floor(window.innerWidth / 14));
    for (let i = 0; i < count; i++) this.particles.push(this.createParticle());
  }

  createParticle(x, y) {
    const palettes = [
      { r: 0,   g: 240, b: 255 },  // cyan
      { r: 191, g: 0,   b: 255 },  // purple
      { r: 0,   g: 255, b: 136 },  // green
    ];
    const c = palettes[Math.floor(Math.random() * palettes.length)];
    return {
      x: x ?? Math.random() * (this.canvas?.width  || window.innerWidth),
      y: y ?? Math.random() * (this.canvas?.height || window.innerHeight),
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2.5 + 0.5,
      alpha: Math.random() * 0.6 + 0.2,
      alphaDir: (Math.random() - 0.5) * 0.01,
      r: c.r, g: c.g, b: c.b,
      connectDist: 100 + Math.random() * 60,
    };
  }

  animate() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw connections
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i], b = this.particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < a.connectDist) {
          const opacity = (1 - dist / a.connectDist) * 0.2;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${a.r},${a.g},${a.b},${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // draw particles
    for (const p of this.particles) {
      // mouse attraction
      const mdx = this.mouseX - p.x, mdy = this.mouseY - p.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < 200) {
        p.vx += (mdx / mdist) * 0.03;
        p.vy += (mdy / mdist) * 0.03;
      }

      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.99; p.vy *= 0.99;
      p.alpha += p.alphaDir;
      if (p.alpha <= 0.1 || p.alpha >= 0.8) p.alphaDir *= -1;

      // wrap
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${p.alpha})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = `rgba(${p.r},${p.g},${p.b},0.8)`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(() => this.animate());
  }
}

// ─── Navigation ─────────────────────────────────────────────────
function initNav() {
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // highlight active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ─── Toast Notifications ─────────────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { info: '⚡', success: '✅', warning: '⚠️', error: '❌' };
  const colors = { info: '#00f0ff', success: '#00ff88', warning: '#ffd700', error: '#ff3a6e' };

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.borderLeftColor = colors[type] || colors.info;
  toast.style.borderLeftWidth = '3px';
  toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ─── Animate XP / Progress Bars ─────────────────────────────────
function animateBars() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const target = fill.dataset.width || '0%';
        setTimeout(() => { fill.style.width = target; }, 200);
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('[data-width]').forEach(el => {
    el.style.width = '0%';
    observer.observe(el);
  });
}

// ─── Card Fade-In on Scroll ──────────────────────────────────────
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ─── Counter Animation ───────────────────────────────────────────
function animateCounter(el, end, duration = 1800) {
  const start = 0;
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.floor(start + (end - start) * ease).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function initCounters() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const end = parseInt(el.dataset.count || '0', 10);
        animateCounter(el, end);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => observer.observe(el));
}

// ─── Page Init ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  new ParticleEngine('particle-canvas');
  initNav();
  animateBars();
  initScrollReveal();
  initCounters();
});
