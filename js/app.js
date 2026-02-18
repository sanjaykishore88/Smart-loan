/* ============================================================
   SmartLoan — Shared App JS
   Navigation · Toast · State · Utilities
   ============================================================ */

// ── State Management ──
const State = {
  get(key, def = null) {
    try { const v = localStorage.getItem('SmartLoan_' + key); return v ? JSON.parse(v) : def; } catch { return def; }
  },
  set(key, val) {
    try { localStorage.setItem('SmartLoan_' + key, JSON.stringify(val)); } catch {}
  },
  defaults() {
    if (!State.get('initialized')) {
      State.set('trustScore', 0);
      State.set('verified', false);
      State.set('educationProgress', { completed: [], badges: [] });
      State.set('activeLoan', null);
      State.set('repaymentHistory', []);
      State.set('eligibilityResult', null);
      State.set('initialized', true);
    }
  }
};
State.defaults();

// ── Toast Notifications ──
function showToast(message, type = 'info', duration = 4000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', warning: '⚠️', danger: '❌', info: 'ℹ️' };
  const colors = { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#818cf8' };
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.borderLeftColor = colors[type] || colors.info;
  toast.style.borderLeftWidth = '3px';
  toast.innerHTML = `<span style="font-size:1.1rem">${icons[type] || icons.info}</span>
    <span style="font-size:0.875rem;color:var(--text-primary);flex:1">${message}</span>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem;padding:0 0 0 0.5rem">×</button>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── Navigation Active State ──
function setActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const hrefFile = href.split('/').pop();
    a.classList.toggle('active', hrefFile === path || (path === 'index.html' && href === '../index.html'));
  });
}

// ── Mobile Nav Toggle ──
function initMobileNav() {
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
        mobileNav.classList.remove('open');
      }
    });
  }
}

// ── Trust Score Badge in Nav ──
function updateNavTrustScore() {
  const score = State.get('trustScore', 0);
  const el = document.getElementById('nav-trust-score');
  if (el) {
    el.textContent = score;
    el.style.display = score > 0 ? 'inline-flex' : 'none';
  }
}

// ── Animate Number ──
function animateNumber(el, from, to, duration = 1200, suffix = '') {
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * ease) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ── Animate Progress Bar ──
function animateProgress(el, targetPct, delay = 200) {
  setTimeout(() => { el.style.width = targetPct + '%'; }, delay);
}

// ── Score Circle SVG ──
function renderScoreCircle(containerId, score, color = '#6366f1') {
  const container = document.getElementById(containerId);
  if (!container) return;
  const r = 68; const cx = 80; const cy = 80;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const scoreColor = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';
  container.innerHTML = `
    <svg width="160" height="160" viewBox="0 0 160 160">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="12"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${scoreColor}" stroke-width="12"
        stroke-dasharray="${circ}" stroke-dashoffset="${circ}"
        stroke-linecap="round"
        style="transition:stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)"
        id="${containerId}-arc"/>
    </svg>
    <div class="score-value">
      <span id="${containerId}-num" style="color:${scoreColor}">0</span>
      <span class="score-label">Trust Score</span>
    </div>`;
  setTimeout(() => {
    const arc = document.getElementById(containerId + '-arc');
    if (arc) arc.style.strokeDashoffset = offset;
    const num = document.getElementById(containerId + '-num');
    if (num) animateNumber(num, 0, score, 1400);
  }, 300);
}

// ── Countdown Timer ──
function startCountdown(elementId, dueDate) {
  function update() {
    const el = document.getElementById(elementId);
    if (!el) return;
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due - now;
    if (diff <= 0) { el.textContent = 'OVERDUE'; el.style.color = 'var(--accent-red)'; return; }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    el.textContent = `${d}d ${h}h ${m}m`;
  }
  update();
  setInterval(update, 60000);
}

// ── Format Currency ──
function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

// ── Intersection Observer for Animations ──
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  initMobileNav();
  updateNavTrustScore();
  initScrollAnimations();
});
