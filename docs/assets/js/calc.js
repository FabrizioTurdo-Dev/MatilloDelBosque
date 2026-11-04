/* =========================================================
   Calculadora "¿Cuánta tierra necesito?" con un cantero que se llena
   ========================================================= */
(function () {
  'use strict';
  const BAG_L = 50; // litros por bolsa (aprox., a confirmar con el vivero)
  const NS = 'http://www.w3.org/2000/svg';
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
  const fmt = (n, d) => n.toLocaleString('es-AR', { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 });
  let uid = 0;

  function init(root) {
    const id = 'c' + (++uid);
    const q = (s) => root.querySelector(s);
    const L = q('[name=l]'), W = q('[name=w]'), H = q('[name=h]'), P = q('[name=p]');
    const outM3 = q('[data-out=m3]'), outBags = q('[data-out=bags]'), note = q('[data-out=note]'), bagsBox = q('.bags');
    const waBtn = q('[data-calc-wa]');
    const svg = q('.cantero');
    if (P && window.TIERRAS) {
      P.innerHTML = window.TIERRAS.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');
      const pre = root.dataset.product; if (pre) P.value = pre;
    }

    /* --- dibujo isométrico --- */
    svg.setAttribute('viewBox', '0 0 300 280');
    svg.innerHTML = `
      <defs>
        <pattern id="${id}-soil" width="10" height="9" patternUnits="userSpaceOnUse">
          <rect width="10" height="9" fill="#3a2416"/>
          <circle cx="2" cy="2" r="1.1" fill="#5b3b26"/><circle cx="7" cy="6" r="1" fill="#1a0f08"/><circle cx="8" cy="1.5" r=".7" fill="#7a5638"/>
        </pattern>
      </defs>
      <ellipse class="shadow" cx="150" cy="250" rx="120" ry="16" fill="rgba(43,29,20,.16)"/>
      <polygon class="bwall1" fill="#c49568"/><polygon class="bwall2" fill="#b5875c"/>
      <polygon class="soil-top" fill="url(#${id}-soil)"/>
      <g class="sprout" opacity="0"><path d="M0 0V-14" stroke="#2d7849" stroke-width="2.4" stroke-linecap="round"/><path d="M0-8C-8-8-11-13-11-17C-4-17 0-14 0-8Z" fill="#3f8f5a"/><path d="M0-11C6-11 10-15 10-20C3-20 0-16 0-11Z" fill="#2d7849"/></g>
      <polygon class="fwall1" fill="#8a5e3b"/><polygon class="fwall2" fill="#6f4a2e"/>
      <g class="planks" stroke="rgba(0,0,0,.18)" stroke-width="1"></g>
      <polygon class="rim" fill="none" stroke="#d9b48f" stroke-width="3" stroke-linejoin="round"/>
      <text class="lbl-l" font-size="13" font-weight="700" fill="#5b4636" text-anchor="middle"></text>
      <text class="lbl-w" font-size="13" font-weight="700" fill="#5b4636" text-anchor="middle"></text>
      <text class="lbl-h" font-size="13" font-weight="700" fill="#5b4636" text-anchor="end"></text>`;
    const $s = (c) => svg.querySelector('.' + c);
    let fill = 0, from = 0, animStart = 0, geom = null, raf = 0;

    function setGeom(l, w, hcm) {
      const Lm = Math.max(0.2, l), Wm = Math.max(0.2, w);
      const s = Math.min(205 / ((Lm + Wm) * 0.866), 130);
      const hv = Math.min(110, Math.max(10, (hcm / 100) * s * 1.8));
      const ox = 150 - ((Lm - Wm) * 0.866 * s) / 2;
      const oy = 150 - ((Lm + Wm) * 0.5 * s - hv) / 2;
      geom = { L: Lm, W: Wm, s, hv, ox, oy };
    }
    const P3 = (x, y, z) => { const g = geom; return [g.ox + (x - y) * 0.866 * g.s, g.oy + (x + y) * 0.5 * g.s - z]; };
    const poly = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    function draw() {
      const { L: l, W: w, hv } = geom, hf = hv * fill;
      $s('bwall1').setAttribute('points', poly([P3(0, 0, 0), P3(l, 0, 0), P3(l, 0, hv), P3(0, 0, hv)]));
      $s('bwall2').setAttribute('points', poly([P3(0, 0, 0), P3(0, w, 0), P3(0, w, hv), P3(0, 0, hv)]));
      $s('soil-top').setAttribute('points', poly([P3(0, 0, hf), P3(l, 0, hf), P3(l, w, hf), P3(0, w, hf)]));
      $s('fwall1').setAttribute('points', poly([P3(l, 0, 0), P3(l, w, 0), P3(l, w, hv), P3(l, 0, hv)]));
      $s('fwall2').setAttribute('points', poly([P3(0, w, 0), P3(l, w, 0), P3(l, w, hv), P3(0, w, hv)]));
      $s('rim').setAttribute('points', poly([P3(0, 0, hv), P3(l, 0, hv), P3(l, w, hv), P3(0, w, hv)]));
      // tablas del cantero
      let pl = '';
      const rows = Math.max(1, Math.round(hv / 16));
      for (let i = 1; i < rows; i++) {
        const z = (hv / rows) * i;
        const a = P3(0, w, z), b = P3(l, w, z), c = P3(l, 0, z);
        pl += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}" fill="none"/>`;
      }
      $s('planks').innerHTML = pl;
      const sh = $s('shadow'), bc = P3(l, w, 0), ct = P3(l / 2, w / 2, 0);
      sh.setAttribute('cx', ct[0]); sh.setAttribute('cy', bc[1] - 6); sh.setAttribute('rx', (l + w) * 0.5 * geom.s);
      // brote
      const sp = $s('sprout'), top = P3(l / 2, w / 2, hf);
      const pop = Math.max(0, (fill - 0.85) / 0.15);
      sp.setAttribute('transform', `translate(${top[0].toFixed(1)} ${top[1].toFixed(1)}) scale(${(pop * 1.2).toFixed(2)})`);
      sp.setAttribute('opacity', pop > 0 ? 1 : 0);
      // medidas
      const ml = P3(l / 2, w, 0), mw = P3(0, w / 2, 0), mh = P3(0, w, hv / 2);
      const tl = $s('lbl-l'), tw = $s('lbl-w'), th = $s('lbl-h');
      tl.setAttribute('x', ml[0] + 14); tl.setAttribute('y', ml[1] + 22); tl.textContent = fmt(num(L.value), 1) + ' m';
      tw.setAttribute('x', mw[0] - 18); tw.setAttribute('y', mw[1] + 22); tw.textContent = fmt(num(W.value), 1) + ' m';
      th.setAttribute('x', mh[0] - 8); th.setAttribute('y', mh[1] - 8); th.textContent = fmt(num(H.value), 0) + ' cm';
    }
    /* --- lombrices que trabajan la tierra del cantero (se ven también en el celular) --- */
    const wormG = document.createElementNS(NS, 'g');
    svg.insertBefore(wormG, $s('sprout'));
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); wormG.appendChild(e); return e; };
    const worms = [0, 1].map((i) => ({
      x: 0, y: 0, a: Math.random() * 6.28, ph: Math.random() * 10, pts: null, on: true,
      hole: mk('ellipse', { rx: 4.5, ry: 2.4, fill: '#120a05', opacity: 0.85 }),
      body: mk('path', { fill: 'none', stroke: '#c98b7a', 'stroke-width': 5.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      shine: mk('path', { fill: 'none', stroke: '#ecbcab', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.8, transform: 'translate(-.6 -1)' }),
      band: mk('circle', { r: 2.7, fill: '#a9675a' })
    }));
    let wormKey = '';
    function placeWorms() {
      const { L: l, W: w, s } = geom;
      const area = l * w * s * s; // superficie visible en px²
      const n = area < 2600 ? 0 : area < 8000 ? 1 : 2;
      worms.forEach((wm, i) => {
        wm.on = i < n;
        wm.x = l * (i ? 0.7 : 0.3); wm.y = w * (i ? 0.35 : 0.65);
        // nace estirada detrás de la cabeza, no hecha un ovillo
        const seg = 5 / s;
        wm.pts = Array.from({ length: 10 }, (_, j) => ({
          x: Math.min(l, Math.max(0, wm.x - Math.cos(wm.a) * seg * j)),
          y: Math.min(w, Math.max(0, wm.y - Math.sin(wm.a) * seg * j + Math.sin(j * 0.9) * seg * 0.4))
        }));
        wm.hx = wm.x; wm.hy = wm.y; // el agujero por donde salió
      });
    }
    function drawWorms(t) {
      if (!geom || fill < 0.97) { wormG.style.display = 'none'; return; }
      wormG.style.display = '';
      const key = [geom.L, geom.W, geom.s].join('|');
      if (key !== wormKey) { wormKey = key; placeWorms(); }
      const { L: l, W: w, s } = geom, hf = geom.hv * fill, m = 9 / s;
      // cursor o dedo en coordenadas del dibujo
      let ptr = null;
      const I = window.Flora && window.Flora.Input;
      if (I && I.active) {
        const r = svg.getBoundingClientRect();
        ptr = { x: (I.x - r.left) * (300 / r.width), y: (I.y - r.top) * (280 / r.height) };
      }
      worms.forEach((wm) => {
        [wm.hole, wm.body, wm.shine, wm.band].forEach((e) => { e.style.display = wm.on ? '' : 'none'; });
        if (!wm.on) return;
        const pulse = REDUCE ? 0 : Math.max(0, Math.sin(t * 3.4 + wm.ph));
        let speed = REDUCE ? 0 : ((0.12 + pulse) * 0.5) / s;
        wm.a += Math.sin(t * 0.6 + wm.ph) * 0.022 + Math.sin(t * 1.9 + wm.ph * 2) * 0.012;
        const turnTo = (ang, k) => { let d = ang - wm.a; d = Math.atan2(Math.sin(d), Math.cos(d)); wm.a += d * k; };
        if (ptr) {
          const hp = P3(wm.x, wm.y, hf), dX = hp[0] - ptr.x, dY = hp[1] - ptr.y;
          if (Math.hypot(dX, dY) < 55) {
            // del plano de la pantalla al plano del cantero
            turnTo(Math.atan2((dY / 0.5 - dX / 0.866) / 2, (dX / 0.866 + dY / 0.5) / 2), 0.2);
            speed *= 3;
          }
        }
        if (wm.x < m || wm.x > l - m || wm.y < m || wm.y > w - m) turnTo(Math.atan2(w / 2 - wm.y, l / 2 - wm.x), 0.12);
        wm.x = Math.min(l - m * 0.5, Math.max(m * 0.5, wm.x + Math.cos(wm.a) * speed));
        wm.y = Math.min(w - m * 0.5, Math.max(m * 0.5, wm.y + Math.sin(wm.a) * speed));
        const seg = (5 / s) * (1 - 0.22 * pulse);
        wm.pts[0].x = wm.x; wm.pts[0].y = wm.y;
        for (let j = 1; j < wm.pts.length; j++) {
          const p = wm.pts[j], q = wm.pts[j - 1], ang = Math.atan2(p.y - q.y, p.x - q.x);
          if (Math.hypot(p.x - q.x, p.y - q.y) > seg) { p.x = q.x + Math.cos(ang) * seg; p.y = q.y + Math.sin(ang) * seg; }
        }
        const P = wm.pts.map((p) => P3(p.x, p.y, hf));
        let d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
        for (let j = 1; j < P.length - 1; j++) d += 'Q' + P[j][0].toFixed(1) + ' ' + P[j][1].toFixed(1) + ' ' + ((P[j][0] + P[j + 1][0]) / 2).toFixed(1) + ' ' + ((P[j][1] + P[j + 1][1]) / 2).toFixed(1);
        wm.body.setAttribute('d', d); wm.shine.setAttribute('d', d);
        wm.band.setAttribute('cx', P[3][0].toFixed(1)); wm.band.setAttribute('cy', P[3][1].toFixed(1));
        const h = P3(wm.hx, wm.hy, hf);
        wm.hole.setAttribute('cx', h[0].toFixed(1)); wm.hole.setAttribute('cy', h[1].toFixed(1));
      });
    }
    let wormRaf = 0, wormVisible = false;
    function wormLoop(now) { drawWorms(now / 1000); if (wormVisible && !REDUCE) wormRaf = requestAnimationFrame(wormLoop); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => {
        wormVisible = es[0].isIntersecting;
        cancelAnimationFrame(wormRaf);
        if (wormVisible) wormRaf = requestAnimationFrame(wormLoop);
      }).observe(svg);
    }

    function animate(now) {
      const d = REDUCE ? 1 : Math.min(1, (now - animStart) / 1100);
      const e = 1 - Math.pow(1 - d, 3);
      fill = from + (1 - from) * e;
      draw();
      if (d < 1) raf = requestAnimationFrame(animate); else drawWorms(now / 1000);
    }

    let lastKey = '';
    function calc(force) {
      const l = Math.min(200, Math.max(0, num(L.value)));
      const w = Math.min(200, Math.max(0, num(W.value)));
      const h = Math.min(200, Math.max(0, num(H.value)));
      const m3 = l * w * (h / 100);
      const bags = Math.ceil((m3 * 1000) / BAG_L);
      const key = [l, w, h].join('|');
      outM3.textContent = 'Necesitás ' + fmt(m3, m3 < 1 ? 2 : 1) + ' m³';
      outBags.textContent = bags === 0 ? '—' : bags === 1 ? '1 bolsa' : 'unas ' + bags + ' bolsas';
      if (note) note.textContent = m3 >= 1.5 ? 'Con más de 1,5 m³ te conviene pedirla a granel, por metro. Te lo cotizamos.' : `Calculamos bolsas de ${BAG_L} litros. Es una cuenta aproximada.`;
      if (bagsBox && (force || key !== lastKey)) {
        const show = Math.min(bags, 24);
        let html = '';
        for (let i = 0; i < show; i++) html += `<i class="bag" style="--i:${i}"></i>`;
        if (bags > show) html += `<i class="bag more">+${bags - show}</i>`;
        bagsBox.innerHTML = html;
      }
      if (force || key !== lastKey) {
        setGeom(l || 0.2, w || 0.2, h || 1);
        from = force ? 0 : Math.min(fill, 0.25); animStart = performance.now();
        cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
      }
      lastKey = key;
      if (waBtn) {
        const prod = P ? P.options[P.selectedIndex].text : 'tierra';
        waBtn.dataset.waText = `Hola, quiero pedir ${prod}. Según la calculadora de la web necesito unos ${fmt(m3, 2)} m³ (${bags} bolsas aprox.) para un espacio de ${fmt(l, 1)} × ${fmt(w, 1)} m y ${fmt(h, 0)} cm de alto. ¿Me pasan precio y disponibilidad?`;
      }
    }
    [L, W, H].forEach((inp) => inp.addEventListener('input', () => calc()));
    if (P) P.addEventListener('change', () => calc());
    root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const [name, d] = b.dataset.step.split(':');
      const inp = q('[name=' + name + ']');
      const v = Math.max(0, num(inp.value) + parseFloat(d));
      inp.value = String(Math.round(v * 100) / 100).replace('.', ',');
      calc();
    }));
    root.__setProduct = (pid) => { if (P) { P.value = pid; calc(); } };

    // primera vez: se llena cuando aparece en pantalla
    calc(true); cancelAnimationFrame(raf); fill = 0; draw();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { calc(true); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(root);
    }
  }
  document.querySelectorAll('[data-calc]').forEach(init);
})();
