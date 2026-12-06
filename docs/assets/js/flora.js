/* =========================================================
   Flora · motor de plantas vivas en SVG
   - Las plantas crecen al aparecer en pantalla.
   - Se mecen con un viento continuo y con ráfagas al hacer scroll.
   - Se apartan del cursor o del dedo y vuelven con efecto resorte.
   ========================================================= */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- utilidades ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const r1 = (n) => Math.round(n * 10) / 10;
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- entrada global (cursor, dedo, scroll) ---------- */
  const Input = { x: -9999, y: -9999, vx: 0, vy: 0, last: 0, gust: 0, gustDir: 1, active: false };
  function track(cx, cy) {
    const now = performance.now();
    if (Input.active && now - Input.last < 200) {
      const dt = Math.max(8, now - Input.last) / 16.7;
      Input.vx = clamp((cx - Input.x) / dt, -60, 60);
      Input.vy = clamp((cy - Input.y) / dt, -60, 60);
    }
    Input.x = cx; Input.y = cy; Input.last = now; Input.active = true;
  }
  window.addEventListener('pointermove', (e) => track(e.clientX, e.clientY), { passive: true });
  window.addEventListener('pointerdown', (e) => track(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) track(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener('touchend', () => { setTimeout(() => { Input.active = false; Input.x = Input.y = -9999; }, 400); }, { passive: true });
  document.addEventListener('mouseleave', () => { Input.active = false; Input.x = Input.y = -9999; });
  let lastScroll = window.scrollY;
  window.addEventListener('scroll', () => {
    const d = window.scrollY - lastScroll; lastScroll = window.scrollY;
    Input.gust = clamp(Input.gust + Math.abs(d) * 0.0035, 0, 1);
    Input.gustDir = d >= 0 ? 1 : -1;
  }, { passive: true });

  /* ---------- reloj único ---------- */
  const scenes = new Set();
  let running = false, t0 = performance.now(), prev = t0;
  function loop(now) {
    const dt = Math.min(50, now - prev); prev = now;
    const t = (now - t0) / 1000;
    Input.vx *= 0.86; Input.vy *= 0.86; Input.gust *= 0.965;
    let any = false;
    scenes.forEach((s) => { if (s.visible) { any = true; s.update(t, dt / 16.7); } });
    if (any) requestAnimationFrame(loop); else running = false;
  }
  function wake() { if (!running) { running = true; prev = performance.now(); requestAnimationFrame(loop); } }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const s = en.target.__scene; if (!s) return;
      s.visible = en.isIntersecting;
      if (s.visible) { if (!s.started) s.start(); wake(); }
    });
  }, { rootMargin: '120px 0px' }) : null;
  function register(scene, node) {
    node.__scene = scene; scenes.add(scene);
    if (io) io.observe(node); else { scene.visible = true; scene.start(); wake(); }
  }
  const clock = () => (performance.now() - t0) / 1000;

  /* ---------- viento ---------- */
  function wind(x, t) {
    const base = Math.sin(t * 0.8 + x * 0.0045) * 0.55 + Math.sin(t * 1.9 + x * 0.013 + 1.3) * 0.22 + Math.sin(t * 0.27 + 2) * 0.35;
    return base * 0.12 + Input.gust * Input.gustDir * (0.32 + 0.12 * Math.sin(t * 5 + x * 0.02));
  }

  /* ---------- formas ---------- */
  const SHAPES = {
    lance: 'M0 0C.3-.22.32-.68 0-1C-.32-.68-.3-.22 0 0Z',
    round: 'M0 0C.62-.06.66-.78 0-1C-.66-.78-.62-.06 0 0Z',
    heart: 'M0 0C.7-.15.75-.75.08-1C0-.92 0-.92-.08-1C-.75-.75-.7-.15 0 0Z',
    leaflet: 'M0 0C.24-.28.2-.76 0-1C-.2-.76-.24-.28 0 0Z',
    tube: 'M0 0C.26-.1.3-.7.12-1C.04-1.08-.04-1.08-.12-1C-.3-.7-.26-.1 0 0Z',
    bud: 'M0 0C.5-.15.5-.85 0-1C-.5-.85-.5-.15 0 0Z',
    petal: 'M0 0C.42-.2.46-.8 0-1C-.46-.8-.42-.2 0 0Z',
    // pinna de helecho como la del logo: larga, fina, en punta y apenas curvada hacia la punta de la fronda
    pinna: 'M0 0C.15-.12.16-.6-.11-1C-.08-.62-.12-.22 0 0Z'
  };

  /* ---------- planta ---------- */
  const DEF = {
    kind: 'stem', segs: 10, height: 120, width: 3, lean: 0, curl: 0, curlPow: 1.6, uncurl: 0,
    color: '#2d7849', flex: 1, stiff: 0.07, damp: 0.86, delay: 0, dur: 1.6, taper: 0.8,
    leaves: null, flower: null, reach: 90
  };

  class Plant {
    constructor(spec, parent) {
      Object.assign(this, DEF, spec);
      this.g = el('g', null, parent);
      this.stemEl = el('path', { fill: this.color }, this.g);
      this.bend = 0; this.vel = 0; this.tipX = this.x; this.tipY = this.y; this.tipA = this.lean;
      this.pts = [];
      for (let i = 0; i <= this.segs; i++) this.pts.push({ x: 0, y: 0, a: 0 });
      this.leafEls = [];
      (this.leaves || []).forEach((lf) => {
        const g = el('g', { opacity: lf.opacity == null ? 1 : lf.opacity }, this.g);
        el('path', { d: SHAPES[lf.shape || 'lance'], fill: lf.color }, g);
        if (lf.vein) el('path', { d: 'M0 -.05L0 -.86', stroke: lf.vein, 'stroke-width': 0.9, 'vector-effect': 'non-scaling-stroke', fill: 'none', 'stroke-linecap': 'round' }, g);
        g.setAttribute('transform', 'scale(0)');
        this.leafEls.push({ g, lf });
      });
      if (this.flower) this.buildFlower();
      this.g.style.display = 'none';
    }
    buildFlower() {
      const f = this.flower;
      this.flowerEl = el('g', null, this.g);
      const n = f.petals || 8;
      for (let i = 0; i < n; i++) {
        el('path', { d: SHAPES.petal, fill: i % 2 && f.color2 ? f.color2 : f.color, transform: `rotate(${(360 / n) * i}) scale(${f.petalScale || 1})` }, this.flowerEl);
      }
      el('circle', { r: f.center || 0.28, fill: f.centerColor || '#e0b23c' }, this.flowerEl);
      this.flowerEl.setAttribute('transform', 'scale(0)');
    }
    update(t, k, px, py) {
      const gt = REDUCE ? 1 : clamp((t - this.delay) / this.dur, 0, 1);
      const g = REDUCE ? 1 : easeOut(gt);
      if (g <= 0.001) { this.g.style.display = 'none'; return; }
      this.g.style.display = '';

      /* fuerza del cursor: empuja la planta hacia el lado contrario */
      let push = 0;
      if (Input.active && !REDUCE) {
        const mx = (this.x + this.tipX) / 2, my = (this.y + this.tipY) / 2;
        const d1 = Math.hypot(this.tipX - px, (this.tipY - py) * 0.8);
        const d2 = Math.hypot(mx - px, (my - py) * 0.8);
        const d = Math.min(d1, d2), R = this.reach;
        if (d < R) {
          const s = 1 - d / R;
          const side = Math.sign(this.tipX - px) || 1;
          const dirMul = Math.cos(this.lean) < 0 ? -1 : 1; // las plantas colgantes se doblan al revés
          push = (side * s * s * 0.95 + Input.vx * 0.014 * s) * this.flex * dirMul;
        }
      }
      const target = (REDUCE ? 0 : wind(this.x, t) * this.flex) + push;
      this.vel += (target - this.bend) * this.stiff * k;
      this.vel *= Math.pow(this.damp, k);
      this.bend += this.vel * k;

      /* esqueleto del tallo */
      const N = this.segs, L = (this.height * g) / N;
      let x = this.x, y = this.y;
      const P = this.pts;
      P[0].x = x; P[0].y = y; P[0].a = this.lean;
      const unc = this.uncurl * Math.pow(1 - g, 1.4);
      for (let i = 1; i <= N; i++) {
        const u = i / N;
        const a = this.lean + this.curl * Math.pow(u, this.curlPow) + unc * Math.pow(u, 3) + this.bend * u * u;
        x += Math.sin(a) * L; y -= Math.cos(a) * L;
        P[i].x = x; P[i].y = y; P[i].a = a;
      }
      this.tipX = x; this.tipY = y; this.tipA = P[N].a;

      /* cinta afinada (tallo u hoja de pasto) */
      const W = this.width, blade = this.kind === 'blade';
      let left = '', right = '';
      const lx = [], ly = [], rx = [], ry = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const w = (blade ? W * Math.pow(1 - u, 0.9) : W * (1 - u * this.taper)) * 0.5 * (0.35 + 0.65 * g);
        const c = Math.cos(P[i].a), s = Math.sin(P[i].a);
        lx.push(P[i].x + c * w); ly.push(P[i].y + s * w);
        rx.push(P[i].x - c * w); ry.push(P[i].y - s * w);
      }
      left = 'M' + r1(lx[0]) + ' ' + r1(ly[0]);
      for (let i = 1; i < N; i++) left += 'Q' + r1(lx[i]) + ' ' + r1(ly[i]) + ' ' + r1((lx[i] + lx[i + 1]) / 2) + ' ' + r1((ly[i] + ly[i + 1]) / 2);
      left += 'L' + r1(lx[N]) + ' ' + r1(ly[N]) + 'L' + r1(rx[N]) + ' ' + r1(ry[N]);
      for (let i = N - 1; i > 0; i--) right += 'Q' + r1(rx[i]) + ' ' + r1(ry[i]) + ' ' + r1((rx[i] + rx[i - 1]) / 2) + ' ' + r1((ry[i] + ry[i - 1]) / 2);
      right += 'L' + r1(rx[0]) + ' ' + r1(ry[0]) + 'Z';
      this.stemEl.setAttribute('d', left + right);

      /* hojas, flores de espiga, brotes */
      const flutter = REDUCE ? 0 : Math.sin(t * 3.1 + this.x * 0.05) * 0.06 + (Input.gust * 0.25);
      for (let j = 0; j < this.leafEls.length; j++) {
        const { g: lg, lf } = this.leafEls[j];
        const s = lf.at; // posición a lo largo del tallo, 0..1
        const fi = s * N, i0 = Math.floor(fi), i1 = Math.min(N, i0 + 1), fr = fi - i0;
        const p0 = P[i0], p1 = P[i1];
        const lx2 = p0.x + (p1.x - p0.x) * fr, ly2 = p0.y + (p1.y - p0.y) * fr;
        const sa = p0.a + (p1.a - p0.a) * fr;
        const pop = REDUCE ? 1 : clamp((g * N - fi) / (lf.popLen || 2.4), 0, 1);
        if (pop <= 0) { lg.setAttribute('transform', 'scale(0)'); continue; }
        const sc = Math.round(lf.size * easeBack(pop) * 100) / 100;
        const ang = sa + lf.side * (lf.spread == null ? 0.95 : lf.spread) + lf.side * flutter * (lf.limp || 1) + (lf.droop || 0) * lf.side * (1 - pop);
        const sx = lf.mirror && lf.side < 0 ? -sc : sc; // las pinnas de un lado se espejan para curvarse hacia la punta
        lg.setAttribute('transform', 'translate(' + r1(lx2) + ' ' + r1(ly2) + ') rotate(' + r1(ang * 57.2958) + ') scale(' + sx + ' ' + sc + ')');
      }
      if (this.flowerEl) {
        const f = this.flower;
        const open = REDUCE ? 1 : clamp((g - 0.78) / 0.22, 0, 1);
        const sc = f.size * (open > 0 ? easeBack(open) : 0);
        const nod = (f.nod || 0) + Math.sin(t * 1.3 + this.x) * 0.05;
        this.flowerEl.setAttribute('transform', 'translate(' + r1(this.tipX) + ' ' + r1(this.tipY) + ') rotate(' + r1((this.tipA + nod) * 57.2958 + (t * (f.spin || 0)) % 360) + ') scale(' + (Math.round(sc * 100) / 100) + ')');
      }
    }
  }

  /* ---------- escena: un SVG con un conjunto de plantas ---------- */
  class Garden {
    constructor(node, compose, opts) {
      this.node = node; this.compose = compose; this.opts = opts || {};
      this.svg = el('svg', { 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' }, node);
      this.started = false; this.visible = false; this.plants = [];
      this.w = 0; this.h = 0;
      this.build();
      let rt;
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const r = this.node.getBoundingClientRect(); if (Math.abs(r.width - this.w) > 40 || Math.abs(r.height - this.h) > 40) this.build(true); }, 180); }).observe(node);
      }
      register(this, node);
    }
    build(rebuilt) {
      const r = this.node.getBoundingClientRect();
      this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
      this.svg.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`);
      this.svg.setAttribute('width', this.w); this.svg.setAttribute('height', this.h);
      while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);
      const back = el('g', null, this.svg), front = el('g', null, this.svg);
      const specs = this.compose(this.w, this.h, rng(this.opts.seed || 7));
      this.plants = specs.map((s) => new Plant(s, s.front ? front : back));
      if (rebuilt) { this.plants.forEach((p) => { p.delay = 0; p.dur = 0.001; }); }
      this.base = this.started ? clock() - (rebuilt ? 5 : 0) : 0;
      if (this.started && this.visible) this.update(clock(), 1);
    }
    start() { this.started = true; this.base = clock() + (this.opts.wait || 0); }
    update(t, k) {
      const r = this.node.getBoundingClientRect();
      const px = Input.x - r.left, py = Input.y - r.top;
      const lt = t - this.base;
      for (let i = 0; i < this.plants.length; i++) this.plants[i].update(lt, k, px, py);
      if (this.onFrame) this.onFrame(t, k);
    }
    /* posiciones (en pantalla) de las puntas de un tipo de planta, para el colibrí */
    tips(tag) {
      const r = this.node.getBoundingClientRect();
      return this.plants.filter((p) => p.tag === tag && p.tipY < p.y - 20).map((p) => ({ x: r.left + p.tipX, y: r.top + p.tipY }));
    }
  }

  /* ---------- recetas de plantas ---------- */
  const GREENS = ['#2d7849', '#3f8f5a', '#1f5a35', '#5b9e63', '#6aa56f', '#245f3a', '#4f8a4a'];
  const FERNS = ['#3c9c48', '#48a854', '#36903f', '#4ea253']; // verdes tomados del logo
  const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];
  const Recipes = {
    blade(rand, x, y, o = {}) {
      return {
        kind: 'blade', x, y, segs: 6, height: (o.min || 26) + rand() * ((o.max || 80) - (o.min || 26)),
        width: 3 + rand() * 3.5, lean: (rand() - 0.5) * 0.5, curl: (rand() - 0.5) * 0.9,
        color: o.color || pick(rand, o.palette || GREENS), flex: 1.3 + rand() * 0.6, stiff: 0.05 + rand() * 0.04,
        delay: (o.delay || 0) + rand() * (o.spread || 0.9), dur: 0.9 + rand() * 0.8, reach: 70, front: o.front
      };
    },
    leafy(rand, x, y, o = {}) {
      const segs = 12, leaves = [];
      const n = o.leaves || 7, col = o.leafColor || pick(rand, GREENS), shape = o.shape || 'lance';
      for (let i = 0; i < n; i++) {
        const at = 0.18 + (i / n) * 0.8;
        leaves.push({ at, side: i % 2 ? 1 : -1, size: (o.leafSize || 22) * (1 - at * 0.45) * (0.8 + rand() * 0.4), shape, color: i % 3 ? col : shade(col, 14), vein: o.vein || 'rgba(255,255,255,.35)', spread: 0.8 + rand() * 0.5 });
      }
      leaves.push({ at: 1, side: 0, spread: 0, size: (o.leafSize || 22) * 0.55, shape, color: col });
      return {
        kind: 'stem', x, y, segs, height: o.height || 110 + rand() * 90, width: o.width || 3.2, lean: o.lean == null ? (rand() - 0.5) * 0.4 : o.lean,
        curl: o.curl == null ? (rand() - 0.5) * 0.7 : o.curl, color: o.stemColor || '#3d6b3f', flex: o.flex || 0.85, stiff: 0.06, delay: (o.delay || 0) + rand() * 0.6,
        dur: 1.8 + rand() * 0.8, leaves, reach: 100, front: o.front
      };
    },
    /* fronda de helecho al estilo del logo: raquis fino y pinnas largas, finas y en punta,
       más largas en el primer tercio y achicándose hacia la punta. Nace enrollada (báculo) y se despliega. */
    fern(rand, x, y, o = {}) {
      const segs = 16, leaves = [], col = o.color || pick(rand, FERNS);
      const h = o.height || 120 + rand() * 80;
      const n = o.pinnae || Math.round(clamp(h / 9, 9, 20)), step = 0.86 / n;
      const len = h * (o.pinnaLen || 0.22), light = shade(col, o.light == null ? 12 : o.light);
      for (let i = 0; i < n; i++) {
        for (let sd = -1; sd <= 1; sd += 2) {
          const at = 0.1 + i * step + (sd > 0 ? step * 0.45 : 0); // alternadas, como en el logo
          const prof = Math.pow(Math.sin(Math.PI * (0.14 + at * 0.86)), 0.85) * (1 - at * 0.42);
          leaves.push({
            at, side: sd, size: len * prof * (0.92 + rand() * 0.16) + 2.5, shape: 'pinna', mirror: true,
            color: sd > 0 ? light : col, spread: 1.32 - at * 0.5, popLen: 2.6, limp: 0.7
          });
        }
      }
      leaves.push({ at: 1, side: 0, spread: 0, size: len * 0.22 + 2, shape: 'pinna', color: col });
      const dir = o.dir || (rand() > 0.5 ? 1 : -1);
      return {
        kind: 'stem', x, y, segs, height: h, width: o.width || clamp(h / 70, 1.4, 3), taper: 0.85,
        lean: (o.lean == null ? 0.35 : o.lean) * dir, curl: (o.curl == null ? 0.9 : o.curl) * dir, curlPow: 2,
        uncurl: 7 * dir, color: shade(col, -16), flex: o.flex || 0.95, stiff: 0.055, delay: (o.delay || 0) + rand() * 0.5, dur: 2.6 + rand() * 0.8,
        leaves, reach: 110, front: o.front
      };
    },
    /* mata de helecho: varias frondas que salen de un mismo pie y se abren en abanico, como el logo.
       Las de afuera se arquean hacia abajo; las del centro van más altas y derechas. */
    fernClump(rand, x, y, o = {}) {
      const n = o.fronds || 7, H = o.height || 180, fan = o.fan || 1.15, tilt = o.tilt || 0;
      const base = o.color || pick(rand, FERNS), out = [];
      // de afuera hacia adentro: las exteriores quedan detrás
      const order = [];
      for (let i = 0; i < n; i++) order.push(i);
      order.sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
      order.forEach((i, k) => {
        const u = n === 1 ? 0.5 : i / (n - 1), off = (u - 0.5) * 2; // -1 … 1
        const ang = off * fan + tilt + (rand() - 0.5) * 0.14;
        const dir = Math.abs(ang) < 0.08 ? (rand() > 0.5 ? 1 : -1) : Math.sign(ang);
        const outer = Math.abs(off);
        const fh = H * (1 - outer * outer * 0.38) * (0.9 + rand() * 0.18);
        out.push(Recipes.fern(rand, x + off * (o.foot || 6), y, {
          height: fh, dir, lean: Math.abs(ang), curl: 0.25 + outer * 0.55 + rand() * 0.1,
          color: shade(base, Math.round((k / Math.max(1, n - 1)) * 22 - 14)), // atrás más oscuras, adelante más claras
          pinnaLen: (o.pinnaLen || 0.24) * (1 - outer * 0.12), delay: (o.delay || 0) + outer * 0.35,
          front: o.front, flex: 0.85 + outer * 0.2
        }));
      });
      return out;
    },
    flower(rand, x, y, o = {}) {
      const h = o.height || 90 + rand() * 90;
      const leaves = [
        { at: 0.28, side: -1, size: 18, shape: 'lance', color: '#3f8f5a', vein: 'rgba(255,255,255,.3)' },
        { at: 0.5, side: 1, size: 15, shape: 'lance', color: '#2d7849', vein: 'rgba(255,255,255,.3)' }
      ];
      return {
        kind: 'stem', x, y, segs: 9, height: h, width: 2.2, lean: (rand() - 0.5) * 0.35, curl: (rand() - 0.5) * 0.5,
        color: '#4b7a43', flex: 1.15, stiff: 0.07, delay: (o.delay || 0) + 0.4 + rand() * 0.8, dur: 1.8 + rand() * 0.6, leaves,
        flower: { size: o.size || 9 + rand() * 6, petals: o.petals || 8, color: o.color || '#f2efe6', color2: o.color2, centerColor: o.center || '#e0b23c', nod: (rand() - 0.5) * 0.4, petalScale: 1 },
        reach: 90, front: o.front, tag: o.tag
      };
    },
    salvia(rand, x, y, o = {}) {
      const h = o.height || 110 + rand() * 70, leaves = [], red = o.color || '#c8463b';
      leaves.push({ at: 0.15, side: -1, size: 16, shape: 'round', color: '#3f7a4a', vein: 'rgba(255,255,255,.3)' });
      leaves.push({ at: 0.28, side: 1, size: 14, shape: 'round', color: '#2d6b41', vein: 'rgba(255,255,255,.3)' });
      for (let i = 0; i < 9; i++) {
        const at = 0.5 + i * 0.058;
        leaves.push({ at, side: i % 2 ? 1 : -1, size: 11 - i * 0.6, shape: 'tube', color: i % 3 ? red : shade(red, -14), spread: 1.05, limp: 2 });
      }
      return {
        kind: 'stem', x, y, segs: 12, height: h, width: 2.4, lean: (rand() - 0.5) * 0.3, curl: (rand() - 0.5) * 0.4,
        color: '#4b6e3c', flex: 1.05, stiff: 0.065, delay: (o.delay || 0) + 0.3 + rand() * 0.6, dur: 2 + rand() * 0.6, leaves, reach: 90,
        tag: 'salvia', front: o.front
      };
    },
    lavender(rand, x, y, o = {}) {
      const h = o.height || 70 + rand() * 60, leaves = [];
      for (let i = 0; i < 10; i++) {
        const at = 0.62 + i * 0.04;
        leaves.push({ at, side: i % 2 ? 1 : -1, size: 6 - i * 0.25, shape: 'bud', color: i % 2 ? '#8a6cc2' : '#7457ad', spread: 0.5 });
      }
      leaves.push({ at: 1, side: 0, spread: 0, size: 5, shape: 'bud', color: '#9b80d1' });
      return {
        kind: 'stem', x, y, segs: 8, height: h, width: 1.5, lean: (rand() - 0.5) * 0.7, curl: (rand() - 0.5) * 0.3,
        color: '#7d9a73', flex: 1.3, stiff: 0.07, delay: (o.delay || 0) + 0.4 + rand() * 0.7, dur: 1.5 + rand() * 0.5, leaves, reach: 80, front: o.front
      };
    },
    vine(rand, x, y, o = {}) {
      const h = o.height || 160 + rand() * 140, leaves = [], col = o.color || pick(rand, ['#2d7849', '#3f8f5a', '#5b9e63']);
      const n = Math.round(h / 22);
      for (let i = 0; i < n; i++) {
        const at = 0.08 + (i / n) * 0.9;
        leaves.push({ at, side: i % 2 ? 1 : -1, size: (o.leafSize || 20) * (0.8 + rand() * 0.35) * (1 - at * 0.3), shape: 'heart', color: i % 3 ? col : shade(col, 16), vein: 'rgba(255,255,255,.28)', spread: 1.2 + rand() * 0.4, opacity: o.opacity });
      }
      return {
        kind: 'stem', x, y, segs: 14, height: h, width: 2.2, lean: o.lean == null ? Math.PI : o.lean, curl: (rand() - 0.5) * 0.6,
        color: shade(col, -18), flex: 0.9, stiff: 0.045, damp: 0.9, delay: (o.delay || 0) + rand() * 0.8, dur: 2.6 + rand(), leaves, reach: 120, front: o.front
      };
    }
  };
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- lombrices en la tierra ---------- */
  class Worms {
    constructor(node, opts) {
      this.node = node; this.opts = opts || {};
      this.svg = el('svg', { 'aria-hidden': 'true', focusable: 'false' }, node);
      this.trailG = el('g', null, this.svg);
      this.bodyG = el('g', null, this.svg);
      this.visible = false; this.started = false;
      this.resize();
      window.addEventListener('resize', () => this.resize());
      const rand = rng(this.opts.seed || 3);
      const count = this.opts.count || 3;
      this.worms = [];
      for (let i = 0; i < count; i++) {
        const w = {
          x: this.w * (0.1 + 0.8 * rand()), y: this.h * (0.25 + 0.65 * rand()), a: rand() * Math.PI * 2,
          seg: 15, len: 5.2 + rand() * 1.5, pts: [], ph: rand() * 10, speed: 0.45 + rand() * 0.25, trail: []
        };
        for (let j = 0; j < w.seg; j++) w.pts.push({ x: w.x - j * w.len, y: w.y });
        w.trailEl = el('path', { fill: 'none', stroke: 'rgba(12,7,3,.28)', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, this.trailG);
        w.bodyEl = el('path', { fill: 'none', stroke: '#b07462', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.75 }, this.bodyG);
        w.shineEl = el('path', { fill: 'none', stroke: '#d9a090', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.6 }, this.bodyG);
        w.bandEl = el('circle', { r: 4.2, fill: '#c98b7a', opacity: 0.85 }, this.bodyG);
        this.worms.push(w);
      }
      register(this, node);
    }
    resize() { const r = this.node.getBoundingClientRect(); this.w = r.width; this.h = r.height; this.svg.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`); }
    start() { this.started = true; }
    update(t, k) {
      const r = this.node.getBoundingClientRect();
      const px = Input.x - r.left, py = Input.y - r.top;
      this.worms.forEach((w) => {
        // avance peristáltico: se estira y se contrae
        const pulse = REDUCE ? 0 : Math.max(0, Math.sin(t * 3.2 + w.ph));
        let speed = w.speed * (0.25 + pulse) * k;
        w.a += Math.sin(t * 0.45 + w.ph) * 0.012 * k + Math.sin(t * 1.7 + w.ph * 2) * 0.008 * k;
        // huye del cursor
        const dx = w.x - px, dy = w.y - py, d = Math.hypot(dx, dy);
        if (Input.active && d < 140) {
          const away = Math.atan2(dy, dx);
          let diff = away - w.a; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          w.a += diff * 0.08 * k; speed *= 2.6;
        }
        // se mantiene dentro de la tierra
        const m = 30;
        if (w.x < m || w.x > this.w - m || w.y < this.h * 0.12 || w.y > this.h - m) {
          const to = Math.atan2(this.h * 0.6 - w.y, this.w / 2 - w.x);
          let diff = to - w.a; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          w.a += diff * 0.05 * k;
        }
        w.x += Math.cos(w.a) * speed; w.y += Math.sin(w.a) * speed;
        // cuerpo que sigue a la cabeza
        w.pts[0].x = w.x; w.pts[0].y = w.y;
        for (let j = 1; j < w.seg; j++) {
          const p = w.pts[j], q = w.pts[j - 1];
          const ang = Math.atan2(p.y - q.y, p.x - q.x);
          const ln = w.len * (1 - 0.18 * pulse * (j < 6 ? 1 : 0.4));
          p.x = q.x + Math.cos(ang) * ln; p.y = q.y + Math.sin(ang) * ln;
        }
        // túnel que va dejando
        const last = w.trail[w.trail.length - 1];
        if (!last || Math.hypot(last.x - w.x, last.y - w.y) > 8) { w.trail.push({ x: w.x, y: w.y }); if (w.trail.length > 140) w.trail.shift(); }
        let d1 = '';
        for (let j = 0; j < w.trail.length; j++) d1 += (j ? 'L' : 'M') + r1(w.trail[j].x) + ' ' + r1(w.trail[j].y);
        w.trailEl.setAttribute('d', d1);
        let d2 = 'M' + r1(w.pts[0].x) + ' ' + r1(w.pts[0].y);
        for (let j = 1; j < w.seg - 1; j++) d2 += 'Q' + r1(w.pts[j].x) + ' ' + r1(w.pts[j].y) + ' ' + r1((w.pts[j].x + w.pts[j + 1].x) / 2) + ' ' + r1((w.pts[j].y + w.pts[j + 1].y) / 2);
        w.bodyEl.setAttribute('d', d2);
        w.shineEl.setAttribute('d', d2);
        w.shineEl.setAttribute('transform', 'translate(-1 -1.5)');
        w.bandEl.setAttribute('cx', r1(w.pts[4].x)); w.bandEl.setAttribute('cy', r1(w.pts[4].y));
      });
    }
  }

  /* ---------- partículas: semillas de diente de león de día, luciérnagas de noche ---------- */
  class Motes {
    constructor(canvas, mode) {
      this.c = canvas; this.ctx = canvas.getContext('2d'); this.mode = mode;
      this.visible = false; this.started = false;
      this.resize(); window.addEventListener('resize', () => this.resize());
      const rand = rng(11), n = mode === 'night' ? 22 : 8;
      this.ps = [];
      for (let i = 0; i < n; i++) this.ps.push({ x: rand() * this.w, y: rand() * this.h, vx: 0, vy: 0, s: 0.6 + rand() * 0.8, ph: rand() * 10, rot: rand() * 6 });
      register(this, canvas);
    }
    resize() {
      const r = this.c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = r.width; this.h = r.height; this.c.width = this.w * dpr; this.c.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    start() { this.started = true; }
    update(t, k) {
      const ctx = this.ctx, r = this.c.getBoundingClientRect();
      const px = Input.x - r.left, py = Input.y - r.top;
      ctx.clearRect(0, 0, this.w, this.h);
      const night = this.mode === 'night';
      this.ps.forEach((p) => {
        const wx = night ? Math.sin(t * 0.6 + p.ph) * 0.35 : 0.35 + Math.sin(t * 0.5 + p.ph) * 0.25 + Input.gust * 2;
        const wy = night ? Math.cos(t * 0.8 + p.ph * 1.3) * 0.3 : -0.12 + Math.sin(t * 0.9 + p.ph) * 0.18;
        const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy);
        if (Input.active && d < 120) { const f = (1 - d / 120) * 1.4; p.vx += (dx / (d || 1)) * f; p.vy += (dy / (d || 1)) * f; }
        p.vx = (p.vx + (wx - p.vx) * 0.03) * 0.97; p.vy = (p.vy + (wy - p.vy) * 0.03) * 0.97;
        p.x += p.vx * k; p.y += p.vy * k; p.rot += 0.004 * k;
        if (p.x > this.w + 30) p.x = -30; if (p.x < -30) p.x = this.w + 30;
        if (p.y < -30) p.y = this.h + 20; if (p.y > this.h + 30) p.y = -20;
        if (night) {
          const blink = Math.max(0, Math.sin(t * (1.2 + p.s) + p.ph));
          const a = 0.15 + blink * 0.85;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 14 * p.s);
          g.addColorStop(0, `rgba(214,236,90,${a})`); g.addColorStop(0.25, `rgba(170,210,60,${a * 0.45})`); g.addColorStop(1, 'rgba(170,210,60,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 14 * p.s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(250,255,200,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * p.s, 0, Math.PI * 2); ctx.fill();
        } else {
          // semilla de diente de león
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.rot) * 0.5); ctx.scale(p.s, p.s);
          ctx.globalAlpha = 0.7; ctx.strokeStyle = 'rgba(86,100,91,.5)'; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 13); ctx.stroke();
          ctx.fillStyle = 'rgba(106,73,49,.7)'; ctx.beginPath(); ctx.ellipse(0, 15, 1.3, 2.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(120,130,120,.45)'; ctx.lineWidth = 0.6;
          for (let i = 0; i < 11; i++) {
            const a = -Math.PI / 2 + (i - 5) * 0.27;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9 + 2); ctx.stroke();
          }
          ctx.globalAlpha = 1; ctx.restore();
        }
      });
    }
  }

  /* ---------- escena genérica por cuadro (para el colibrí, las etiquetas, etc.) ---------- */
  class Ticker {
    constructor(node, fn) { this.fn = fn; this.visible = false; this.started = false; register(this, node); }
    start() { this.started = true; }
    update(t, k) { this.fn(t, k); }
  }

  window.Flora = { Garden, Worms, Motes, Ticker, Recipes, Input, rng, clamp, easeOut, REDUCE, shade };
})();
