/* =========================================================
   Pedido de presupuesto guiado → mensaje de WhatsApp
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const form = $('[data-quote]'); if (!form) return;

  const JOBS = {
    casa: ['Diseño de jardín', 'Césped en panes', 'Plantación y trasplantes', 'Riego y drenajes', 'Poda', 'Huerta', 'Mantenimiento', 'Otro'],
    empresa: ['Mantenimiento de áreas comunes', 'Corte de césped', 'Zanjeos y canales', 'Forestación', 'Parquización de lotes', 'Riego', 'Poda', 'Otro']
  };
  const state = { para: '', trabajo: [], lugar: '', tamano: '', cuando: '', nombre: '', nota: '' };
  const REQUIRED = ['para', 'trabajo', 'lugar', 'tamano', 'cuando', 'nombre'];
  const phone = window.SITE ? window.SITE.branches.benavidez.phone : '5491123486539';

  function renderJobs() {
    const list = JOBS[state.para || 'casa'];
    state.trabajo = state.trabajo.filter((j) => list.includes(j));
    $('[data-jobs]').innerHTML = list.map((j) => `<button type="button" class="opt" data-v="${j}" aria-pressed="${state.trabajo.includes(j)}">${j}</button>`).join('');
  }

  /* selección de opciones */
  form.addEventListener('click', (e) => {
    const b = e.target.closest('.opt'); if (!b) return;
    const q = b.closest('[data-q]'), key = q.dataset.q, v = b.dataset.v;
    if (q.hasAttribute('data-multi')) {
      const i = state[key].indexOf(v);
      if (i >= 0) state[key].splice(i, 1); else state[key].push(v);
      b.setAttribute('aria-pressed', String(i < 0));
    } else {
      state[key] = v;
      $$('.opt', q).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (key === 'para') renderJobs();
    }
    update(key);
  });
  ['lugar', 'nombre', 'nota'].forEach((k) => {
    const inp = form.elements[k];
    inp.addEventListener('input', () => { state[k] = inp.value.trim(); update(k); });
  });

  /* mensaje */
  function message(mark) {
    const m = (k, txt) => (mark === k ? `<mark>${txt}</mark>` : txt);
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const lines = ['Hola, quiero pedir un presupuesto.'];
    if (state.para) lines.push('Para: ' + m('para', state.para === 'casa' ? 'mi casa' : 'un barrio, colegio o empresa'));
    if (state.trabajo.length) lines.push('Trabajo: ' + m('trabajo', esc(state.trabajo.join(', ').toLowerCase())));
    if (state.lugar) lines.push('Lugar: ' + m('lugar', esc(state.lugar)));
    if (state.tamano) lines.push('Tamaño aproximado: ' + m('tamano', state.tamano));
    if (state.cuando) lines.push('Para cuándo: ' + m('cuando', state.cuando));
    if (state.nombre) lines.push('Nombre: ' + m('nombre', esc(state.nombre)));
    if (state.nota) lines.push('Comentario: ' + m('nota', esc(state.nota)));
    return lines.join('\n');
  }
  const plain = () => message().replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

  /* la planta crece con cada respuesta */
  const TITLES = ['Tu pedido está por brotar', 'Ya brotó', 'Asoman las primeras hojas', 'Va creciendo', 'Cada vez más fuerte', 'Falta poquito', '¡Floreció! Ya podés enviarlo'];
  function update(key) {
    const done = REQUIRED.filter((k) => (Array.isArray(state[k]) ? state[k].length : state[k]));
    $$('[data-q]', form).forEach((q) => {
      const k = q.dataset.q;
      if (q.hasAttribute('data-optional')) return;
      q.classList.toggle('done', done.includes(k));
    });
    const n = done.length;
    const meter = $('.grow-meter');
    meter.style.setProperty('--stem', String(1 - Math.min(1, (n + (n ? 0.4 : 0)) / 6.4)));
    $('.pot-stem', meter).style.strokeDashoffset = String(n ? 1 - Math.min(1, (n + 0.4) / 6.4) : 1);
    $$('[data-leaf]', meter).forEach((l) => l.classList.toggle('on', n >= +l.dataset.leaf));
    $('[data-flower]', meter).classList.toggle('on', n >= 6);
    $('[data-meter-title]').textContent = TITLES[n];
    $('[data-meter-sub]').textContent = n >= 6 ? 'Revisá el mensaje y mandalo.' : `${n} de 6 respuestas`;
    const time = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    $('[data-bubble]').innerHTML = message(key) + `<span class="meta">${time} ✓✓</span>`;
  }

  /* enviar */
  function send(e) {
    if (e) e.preventDefault();
    const missing = ['trabajo', 'nombre'].filter((k) => (Array.isArray(state[k]) ? !state[k].length : !state[k]));
    if (missing.length) {
      const q = $(`[data-q="${missing[0]}"]`, form);
      q.scrollIntoView({ behavior: 'smooth', block: 'center' });
      q.classList.remove('shake'); void q.offsetWidth; q.classList.add('shake');
      const inp = $('input', q); if (inp) setTimeout(() => inp.focus(), 400);
      return;
    }
    window.open(window.waLink(phone, plain()), '_blank', 'noopener');
  }
  form.addEventListener('submit', send);
  const sd = $('[data-send]'); if (sd) sd.addEventListener('click', send);

  /* llega desde "Para tu casa" o "Para barrios..." */
  const para = new URLSearchParams(location.search).get('para');
  if (para === 'casa' || para === 'empresa') {
    state.para = para;
    $$('[data-q="para"] .opt').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === para)));
  }
  renderJobs(); update();
})();
