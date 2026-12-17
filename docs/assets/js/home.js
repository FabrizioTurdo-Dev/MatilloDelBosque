/* =========================================================
   Página de inicio
   ========================================================= */
(function () {
  'use strict';
  const F = window.Flora, R = F.Recipes, REDUCE = F.REDUCE;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ---------- portada: el jardín que crece ---------- */
  const hero = $('[data-hero]');
  const heroGarden = $('[data-garden="hero"]');
  if (heroGarden) {
    new F.Garden(heroGarden, (w, h, rand) => {
      const out = [], mobile = w < 700, ground = h - 12;
      const at = (fx) => fx * w + (rand() - 0.5) * 14;
      const clump = (fx, o) => out.push(...R.fernClump(rand, at(fx), ground + 4, o));
      // sotobosque: frondas bajas sueltas que tapan el borde de la tierra, como el pasto de antes
      const n = Math.round(w / (mobile ? 46 : 40));
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n) * w + (rand() - 0.5) * 18;
        out.push(R.fern(rand, x, ground + 8, {
          height: (mobile ? 34 : 40) + rand() * (mobile ? 30 : 42), lean: 0.25 + rand() * 0.6, curl: 0.5,
          pinnae: 8, delay: 0.1 + (x / w) * 0.7, front: rand() > 0.55
        }));
      }
      if (mobile) {
        clump(0.05, { height: 160, fronds: 6, tilt: 0.25 });
        clump(0.3, { height: 80, fronds: 5, fan: 1.25 });
        clump(0.56, { height: 105, fronds: 5 });
        clump(0.9, { height: 185, fronds: 7, tilt: -0.2 });
        clump(0.74, { height: 70, fronds: 4, front: true, delay: 0.4 });
        return out;
      }
      // izquierda: borde del texto, matas bajas para no tapar los botones
      clump(0.015, { height: 210, fronds: 7, tilt: 0.3 });
      clump(0.13, { height: 110, fronds: 5, fan: 1.25 });
      clump(0.27, { height: 78, fronds: 5, fan: 1.3 });
      clump(0.41, { height: 95, fronds: 5 });
      // derecha: bajo la foto, el helechal más alto
      clump(0.56, { height: 200, fronds: 7 });
      clump(0.71, { height: 260, fronds: 9, fan: 1.2 });
      clump(0.86, { height: 215, fronds: 7 });
      clump(0.985, { height: 190, fronds: 6, tilt: -0.35 });
      clump(0.63, { height: 95, fronds: 5, front: true, delay: 0.5 });
      clump(0.79, { height: 85, fronds: 5, front: true, delay: 0.6 });
      clump(0.93, { height: 90, fronds: 5, front: true, delay: 0.7 });
      return out;
    }, { seed: 2001, wait: 0.25 });
  }

  /* hora del día: semillas de diente de león de día, luciérnagas de noche */
  if (hero) {
    const h = window.arNow ? window.arNow().hour : new Date().getHours();
    const time = h >= 20 || h < 6 ? 'night' : (h >= 18 || h < 7.5) ? 'dusk' : 'day';
    hero.dataset.time = time;
    const cv = $('canvas.particles', hero);
    if (cv && !REDUCE) new F.Motes(cv, time === 'night' ? 'night' : 'day');
    // parallax suave de la foto
    const photo = $('.hero-photo', hero);
    if (photo && !REDUCE) {
      let tick = false;
      window.addEventListener('scroll', () => {
        if (tick) return; tick = true;
        requestAnimationFrame(() => { tick = false; const y = Math.min(window.scrollY, 900); photo.style.setProperty('--py', (y * 0.08).toFixed(1) + 'px'); });
      }, { passive: true });
    }
  }

  /* ---------- tierras destacadas ---------- */
  const feat = $('[data-featured]');
  if (feat && window.TIERRAS) {
    const ids = ['humus', 'compost', 'abonada', 'interiores'];
    feat.innerHTML = ids.map((id, i) => {
      const t = window.TIERRAS.find((x) => x.id === id);
      return `<a class="mix rise${t.star ? ' star' : ''}" style="--d:${i * 0.08}s" href="tierras.html#${t.id}">
        <span class="grain photo" style="--g1:${t.g[0]};--g2:${t.g[1]};--g3:${t.g[2]};--g4:${t.g[3] || 'transparent'}">${window.tierraFoto(t, '(max-width: 520px) 92vw, (max-width: 1000px) 46vw, 300px')}</span>
        ${t.star ? '<span class="pill">El más pedido</span>' : ''}
        <b>${t.name}</b><span>${t.use}</span></a>`;
    }).join('');
    $$('.rise', feat).forEach((n) => {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { n.classList.add('in'); io.disconnect(); } }); io.observe(n);
    });
  }

  /* ---------- temporada (hemisferio sur) ---------- */
  const season = $('[data-season]');
  if (season) {
    const m = new Date().getMonth();
    const S = [
      { from: [2, 3, 4], t: 'Otoño en el vivero', s: 'Marzo a mayo', l: ['Es la mejor época para plantar árboles y arbustos.', 'Huerta de hojas: lechuga, acelga y espinaca.', 'Momento de plantar los bulbos que florecen en primavera.'] },
      { from: [5, 6, 7], t: 'Invierno en el vivero', s: 'Junio a agosto', l: ['Podas de formación en árboles que pierden la hoja.', 'Buen momento para planear el jardín de primavera.', 'Plantas de interior: regá menos y alejalas de la estufa.'] },
      { from: [8, 9, 10], t: 'Primavera en el vivero', s: 'Septiembre a noviembre', l: ['Armá la huerta de verano: tomate, albahaca y pimiento.', 'Buena época para colocar césped en panes.', 'Llegan los florales de estación y las aromáticas.'] },
      { from: [11, 0, 1], t: 'Verano en el vivero', s: 'Diciembre a febrero', l: ['Regá temprano o al atardecer, nunca a pleno sol.', 'Cubresuelo en los canteros para guardar la humedad.', 'Aromáticas en plena producción: cosechá seguido.'] }
    ].find((x) => x.from.includes(m));
    $('[data-season-title]', season).textContent = S.t;
    $('[data-season-sub]', season).textContent = S.s + ' · consejos del equipo';
    $('[data-season-list]', season).innerHTML = S.l.map((x) => `<li>${x}</li>`).join('');
  }

  /* ---------- reels: se cargan recién al tocar play ---------- */
  $$('[data-video]').forEach((b) => b.addEventListener('click', () => {
    const base = b.dataset.video;
    const v = document.createElement('video');
    v.controls = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
    v.poster = base + '-poster.webp';
    v.innerHTML = `<source src="${base}.webm" type='video/webm; codecs="av01.0.05M.08"'><source src="${base}.mp4" type="video/mp4">`;
    const reel = b.closest('.reel'); const len = $('.len', reel); if (len) len.remove();
    b.replaceWith(v);
    v.play && v.play().catch(() => {});
  }));

  /* ---------- cantero de salvias bajo los reels + colibrí ---------- */
  const bed = $('[data-garden="flowerbed"]');
  let bedGarden = null;
  if (bed) {
    bedGarden = new F.Garden(bed, (w, h, rand) => {
      const out = [], g = h - 4;
      const n = Math.round(w / 8);
      for (let i = 0; i < n; i++) out.push(R.blade(rand, (i / n) * w + (rand() - 0.5) * 6, g + 4, { min: 14, max: 46, delay: (i / n) * 0.6, front: rand() > 0.6 }));
      const xs = [0.06, 0.18, 0.3, 0.46, 0.6, 0.74, 0.88, 0.96];
      xs.forEach((fx, i) => {
        const x = fx * w + (rand() - 0.5) * 10;
        if (i % 2 === 0) out.push(R.salvia(rand, x, g, { height: 100 + rand() * 50 }));
        else out.push(R.fern(rand, x, g + 4, { height: 60 + rand() * 30, pinnae: 9, curl: 0.5 }));
      });
      out.push(R.salvia(rand, 0.4 * w, g, { height: 130, color: '#a33b8f' }));
      return out;
    }, { seed: 77 });
  }
  const bird = $('[data-bird]'), reels = $('[data-reels]');
  if (bird && reels && bedGarden && !REDUCE) {
    const B = { x: -80, y: 40, vx: 0, vy: 0, face: 1, state: 'fly', until: 0, target: null, idx: -1 };
    const BEAK = { x: 63, y: 26 };
    function pickTarget() {
      const tips = bedGarden.tips('salvia');
      if (!tips.length) return null;
      let i = Math.floor(Math.random() * tips.length);
      if (i === B.idx) i = (i + 1) % tips.length;
      B.idx = i; return tips[i];
    }
    new F.Ticker(reels, (t, k) => {
      const rr = reels.getBoundingClientRect();
      const I = F.Input;
      const cx = rr.left + B.x + 32, cy = rr.top + B.y + 30;
      // huye si el cursor se acerca demasiado
      if (I.active && Math.hypot(I.x - cx, I.y - cy) < 95 && B.state !== 'flee') {
        const a = Math.atan2(cy - I.y, cx - I.x);
        B.vx += Math.cos(a) * 9; B.vy += Math.sin(a) * 9 - 2;
        B.state = 'flee'; B.until = t + 0.9;
      }
      if (B.state === 'flee') {
        B.vx *= 0.93; B.vy *= 0.93;
        if (t > B.until) { B.state = 'fly'; B.target = null; }
      } else {
        if (!B.target || (B.state === 'feed' && t > B.until)) {
          B.target = pickTarget(); B.state = 'fly';
          if (B.target) B.face = (rr.left + B.x + 32) < B.target.x ? 1 : -1;
        }
        if (B.target) {
          // vuelve a leer la posición de la flor (se mueve con el viento)
          const tips = bedGarden.tips('salvia'); const live = tips[B.idx] || B.target;
          const tx = live.x - rr.left - (B.face > 0 ? BEAK.x : 64 - BEAK.x) - 2 * B.face;
          const ty = live.y - rr.top - BEAK.y - 6;
          const dx = tx - B.x, dy = ty - B.y, d = Math.hypot(dx, dy);
          if (B.state === 'fly') {
            const sp = Math.min(7, d * 0.07 + 0.4);
            B.vx += ((dx / (d || 1)) * sp - B.vx) * 0.12 * k;
            B.vy += ((dy / (d || 1)) * sp - B.vy) * 0.12 * k;
            if (Math.abs(B.vx) > 1.2) B.face = B.vx > 0 ? 1 : -1;
            if (d < 4) { B.state = 'feed'; B.until = t + 2 + Math.random() * 2.5; }
          } else {
            B.vx = dx * 0.25; B.vy = dy * 0.25;
          }
        } else {
          B.vx *= 0.9; B.vy = Math.sin(t * 2) * 0.3;
        }
      }
      B.x += B.vx * k; B.y += B.vy * k;
      const bob = Math.sin(t * 6.5) * 1.6;
      const tilt = Math.max(-18, Math.min(18, B.vy * 2.4)) * B.face;
      bird.style.transform = `translate(${B.x.toFixed(1)}px, ${(B.y + bob).toFixed(1)}px) scaleX(${B.face}) rotate(${tilt.toFixed(1)}deg)`;
    });
  }

  /* ---------- opiniones: etiquetas de vivero colgadas de un hilo ---------- */
  const REVIEWS = [
    { a: 'Beatriz Z.', f: 'Benavídez', s: 5, q: 'A lo largo de los 20 años que les compro como paisajista, jamás me fallaron. Son un equipo súper profesional.' },
    { a: 'Ale G.', f: 'Colectora', s: 5, q: 'Me dedicó un montón de tiempo respondiendo todas mis consultas. Me llevé dos árboles de buen tamaño a precio súper razonable. Vale la pena ir.' },
    { a: 'Alejandro R.', f: 'Benavídez', s: 5, q: 'Te asesoran en lo que querés plantar o en la variedad que puedas comprar en base a planta, lugar a colocarla y precio. Los sigo eligiendo.' },
    { a: 'Marta L.', f: 'Benavídez', s: 5, q: 'Adoro esa gente. Lo que compro crece y crece y crece. Muy buena calidad y son ellos muy profesionales.' },
    { a: 'Matías F.', f: 'Benavídez', s: 4, q: 'Es uno de los mejores viveros de la zona. Excelente asesoramiento. Muchos plantines de hierbas también, que suelen ser difíciles de encontrar.' },
    { a: 'Silvia P.', f: 'Colectora', s: 5, q: 'Excelente vivero, tiene toda variedad de plantas y árboles y te asesoran muy bien, también hermosas macetas.' },
    { a: 'Gastón S.', f: 'Colectora', s: 5, q: 'Lo que busques lo encontrás y al mejor precio. Compramos varios árboles grandes y siempre la mejor atención y respeto.' },
    { a: 'Alejandra S.', f: 'Benavídez', s: 5, q: 'Compro hace años acá: plantas, arbustos, plantines para la huerta, tierra, grama, artículos para jardín. Siempre te aconsejan bien.' },
    { a: 'Marcos P.', f: 'Colectora', s: 4, q: 'Amplia variedad de plantas. Venta de tierra. Macetas de fibrocemento naturales o pintadas a precios súper competitivos.' }
  ];
  const tagsBox = $('[data-tags]'), tagsWrap = $('[data-tags-wrap]');
  if (tagsBox) {
    tagsBox.innerHTML = REVIEWS.map((r) => `<figure class="tag"><span class="who">${r.a}</span>
      <span class="stars" aria-label="${r.s} estrellas">${'★'.repeat(r.s)}${'<span style="opacity:.25">★</span>'.repeat(5 - r.s)}</span>
      <blockquote>“${r.q}”</blockquote><figcaption><span>Google · ${r.f}</span>
      <a class="tag-link" href="${window.reviewsLink(r.f === 'Colectora' ? 'colectora' : 'benavidez')}" target="_blank" rel="noopener" aria-label="Ver la opinión de ${r.a} y todas las de ${r.f} en Google">Ver en Google
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a></figcaption></figure>`).join('');
    const tags = $$('.tag', tagsBox).map((el, i) => ({ el, a: 0, v: 0, ph: i * 1.3 }));
    // hilo
    const twine = $('[data-twine]');
    const drawTwine = () => {
      const w = tagsWrap.clientWidth, svg = twine.ownerSVGElement;
      svg.setAttribute('viewBox', `0 0 ${w} 60`);
      twine.setAttribute('d', `M-40 4 Q ${w / 2} 22 ${w + 40} 4`);
    };
    drawTwine(); window.addEventListener('resize', drawTwine);
    // arrastrar con el mouse
    let drag = null, lastSL = tagsBox.scrollLeft;
    tagsBox.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, sl: tagsBox.scrollLeft, moved: false }; });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return; const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) { drag.moved = true; tagsBox.classList.add('dragging'); }
      tagsBox.scrollLeft = drag.sl - dx;
    });
    let justDragged = false;
    window.addEventListener('pointerup', () => {
      if (!drag) return;
      justDragged = drag.moved; setTimeout(() => { justDragged = false; }, 0);
      tagsBox.classList.remove('dragging'); drag = null;
    });
    // si se soltó después de arrastrar, no abrir Google
    tagsBox.addEventListener('click', (e) => { if (justDragged && e.target.closest('a')) e.preventDefault(); }, true);
    tagsBox.addEventListener('scroll', () => {
      const d = tagsBox.scrollLeft - lastSL; lastSL = tagsBox.scrollLeft;
      tags.forEach((tg) => { tg.v -= Math.max(-40, Math.min(40, d)) * 0.035; });
    }, { passive: true });
    if (!REDUCE) {
      new F.Ticker(tagsWrap, (t, k) => {
        const I = F.Input;
        tags.forEach((tg) => {
          if (I.active && Math.abs(I.vx) > 0.5) {
            const r = tg.el.getBoundingClientRect();
            if (I.x > r.left - 10 && I.x < r.right + 10 && I.y > r.top - 20 && I.y < r.bottom) tg.v += I.vx * 0.05 * k;
          }
          // se mueven solo cuando las empujan (scroll o mouse); después vuelven a 0 y quedan quietas
          if (tg.a === 0 && Math.abs(tg.v) < 0.02) { tg.v = 0; return; }
          tg.v += (0 - tg.a) * 0.05 * k;
          tg.v *= Math.pow(0.86, k);
          tg.a = Math.max(-14, Math.min(14, tg.a + tg.v * k));
          if (Math.abs(tg.a) < 0.04 && Math.abs(tg.v) < 0.04) { tg.a = 0; tg.v = 0; }
          tg.el.style.setProperty('--rot', tg.a.toFixed(2) + 'deg');
        });
      });
    }
  }

  /* ---------- anillos del tronco ---------- */
  const ringsBox = $('[data-rings]'), timeline = $('[data-timeline]');
  if (ringsBox) {
    const NS = 'http://www.w3.org/2000/svg';
    const rand = F.rng(25);
    const years = []; for (let y = 2001; y <= 2026; y++) years.push(y);
    const marks = $$('li', timeline).map((li) => +li.dataset.y);
    // anchos de anillo: años buenos más anchos
    const widths = years.map((y) => 5 + rand() * 4 + (marks.includes(y) ? 2 : 0));
    const total = widths.reduce((a, b) => a + b, 0), R0 = 8, RMAX = 182;
    const k = (RMAX - R0) / total;
    let r = R0;
    const ph = [rand() * 6, rand() * 6, rand() * 6, rand() * 6];
    let svg = `<svg viewBox="0 0 420 420" aria-hidden="true"><defs><radialGradient id="wood" cx="48%" cy="50%" r="50%"><stop offset="0" stop-color="#f1dcb8"/><stop offset=".7" stop-color="#e3c398"/><stop offset="1" stop-color="#cfa577"/></radialGradient></defs>`;
    const shape = (rad, i, ox, oy) => {
      let d = '';
      for (let s = 0; s <= 96; s++) {
        const th = (s / 96) * Math.PI * 2;
        const wob = rad * (0.018 * Math.sin(2 * th + ph[0] + i * 0.03) + 0.012 * Math.sin(3 * th + ph[1] - i * 0.02) + 0.008 * Math.sin(5 * th + ph[2] + i * 0.05)) + Math.sin(th * 7 + ph[3] + i) * 0.35;
        const rr = rad + wob;
        d += (s ? 'L' : 'M') + (210 + ox + Math.cos(th) * rr).toFixed(1) + ' ' + (210 + oy + Math.sin(th) * rr).toFixed(1);
      }
      return d + 'Z';
    };
    svg += `<path d="${shape(RMAX + 22, 30, 4, 2)}" fill="#5b4030"/>`;
    svg += `<path d="${shape(RMAX + 10, 29, 4, 2)}" fill="#7a5638"/>`;
    svg += `<path d="${shape(RMAX + 2, 28, 3.5, 2)}" fill="url(#wood)"/>`;
    years.forEach((y, i) => {
      r += widths[i] * k;
      const ox = i * 0.16, oy = i * 0.08;
      svg += `<path class="ring-path${marks.includes(y) ? ' mark' : ''}" data-ring="${y}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="transition:stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1) ${(i * 0.05).toFixed(2)}s, stroke .3s, stroke-width .3s" d="${shape(r, i, ox, oy)}"/>`;
    });
    // grietas
    svg += `<path d="M214 205 L262 176 L300 170 L344 140" fill="none" stroke="#9a7350" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`;
    svg += `<path d="M206 216 L178 262 L170 300" fill="none" stroke="#9a7350" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>`;
    // médula: un puntito oscuro en el centro, como en un tronco real (los anillos quedan a la vista)
    svg += `<circle cx="210" cy="210" r="4" fill="#9a7350" opacity=".7"/>`;
    svg += `<text class="center-num" x="210" y="222" text-anchor="middle" data-ring-year>25</text><text class="center-sub" x="210" y="244" text-anchor="middle" data-ring-sub>años</text></svg>`;
    ringsBox.innerHTML = svg;
    const paths = $$('.ring-path', ringsBox);
    const numEl = $('[data-ring-year]', ringsBox), subEl = $('[data-ring-sub]', ringsBox);
    const lis = $$('li', timeline);
    let cycle = 0, hover = false, timer = null;
    function hot(y) {
      paths.forEach((p) => p.classList.toggle('hot', +p.dataset.ring === y));
      lis.forEach((li) => li.classList.toggle('hot', +li.dataset.y === y));
      if (y) { numEl.textContent = y; numEl.setAttribute('font-size', '34'); subEl.textContent = 'anillo ' + (y - 2000); }
      else { numEl.textContent = '25'; numEl.removeAttribute('font-size'); subEl.textContent = 'años'; }
    }
    lis.forEach((li) => {
      li.addEventListener('mouseenter', () => { hover = true; hot(+li.dataset.y); });
      li.addEventListener('mouseleave', () => { hover = false; hot(0); });
    });
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) {
        paths.forEach((p) => { p.style.strokeDashoffset = '0'; });
        if (!REDUCE && !timer) {
          timer = setInterval(() => { if (hover) return; const y = marks[cycle % marks.length]; cycle++; hot(y); }, 2600);
        }
      } else if (timer) { clearInterval(timer); timer = null; hot(0); }
    }, { threshold: 0.3 });
    io.observe(ringsBox);
  }
})();
