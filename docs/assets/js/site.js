/* =========================================================
   Mantillo del Bosque · comportamiento común a todas las páginas
   ========================================================= */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const F = window.Flora;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ---------- datos del negocio (cambiar acá si cambian) ---------- */
  const SITE = {
    branches: {
      benavidez: { name: 'Casa central · Av. Benavídez', phone: '5491123486539', label: '11 2348-6539', lat: -34.40651, lng: -58.68793, placeId: 'ChIJNePz3HShvJURcOIPlPYsFgc' },
      colectora: { name: 'Sucursal Colectora', phone: '5491128806726', label: '11 2880-6726', lat: -34.41905, lng: -58.72016, placeId: 'ChIJU1WE_euhvJURlAOJcK2ag8c' }
    },
    hours: { days: [1, 2, 3, 4, 5, 6], open: 8, close: 17 } // lunes a sábado de 8 a 17 h
  };
  window.SITE = SITE;
  const waLink = (phone, text) => 'https://wa.me/' + phone + (text ? '?text=' + encodeURIComponent(text) : '');
  window.waLink = waLink;
  /* opiniones reales de cada sucursal en Google */
  window.reviewsLink = (branch) => 'https://search.google.com/local/reviews?placeid=' + SITE.branches[branch].placeId;

  /* ---------- hora de Argentina ---------- */
  function arNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      const get = (t) => (parts.find((p) => p.type === t) || {}).value;
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { day, hour: (parseInt(get('hour'), 10) % 24) + parseInt(get('minute'), 10) / 60 };
    } catch (e) { const d = new Date(); return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 }; }
  }
  window.arNow = arNow;
  function status() {
    const { day, hour } = arNow(), H = SITE.hours;
    const workday = H.days.includes(day);
    if (workday && hour >= H.open && hour < H.close) {
      const left = H.close - hour;
      return { open: true, text: left <= 1 ? 'Abierto ahora · cerramos a las 17 h' : 'Abierto ahora · hasta las 17 h' };
    }
    if (workday && hour < H.open) return { open: false, text: 'Cerrado · abrimos hoy a las 8 h' };
    const tomorrow = (day + 1) % 7;
    if (H.days.includes(tomorrow)) return { open: false, text: 'Cerrado · abrimos mañana a las 8 h' };
    return { open: false, text: 'Cerrado · abrimos el lunes a las 8 h' };
  }
  function paintStatus() {
    const s = status();
    $$('[data-live]').forEach((n) => {
      n.dataset.open = String(s.open);
      const t = $('.live-text', n); if (t) t.textContent = s.text;
    });
  }
  paintStatus(); setInterval(paintStatus, 60000);

  /* ---------- encabezado ---------- */
  const header = $('.site-header');
  const setH = () => header && document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  setH(); window.addEventListener('resize', setH);
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    const dock = $('.dock');
    if (dock) dock.classList.toggle('show', window.scrollY > Math.min(520, window.innerHeight * 0.6));
  };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    const close = () => { document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); };
    menuBtn.addEventListener('click', () => {
      const open = !document.body.classList.contains('menu-open');
      // el menú arranca justo debajo del encabezado, esté donde esté en pantalla
      if (open) document.documentElement.style.setProperty('--header-h', Math.round(header.getBoundingClientRect().bottom) + 'px');
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    $$('.nav a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* sección activa en el menú */
  const navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      const a = map.get(e.target.id); if (!a) return;
      if (e.isIntersecting) { navLinks.forEach((x) => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- títulos que brotan palabra por palabra ---------- */
  $$('[data-sprout]').forEach((h) => {
    h.classList.add('sprout-words');
    let i = 0;
    const nodes = Array.from(h.childNodes);
    h.textContent = '';
    const wrap = (content) => {
      const w = document.createElement('span'); w.className = 'w';
      const inner = document.createElement('span'); inner.style.setProperty('--i', i++);
      if (typeof content === 'string') inner.textContent = content; else inner.appendChild(content);
      w.appendChild(inner); h.appendChild(w);
    };
    nodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) h.appendChild(document.createTextNode(' ')); else wrap(part);
        });
      } else wrap(n);
    });
  });
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  const startReveal = () => $$('.sprout-words, .rise').forEach((n) => { if (reveal) reveal.observe(n); else n.classList.add('in'); });
  /* pantalla de carga con el logo: dura lo que la animación del logo y se muestra una vez por visita */
  const pre = $('#preloader'), root = document.documentElement;
  if (pre && root.classList.contains('preloading')) {
    let finished = false;
    const t0 = performance.now();
    const finish = () => {
      if (finished) return; finished = true;
      pre.classList.add('out'); root.classList.remove('preloading');
      try { sessionStorage.setItem('mb-pre', '1'); } catch (e) {}
      setTimeout(() => pre.remove(), 900);
      startReveal();
    };
    const arm = () => setTimeout(finish, Math.max(0, 3500 - (performance.now() - t0)));
    if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm);
    setTimeout(finish, 7000);
    pre.addEventListener('click', finish);
  } else startReveal();

  /* ---------- hojas que suben desde abajo: WhatsApp y opiniones de Google ---------- */
  let lastFocus = null, openSheetEl = null;
  function openSheet(el) {
    lastFocus = document.activeElement; openSheetEl = el;
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    setTimeout(() => { const f = $('a, button', el); if (f) f.focus(); }, 60);
  }
  function closeSheet() {
    if (!openSheetEl) return;
    openSheetEl.classList.remove('open'); openSheetEl.setAttribute('aria-hidden', 'true'); openSheetEl = null;
    if (lastFocus) lastFocus.focus();
  }
  $$('.sheet').forEach((el) => el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('.sheet-close')) closeSheet();
    else if (e.target.closest('a')) setTimeout(closeSheet, 300);
  }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  const waSheet = $('#wa-sheet'), revSheet = $('#rev-sheet');
  function openWA(text) {
    if (!waSheet) { window.open(waLink(SITE.branches.benavidez.phone, text), '_blank', 'noopener'); return; }
    $$('[data-branch]', waSheet).forEach((a) => { a.href = waLink(SITE.branches[a.dataset.branch].phone, text); });
    openSheet(waSheet);
  }
  window.openWA = openWA;
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-wa]');
    if (t) { e.preventDefault(); openWA(t.dataset.waText || 'Hola, les escribo desde la web.'); return; }
    const r = e.target.closest('[data-reviews]');
    if (r) { e.preventDefault(); if (revSheet) openSheet(revSheet); else window.open(window.reviewsLink('benavidez'), '_blank', 'noopener'); }
  });

  /* ---------- mapas: se cargan al tocar (no pesan al abrir la página) ---------- */
  $$('.map-load').forEach((b) => b.addEventListener('click', () => {
    const br = SITE.branches[b.dataset.map];
    const f = document.createElement('iframe');
    f.src = `https://www.google.com/maps?q=${br.lat},${br.lng}&z=16&output=embed`;
    f.title = 'Mapa de ' + br.name; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    b.replaceWith(f);
  }));

  /* ---------- año del pie ---------- */
  $$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });

  /* ---------- composiciones de plantas que se usan en varias páginas ---------- */
  if (!F) return;
  const R = F.Recipes;
  const Compose = {
    /* pasto que crece sobre el borde de una sección */
    fringe(opts) {
      return (w, h, rand) => {
        const out = [], n = Math.round(w / (opts.density || 7));
        for (let i = 0; i < n; i++) {
          const x = (i / n) * w + (rand() - 0.5) * 8;
          out.push(R.blade(rand, x, h + 3, { min: opts.min || 14, max: opts.max || 60, palette: opts.palette, delay: (x / w) * 0.8, front: rand() > 0.7 }));
        }
        if (opts.flowers) {
          const m = Math.round(w / 180);
          for (let i = 0; i < m; i++) {
            const x = rand() * w;
            out.push(R.flower(rand, x, h + 2, { height: 30 + rand() * 40, size: 5 + rand() * 3, color: rand() > 0.5 ? '#f4f1e8' : '#f2d36b', center: '#e0b23c', delay: 0.6 }));
          }
        }
        return out;
      };
    },
    /* enredaderas que cuelgan desde arriba */
    canopy(opts) {
      return (w, h, rand) => {
        const out = [], mobile = w < 700;
        const xs = mobile ? [0.02, 0.97] : [0.01, 0.035, 0.07, 0.93, 0.965, 0.99];
        xs.forEach((fx) => out.push(R.vine(rand, fx * w, -4, { height: (mobile ? 90 : 140) + rand() * (mobile ? 90 : 220), color: rand() > 0.5 ? '#4f9a62' : '#6aa56f', leafSize: mobile ? 15 : 21, opacity: opts && opts.opacity })));
        return out;
      };
    },
    /* plantita en la esquina de una tarjeta */
    corner(opts) {
      return (w, h, rand) => {
        const o = opts || {}, out = [];
        out.push(R.fern(rand, w * 0.55, h, { height: h * 0.75, dir: -1, color: o.c1 }));
        out.push(R.leafy(rand, w * 0.78, h, { height: h * 0.9, leaves: 6, shape: 'round', leafSize: 20, leafColor: o.c2 }));
        out.push(R.leafy(rand, w * 0.68, h, { height: h * 0.55, leaves: 5, shape: 'lance', leafSize: 16, leafColor: o.c1 }));
        out.push(R.fern(rand, w * 0.9, h, { height: h * 0.6, dir: -1, pinnae: 9, color: o.c1 }));
        for (let i = 0; i < 9; i++) out.push(R.blade(rand, w * (0.4 + i * 0.065), h + 2, { min: 12, max: 38, palette: o.blades, front: true }));
        return out;
      };
    }
  };
  window.Compose = Compose;

  $$('[data-fringe]').forEach((n) => {
    const kind = n.dataset.fringe;
    const conf = kind === 'footer'
      ? { min: 10, max: 46, density: 8, palette: ['#2d7849', '#3f8f5a', '#245f3a', '#4f8a4a'] }
      : { min: 16, max: 74, density: 6 };
    new F.Garden(n, Compose.fringe(conf), { seed: kind.length * 31 });
  });
  $$('[data-canopy]').forEach((n) => new F.Garden(n, Compose.canopy({ opacity: 0.8 }), { seed: 5 }));
  $$('[data-corner]').forEach((n, i) => {
    const dark = n.dataset.corner === 'dark';
    new F.Garden(n, Compose.corner(dark ? { c1: '#5b9e63', c2: '#6aa56f', blades: ['#3f8f5a', '#5b9e63', '#6aa56f'] } : {}), { seed: 40 + i });
  });
  $$('[data-worms]').forEach((n) => new F.Worms(n, { count: parseInt(n.dataset.worms, 10) || 3 }));
})();
