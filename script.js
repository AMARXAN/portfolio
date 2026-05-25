/* ════════════════════════════════════════════
   AMARXAN PORTFOLIO — script.js
   Skola.mn inspired clean theme
   ════════════════════════════════════════════ */

/* ── Toast helper ────────────────────────── */
function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

/* ── Navbar scroll ───────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── Hamburger ───────────────────────────── */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('hidden');
});

// Close mobile menu on any link/button click inside it
mobileMenu.addEventListener('click', (e) => {
  const target = e.target.closest('a, button');
  if (target) {
    hamburger.classList.remove('open');
    mobileMenu.classList.add('hidden');
  }
});

/* ── Active nav link on scroll ───────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(l => {
    l.classList.toggle('active-link', l.getAttribute('href') === '#' + current);
  });
}, { passive: true });

/* ── Reveal on scroll ────────────────────── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ── Counter animation ───────────────────── */
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el      = entry.target;
    const target  = parseInt(el.dataset.target);
    const suffix  = el.dataset.suffix || '';
    const dur     = 1200;
    const step    = 16;
    const inc     = target / (dur / step);
    let current   = 0;
    const timer   = setInterval(() => {
      current += inc;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current) + suffix;
    }, step);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

/* ── Skill tabs ──────────────────────────── */
const skillTabs  = document.querySelectorAll('.skill-tab');
const skillItems = document.querySelectorAll('.skill-item');

skillTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    skillTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const cat = tab.dataset.cat;
    skillItems.forEach(item => {
      item.style.display = (cat === 'all' || item.dataset.cat === cat) ? '' : 'none';
    });
    // Re-animate only visible bars
    animateSkillBars();
  });
});

function animateSkillBars() {
  document.querySelectorAll('.skill-item').forEach(item => {
    if (item.style.display === 'none') return;
    const bar = item.querySelector('.skill-bar');
    if (!bar) return;
    bar.style.width = '0%';
    // Allow the browser to register the reset before animating
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.width = bar.dataset.width;
      });
    });
  });
}

/* ── Skill bar trigger on scroll (fire once) */
let skillsAnimated = false;
const skillObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !skillsAnimated) {
      skillsAnimated = true;
      animateSkillBars();
    }
  });
}, { threshold: 0.15 });
const skillSection = document.getElementById('skills-grid');
if (skillSection) skillObs.observe(skillSection);


/* ── Project filter ──────────────────────── */
const filterBtns   = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      const show = filter === 'all' || card.dataset.type === filter;
      card.classList.toggle('hidden-card', !show);
    });
  });
});

/* ── Copy email ──────────────────────────── */
const copyBtn = document.getElementById('copy-email-btn');
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(copyBtn.dataset.email).then(() => {
      document.getElementById('copy-label').textContent = 'Copied!';
      showToast('✓ Email copied to clipboard');
      setTimeout(() => { document.getElementById('copy-label').textContent = 'Copy Email'; }, 2000);
    });
  });
}

/* ── Contact form ────────────────────────── */
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn    = form.querySelector('button[type="submit"]');
    const label  = document.getElementById('submit-label');
    const icon   = document.getElementById('submit-icon');
    const msg    = document.getElementById('form-msg');

    label.textContent = 'Sending...';
    btn.disabled = true;

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        label.textContent = 'Message Sent!';
        if (icon) icon.style.display = 'none';
        msg.textContent = '✓ Thank you! I\'ll get back to you soon.';
        msg.classList.remove('hidden');
        msg.style.color = '#4ade80';
        form.reset();
      } else {
        throw new Error('Failed');
      }
    } catch {
      label.textContent = 'Send Message';
      btn.disabled = false;
      msg.textContent = '✗ Something went wrong. Please try again.';
      msg.classList.remove('hidden');
      msg.style.color = '#f87171';
    }
  });
}
