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
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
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


/* ── (10) Project filter + search ────────── */
const filterBtns   = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const projectSearch = document.getElementById('project-search');
const noProjects   = document.getElementById('no-projects');
let activeFilter = 'all';

function applyProjectFilters() {
  const q = (projectSearch?.value || '').trim().toLowerCase();
  let shown = 0;
  projectCards.forEach(card => {
    const matchType = activeFilter === 'all' || card.dataset.type === activeFilter;
    const haystack = (
      (card.dataset.title || '') + ' ' +
      (card.dataset.desc || '') + ' ' +
      (card.dataset.tags || '')
    ).toLowerCase();
    const matchSearch = q === '' || haystack.includes(q);
    const show = matchType && matchSearch;
    card.classList.toggle('hidden-card', !show);
    if (show) shown++;
  });
  if (noProjects) noProjects.classList.toggle('hidden', shown !== 0);
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    applyProjectFilters();
  });
});
if (projectSearch) projectSearch.addEventListener('input', applyProjectFilters);

/* ── (9) Project modal ───────────────────── */
const modal       = document.getElementById('project-modal');
const modalClose  = document.getElementById('modal-close');

function openProjectModal(card) {
  document.getElementById('modal-emoji').textContent = card.dataset.emoji || '📁';
  document.getElementById('modal-badge').textContent = card.dataset.badge || 'Project';
  document.getElementById('modal-title').textContent = card.dataset.title || 'Project';
  document.getElementById('modal-role').textContent  = card.dataset.role || '';
  document.getElementById('modal-year').textContent  = card.dataset.year || '';
  document.getElementById('modal-desc').textContent  = card.dataset.desc || '';
  document.getElementById('modal-live').href         = card.dataset.live || '#';
  document.getElementById('modal-github').href       = card.dataset.github || '#';

  const tagsWrap = document.getElementById('modal-tags');
  tagsWrap.innerHTML = '';
  (card.dataset.tags || '').split(',').filter(Boolean).forEach(t => {
    const span = document.createElement('span');
    span.className = 'tech-tag';
    span.textContent = t.trim();
    tagsWrap.appendChild(span);
  });

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('.project-details-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const card = btn.closest('.project-card');
    if (card) openProjectModal(card);
  });
});
if (modalClose) modalClose.addEventListener('click', closeProjectModal);
if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeProjectModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeProjectModal();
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

/* ── (11) Contact form validation + submit ─ */
const form = document.getElementById('contact-form');

function setError(id, msg) {
  const el = document.getElementById('err-' + id);
  const input = document.getElementById('form-' + id);
  if (!el) return;
  if (msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
    input?.classList.add('input-error');
  } else {
    el.classList.add('hidden');
    input?.classList.remove('input-error');
  }
}

function validateForm() {
  let ok = true;
  const name    = document.getElementById('form-name').value.trim();
  const email   = document.getElementById('form-email').value.trim();
  const message = document.getElementById('form-message').value.trim();
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.length < 2) { setError('name', t('err.name')); ok = false; } else setError('name', '');
  if (!emailRe.test(email)) { setError('email', t('err.email')); ok = false; } else setError('email', '');
  if (message.length < 10) { setError('message', t('err.message')); ok = false; } else setError('message', '');
  return ok;
}

// Live-clear errors as the user types
['name', 'email', 'message'].forEach(id => {
  const input = document.getElementById('form-' + id);
  input?.addEventListener('input', () => setError(id, ''));
});

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) { showToast('⚠ Please fix the errors above'); return; }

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

/* ── (5) Preloader ───────────────────────── */
window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  if (pre) {
    pre.classList.add('done');
    setTimeout(() => pre.remove(), 600);
  }
});

