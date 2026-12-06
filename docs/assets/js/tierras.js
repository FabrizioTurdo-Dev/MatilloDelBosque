/* =========================================================
   Página de tierras y sustratos
   ========================================================= */
(function () {
  'use strict';
  const F = window.Flora, R = F.Recipes;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const T = window.TIERRAS, FIL = window.TIERRA_FILTROS;

  /* jardincito al pie de la portada */
  const pg = $('[data-garden="page"]');
  if (pg) {
    new F.Garden(pg, (w, h, rand) => {
      const out = [], g = h - 12, n = Math.round(w / 8);
      for (let i = 0; i < n; i++) out.push(R.blade(rand, (i / n) * w + (rand() - 0.5) * 8, g + 6, { min: 14, max: 60, delay: (i / n) * 0.7, front: rand() > 0.65 }));
      const mobile = w < 700;
      const spots = mobile ? [0.06, 0.88, 0.95] : [0.6, 0.66, 0.72, 0.8, 0.86, 0.92, 0.97];
      spots.forEach((fx, i) => {
        const x = fx * w;
        const k = i % 4;
        if (k === 0 || k === 3) out.push(...R.fernClump(rand, x, g + 4, { height: k ? 120 : 160, fronds: k ? 5 : 6 }));
        else if (k === 1) out.push(R.fern(rand, x, g, { height: 110, dir: -1 }));
        else out.push(R.leafy(rand, x, g, { height: 160, shape: 'round', leaves: 7 }));
      });
      return out;
    }, { seed: 16 });
  }

  /* filtros */
  const fbox = $('[data-filters]'), cat = $('[data-catalog]');
  fbox.innerHTML = FIL.map((f, i) => `<button type="button" class="filter" data-f="${f.id}" aria-pressed="${i === 0}">${f.n}</button>`).join('');

  /* tarjetas */
  cat.innerHTML = T.map((t) => {
    // la barra de composición solo tiene sentido con dos o más materiales (con uno solo, la foto ya lo muestra)
    const bar = t.mix && t.mix.length > 1
      ? `<div class="mixbar" aria-hidden="true">${t.mix.map((m, i) => `<i style="width:${m.p}%;background:${m.c};animation-delay:${i * 0.12}s"></i>`).join('')}</div>
         <div class="mixlegend">${t.mix.map((m) => `<span style="--c:${m.c}">${m.n}${t.mix.length > 1 ? ' ' + m.p + '%' : ''}</span>`).join('')}</div>`
      : t.parts ? `<div class="mixlegend">${t.parts.map((p) => `<span style="--c:#8a6a4f">${p}</span>`).join('')}</div>` : '';
    return `<article class="sku" id="${t.id}" data-tags="${t.tags.join(' ')}">
      <div class="grain photo" style="--g1:${t.g[0]};--g2:${t.g[1]};--g3:${t.g[2]};--g4:${t.g[3] || 'transparent'}">${window.tierraFoto(t, '(max-width: 700px) 92vw, 400px')}${t.star ? '<span class="pill">El más pedido</span>' : ''}</div>
      <div class="sku-body">
        <h3>${t.name}</h3>
        <p>${t.desc}</p>
        ${bar}
        <span class="use"><b>Ideal para:</b> ${t.use}</span>
        <div class="sku-actions">
          <button type="button" class="btn sm ghost" data-calc-for="${t.id}">Calcular</button>
          <a class="btn sm" href="index.html#sucursales" data-wa data-wa-text="Hola, quería consultar por ${t.name}: presentaciones, precio y disponibilidad.">Pedir</a>
        </div>
      </div>
    </article>`;
  }).join('');

  fbox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    $$('[data-f]', fbox).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.f;
    let i = 0;
    $$('.sku', cat).forEach((card) => {
      const show = f === 'todas' || card.dataset.tags.split(' ').includes(f);
      card.classList.toggle('hide', !show);
      if (show && !F.REDUCE) {
        card.animate([{ opacity: 0, transform: 'translateY(18px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
        i++;
      }
    });
  });

  /* "Calcular": elige la tierra en la calculadora y sube hasta ella */
  cat.addEventListener('click', (e) => {
    const b = e.target.closest('[data-calc-for]'); if (!b) return;
    const calc = $('#calc');
    if (calc && calc.__setProduct) calc.__setProduct(b.dataset.calcFor);
    $('#calculadora').scrollIntoView({ behavior: F.REDUCE ? 'auto' : 'smooth', block: 'start' });
  });

  /* si se llega con #humus, etc., resalta esa tarjeta */
  function flash() {
    const id = location.hash.slice(1); const card = id && document.getElementById(id);
    if (!card || !card.classList.contains('sku')) return;
    setTimeout(() => {
      card.scrollIntoView({ behavior: F.REDUCE ? 'auto' : 'smooth', block: 'center' });
      card.animate([{ boxShadow: '0 0 0 0 rgba(183,121,31,.0)' }, { boxShadow: '0 0 0 6px rgba(183,121,31,.55)' }, { boxShadow: '0 0 0 0 rgba(183,121,31,0)' }], { duration: 1800, delay: 500 });
    }, 200);
  }
  flash(); window.addEventListener('hashchange', flash);
})();
