# Mantillo del Bosque · sitio web

Vivero, paisajismo, tierras y macetas en Benavídez (Tigre), desde 2001. *Más que un vivero…*

Sitio estático (HTML, CSS y JavaScript sin dependencias) servido por **GitHub Pages** desde la carpeta `docs/`.

## Páginas

| Archivo | Qué tiene |
|---|---|
| `docs/index.html` | Inicio: portada, servicios, tierras con calculadora, vivero y reels, nosotros con los 25 anillos, opiniones, sucursales |
| `docs/tierras.html` | Las tierras y sustratos con filtros por uso y calculadora |
| `docs/presupuesto.html` | Pedido de presupuesto guiado que arma el mensaje de WhatsApp |

## Lo que está vivo

- **Motor de plantas** (`assets/js/flora.js`): pasto, helechos que se desenrollan (en matas, como los del logo), salvias y enredaderas en SVG. El vivero pidió no usar florcitas decorativas. Crecen al aparecer, se mecen con el viento, se agitan al hacer scroll y se apartan del cursor o del dedo.
- **Lombrices** que cavan túneles en la sección de tierras y huyen del cursor.
- **Colibrí** que vuela entre las salvias debajo de los reels.
- **Etiquetas de vivero** colgadas de un hilo con las opiniones de Google, que se balancean.
- **Anillos de tronco** como línea de tiempo de los 25 años.
- **Estado "abierto ahora"** según la hora de Argentina, y **luciérnagas** en la portada si se entra de noche.
- **Cantero isométrico** que se llena de tierra en la calculadora.
- Todo respeta *reducir movimiento* del sistema operativo.

## Dónde se cambian los datos

- Teléfonos, coordenadas y horarios: objeto `SITE` al principio de `docs/assets/js/site.js`.
- Tierras y sustratos: `docs/assets/js/tierras-data.js`.
- Litros por bolsa de la calculadora: `BAG_L` en `docs/assets/js/calc.js` (hoy 25 L, confirmado por el vivero).
- Opiniones: `REVIEWS` en `docs/assets/js/home.js`.
- Consejos de temporada: bloque `season` en `docs/assets/js/home.js`.

## Verlo en la compu

```bash
python .claude/live-server.py 8124
```

y abrir http://localhost:8124 (se recarga solo cada vez que se guarda un archivo de `docs/`). Sin recarga automática: `python -m http.server 8080 --directory docs`.

## Publicar en GitHub Pages

En el repo: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs`**.

## Pendiente de confirmar con el vivero

- Presentaciones de las tierras (bolsa, m³), tamaño de la bolsa y envíos. La lista de productos ya la confirmó el vivero (dic. 2026); no son de fabricación propia y no hay venta por mayor ni servicio de mantenimiento.
- Años de los anillos 2020 (Thays) y 2023 (Kansas): en las notas del vivero están corregidos a mano.
- Horarios reales de cada sucursal y si abren domingos en temporada.
- Qué clientes y obras se pueden nombrar.
- Fotos originales en alta resolución (las actuales vienen de WhatsApp, 1280 px).
- A qué WhatsApp van los pedidos de presupuesto (hoy: casa central).