/* ── (4) Scroll progress bar ─────────────── */
const progress = document.getElementById('scroll-progress');
function updateProgress() {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  if (progress) progress.style.width = (scrolled * 100) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

/* ── (3) Scroll to top ───────────────────── */
const scrollTopBtn = document.getElementById('scroll-top');
window.addEventListener('scroll', () => {
  scrollTopBtn?.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
scrollTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── (6) Custom cursor (pointer devices) ─── */
const cursorDot  = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
  document.body.classList.add('has-custom-cursor');
  let rx = 0, ry = 0, dx = 0, dy = 0;
  document.addEventListener('mousemove', (e) => {
    dx = e.clientX; dy = e.clientY;
    cursorDot.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  (function ring() {
    rx += (dx - rx) * 0.18;
    ry += (dy - ry) * 0.18;
    cursorRing.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(ring);
  })();
  document.querySelectorAll('a, button, .project-card, .card, input, textarea')
    .forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
    });
}

/* ── (7) Typing animation ────────────────── */
const typedEl = document.getElementById('typed-text');
const TYPED_ROLES = {
  en: ['Freelance Developer', 'React Specialist', 'Node.js Engineer', 'UI/UX Enthusiast', 'Problem Solver'],
  mn: ['Фрилансер хөгжүүлэгч', 'React мэргэжилтэн', 'Node.js инженер', 'UI/UX дизайнер', 'Асуудал шийдэгч']
};
let typeRoleIdx = 0, typeCharIdx = 0, typingDeleting = false;
function typeLoop() {
  if (!typedEl) return;
  const roles = TYPED_ROLES[currentLang] || TYPED_ROLES.en;
  const word = roles[typeRoleIdx % roles.length];
  if (typingDeleting) {
    typeCharIdx--;
  } else {
    typeCharIdx++;
  }
  typedEl.textContent = word.substring(0, typeCharIdx);
  let delay = typingDeleting ? 45 : 90;
  if (!typingDeleting && typeCharIdx === word.length) {
    delay = 1600; typingDeleting = true;
  } else if (typingDeleting && typeCharIdx === 0) {
    typingDeleting = false; typeRoleIdx++; delay = 350;
  }
  setTimeout(typeLoop, delay);
}
typeLoop();

/* ── (8) CV download (generated on the fly) ─ */
const cvBtn = document.getElementById('download-cv');
if (cvBtn) {
  cvBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const cv = `AMARXAN — Freelance Developer
=====================================
Location : Ulaanbaatar, Mongolia
Email    : amarxan002@gmail.com
Focus    : Web & App Development

SUMMARY
-------
Freelance developer crafting fast, modern and scalable web applications.
3+ years of experience, 20+ projects delivered, 15+ happy clients.

SKILLS
------
Frontend : React / Next.js, JavaScript / TypeScript, Tailwind CSS, Vue.js
Backend  : Node.js / Express, REST APIs / GraphQL
Database : MongoDB, PostgreSQL / MySQL
Tools    : Docker, Git, CI/CD, Vercel, AWS, Firebase

EXPERIENCE
----------
Senior Freelance Developer — Self-Employed (2022 — Present)
Frontend Developer — Tech Startup, Ulaanbaatar (2021 — 2022)

EDUCATION
---------
B.Sc. Computer Science — National University of Mongolia (2018 — 2022)

Generated from amarxan.dev
`;
    const blob = new Blob([cv], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AMARXAN-CV.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('⬇ CV download started');
  });
}

/* ── (12) Testimonials carousel ──────────── */
(function initCarousel() {
  const track = document.getElementById('t-track');
  const dotsWrap = document.getElementById('t-dots');
  const prev = document.getElementById('t-prev');
  const next = document.getElementById('t-next');
  if (!track) return;
  const slides = Array.from(track.children);

  function perView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }
  let index = 0;

  function pages() { return Math.max(1, slides.length - perView() + 1); }

  function go(i) {
    index = Math.max(0, Math.min(i, pages() - 1));
    const slideW = slides[0].getBoundingClientRect().width + 20; // gap
    track.scrollTo({ left: index * slideW, behavior: 'smooth' });
    renderDots();
  }

  function renderDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < pages(); i++) {
      const d = document.createElement('button');
      d.className = 't-dot' + (i === index ? ' active' : '');
      d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      d.addEventListener('click', () => go(i));
      dotsWrap.appendChild(d);
    }
  }

  prev?.addEventListener('click', () => go(index - 1));
  next?.addEventListener('click', () => go(index + 1));

  // Autoplay
  let auto = setInterval(() => go(index + 1 >= pages() ? 0 : index + 1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(auto));
  track.addEventListener('mouseleave', () => {
    auto = setInterval(() => go(index + 1 >= pages() ? 0 : index + 1), 5000);
  });

  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => go(0), 200);
  });

  renderDots();
})();

/* ── (15) GitHub stats (graceful fallback) ─ */
(function githubStats() {
  const wrap = document.getElementById('github-stats');
  if (!wrap) return;
  const user = wrap.dataset.username || 'amarxan';
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  // Fallback values shown if the request fails (e.g. offline / rate-limited)
  const fallback = { repos: '24+', followers: '120+', following: '60+' };
  fetch('https://api.github.com/users/' + user)
    .then(r => { if (!r.ok) throw new Error('gh'); return r.json(); })
    .then(d => {
      set('gh-repos', d.public_repos ?? fallback.repos);
      set('gh-followers', d.followers ?? fallback.followers);
      set('gh-following', d.following ?? fallback.following);
    })
    .catch(() => {
      set('gh-repos', fallback.repos);
      set('gh-followers', fallback.followers);
      set('gh-following', fallback.following);
    });
})();

/* ── (20) Lazy load images ───────────────── */
(function lazyImages() {
  const imgs = document.querySelectorAll('img[data-src]');
  if (!imgs.length) return;
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const img = en.target;
      img.src = img.dataset.src;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.classList.add('loaded');
      obs.unobserve(img);
    });
  }, { rootMargin: '200px' });
  imgs.forEach(img => { img.loading = 'lazy'; io.observe(img); });
})();

