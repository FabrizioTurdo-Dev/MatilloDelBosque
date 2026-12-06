/* Tierras y sustratos que tiene el vivero.
   Lista confirmada por Mantillo (diciembre 2026). No son de fabricación propia: no decir "propio" ni dar recetas.
   mix: composición en %; la barra se dibuja solo si hay dos o más materiales (hoy ninguno: no tenemos recetas confirmadas).
   Pendiente de confirmar: presentaciones (bolsa, m³, granel), precios y envíos.
   Fotos: assets/img/tierras/<id>-480.webp, -800.webp y -800.jpg (3:2), estilo "una mano con un puñado del producto".
   Son ilustrativas: generadas con IA (Higgsfield, gpt_image_2_6) en diciembre 2026, todas con el mismo estilo. No llevan atribución.
   Cuando el vivero mande fotos propias, se reemplazan los archivos con el mismo nombre. */
window.TIERRAS = [
  { id: 'humus', name: 'Humus de lombriz',
    desc: 'Abono natural que aporta nutrientes y mejora la estructura de la tierra.',
    use: 'Macetas, canteros, huerta y césped.', tags: ['macetas', 'canteros', 'huerta', 'cesped', 'interior'],
    mix: [{ n: 'Humus de lombriz', p: 100, c: '#3a2416' }], g: ['#2a1a10', '#4a3020', '#120a05', '#5b3b26'] },
  { id: 'compost', name: 'Compost',
    desc: 'Materia orgánica compostada que enriquece y afloja la tierra.',
    use: 'Canteros, huerta y plantaciones.', tags: ['canteros', 'huerta', 'cesped'],
    mix: [{ n: 'Compost', p: 100, c: '#4e3a22' }], g: ['#3d2c18', '#6b5232', '#1a1209', '#7a6040'] },
  { id: 'abonada', name: 'Tierra abonada',
    desc: 'Tierra con materia orgánica, lista para plantar.',
    use: 'Canteros, huertas, cama para césped en panes y plantaciones.', tags: ['canteros', 'huerta', 'cesped'],
    g: ['#2e2218', '#5e4630', '#110b06'] },
  { id: 'interiores', name: 'Mezcla para interiores',
    desc: 'Lista para usar en plantas de interior.',
    use: 'Plantas de interior y macetas.', tags: ['interior', 'macetas'],
    g: ['#31241a', '#5a4130', '#140d08', '#e8e4da'] },
  { id: 'turba', name: 'Turba',
    desc: 'Liviana y esponjosa: retiene la humedad y afloja la tierra.',
    use: 'Macetas y plantas de interior.', tags: ['interior', 'macetas'],
    mix: [{ n: 'Turba', p: 100, c: '#5b4030' }], g: ['#4a3426', '#7b5a44', '#251810'] },
  { id: 'orquideas', name: 'Sustrato para orquídeas',
    desc: 'Sustrato aireado y de drenaje rápido, pensado para orquídeas.',
    use: 'Orquídeas en maceta.', tags: ['interior', 'macetas'],
    g: ['#6e3a1f', '#a5643a', '#3a1e0f', '#d9d4c8'] },
  { id: 'cactus', name: 'Sustrato para cactus y suculentas',
    desc: 'Liviano y de buen drenaje, para que las raíces no se encharquen.',
    use: 'Cactus y suculentas en maceta o cantero.', tags: ['macetas', 'canteros'],
    g: ['#8f7550', '#c9a878', '#4a3426', '#d9d4c8'] },
  { id: 'perlita', name: 'Perlita',
    desc: 'Mineral liviano y absorbente.',
    use: 'Drenaje, siembras y trasplantes.', tags: ['drenaje', 'macetas'],
    mix: [{ n: 'Perlita', p: 100, c: '#e8e4da' }], g: ['#d9d4c8', '#f7f5ef', '#b8b2a4'] },
  { id: 'pometina', name: 'Pometina',
    desc: 'Piedra volcánica liviana y porosa, parecida a la leca.',
    use: 'Drenaje en el fondo de macetas y hoyos.', tags: ['drenaje', 'macetas', 'decoracion'],
    mix: [{ n: 'Pometina', p: 100, c: '#c9c1b2' }], g: ['#b9b1a2', '#dcd5c7', '#8c8476', '#efe9dc'] },
  { id: 'arena', name: 'Arena',
    desc: 'Afloja y drena los suelos pesados o compactados.',
    use: 'Drenaje de canteros y suelos compactados.', tags: ['drenaje', 'canteros'],
    mix: [{ n: 'Arena', p: 100, c: '#c9a878' }], g: ['#bfa070', '#e0c79c', '#8f7550'] },
  { id: 'corteza', name: 'Corteza de pino',
    desc: 'Corteza triturada para cubrir canteros y macetas.',
    use: 'Cobertura decorativa que protege el suelo y guarda la humedad.', tags: ['decoracion', 'canteros', 'macetas'],
    mix: [{ n: 'Corteza de pino', p: 100, c: '#8a4b2a' }], g: ['#6e3a1f', '#a5643a', '#3a1e0f', '#c07a48'] }
];
/* foto de una tierra para las tarjetas; sizes según dónde se muestre */
window.tierraFoto = (t, sizes) => `<picture><source type="image/webp" srcset="assets/img/tierras/${t.id}-480.webp 480w, assets/img/tierras/${t.id}-800.webp 800w" sizes="${sizes}">` +
  `<img src="assets/img/tierras/${t.id}-800.jpg" alt="" loading="lazy" decoding="async" width="800" height="533"></picture>`;
window.TIERRA_FILTROS = [
  { id: 'todas', n: 'Todas' }, { id: 'macetas', n: 'Macetas' }, { id: 'canteros', n: 'Canteros' }, { id: 'huerta', n: 'Huerta' },
  { id: 'cesped', n: 'Césped' }, { id: 'interior', n: 'Interior' }, { id: 'drenaje', n: 'Drenaje' }, { id: 'decoracion', n: 'Decoración' }
];