/* ── Footer year ─────────────────────────── */
const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ════════════════════════════════════════════
   (2) i18n — language toggle  (MN / EN)
   ════════════════════════════════════════════ */
const I18N = {
  en: {
    'nav.about': 'About', 'nav.skills': 'Skills', 'nav.projects': 'Projects',
    'nav.experience': 'Experience', 'nav.blog': 'Blog', 'nav.reviews': 'Reviews', 'nav.hire': 'Hire Me',
    'hero.line1': 'Building the', 'hero.line2': 'web of tomorrow',
    'about.tag': 'About Me', 'about.title': 'Who I am', 'about.stack': 'My stack', 'about.github': 'GitHub Activity',
    'skills.tag': 'Tech Stack', 'skills.title': 'Skills & Tools',
    'projects.tag': 'Work', 'projects.title': 'Featured Projects', 'filter.all': 'All',
    'exp.tag': 'Background', 'exp.title': 'Experience & Education',
    'certs.tag': 'Credentials', 'certs.title': 'Certificates',
    'blog.tag': 'Writing', 'blog.title': 'Latest Articles', 'blog.all': 'View all posts →',
    'reviews.title': 'What Clients Say',
    'contact.tag': 'Contact', 'contact.title': "Let's Work Together",
    'form.name': 'Name', 'form.email': 'Email', 'form.message': 'Message', 'form.send': 'Send Message',
    'footer.top': '↑ Back to top',
    'err.name': 'Please enter your name (min 2 characters).',
    'err.email': 'Please enter a valid email address.',
    'err.message': 'Message must be at least 10 characters.'
  },
  mn: {
    'nav.about': 'Миний тухай', 'nav.skills': 'Ур чадвар', 'nav.projects': 'Төслүүд',
    'nav.experience': 'Туршлага', 'nav.blog': 'Блог', 'nav.reviews': 'Сэтгэгдэл', 'nav.hire': 'Холбогдох',
    'hero.line1': 'Маргаашийн', 'hero.line2': 'вэбийг бүтээж байна',
    'about.tag': 'Миний тухай', 'about.title': 'Би хэн бэ', 'about.stack': 'Технологи', 'about.github': 'GitHub идэвх',
    'skills.tag': 'Технологи', 'skills.title': 'Ур чадвар ба хэрэгслүүд',
    'projects.tag': 'Ажил', 'projects.title': 'Онцлох төслүүд', 'filter.all': 'Бүгд',
    'exp.tag': 'Намтар', 'exp.title': 'Туршлага ба боловсрол',
    'certs.tag': 'Гэрчилгээ', 'certs.title': 'Сертификатууд',
    'blog.tag': 'Нийтлэл', 'blog.title': 'Сүүлийн нийтлэлүүд', 'blog.all': 'Бүх нийтлэл →',
    'reviews.title': 'Үйлчлүүлэгчдийн сэтгэгдэл',
    'contact.tag': 'Холбоо барих', 'contact.title': 'Хамтдаа ажиллая',
    'form.name': 'Нэр', 'form.email': 'И-мэйл', 'form.message': 'Зурвас', 'form.send': 'Илгээх',
    'footer.top': '↑ Дээш буцах',
    'err.name': 'Нэрээ оруулна уу (хамгийн багадаа 2 тэмдэгт).',
    'err.email': 'Зөв и-мэйл хаяг оруулна уу.',
    'err.message': 'Зурвас хамгийн багадаа 10 тэмдэгт байх ёстой.'
  }
};
let currentLang = (function () {
  try { return localStorage.getItem('lang') || 'en'; } catch (e) { return 'en'; }
})();

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en[key] || key);
}

function applyLang(lang) {
  currentLang = (lang === 'mn') ? 'mn' : 'en';
  document.documentElement.setAttribute('lang', currentLang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[currentLang] && I18N[currentLang][key] != null) {
      el.textContent = I18N[currentLang][key];
    }
  });
  const label = document.getElementById('lang-label');
  if (label) label.textContent = currentLang === 'mn' ? 'МН' : 'EN';
  // restart typing with translated roles
  typeCharIdx = 0; typingDeleting = false;
  try { localStorage.setItem('lang', currentLang); } catch (e) {}
}

const langToggle = document.getElementById('lang-toggle');
if (langToggle) {
  langToggle.addEventListener('click', () => {
    applyLang(currentLang === 'en' ? 'mn' : 'en');
  });
}
applyLang(currentLang);

/* ════════════════════════════════════════════
   (1) Theme toggle  (dark / light)
   ════════════════════════════════════════════ */
const themeToggle = document.getElementById('theme-toggle');
function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#f4f5fb');
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0C0F1D');
  }
  try { localStorage.setItem('theme', theme); } catch (e) {}
}
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    applyTheme(isLight ? 'dark' : 'light');
  });
}
