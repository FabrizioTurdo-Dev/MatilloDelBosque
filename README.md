# Mantillo del Bosque · sitio web

Vivero, paisajismo y tierras propias en Benavídez (Tigre), desde 2001. *Más que un vivero…*

Sitio estático (HTML, CSS y JavaScript sin dependencias) servido por **GitHub Pages** desde la carpeta `docs/`.

## Páginas

| Archivo | Qué tiene |
|---|---|
| `docs/index.html` | Inicio: portada, servicios, tierras con calculadora, vivero y reels, nosotros con los 25 anillos, opiniones, sucursales |
| `docs/tierras.html` | Las 16 tierras y sustratos con filtros por uso y calculadora |
| `docs/presupuesto.html` | Pedido de presupuesto guiado que arma el mensaje de WhatsApp |

## Lo que está vivo

- **Motor de plantas** (`assets/js/flora.js`): pasto, helechos que se desenrollan, salvias, lavandas, flores y enredaderas en SVG. Crecen al aparecer, se mecen con el viento, se agitan al hacer scroll y se apartan del cursor o del dedo.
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
- Litros por bolsa de la calculadora: `BAG_L` en `docs/assets/js/calc.js` (hoy 50 L, a confirmar).
- Opiniones: `REVIEWS` en `docs/assets/js/home.js`.
- Consejos de temporada: bloque `season` en `docs/assets/js/home.js`.

## Verlo en la compu

```bash
cd docs
python -m http.server 8080
```

y abrir http://localhost:8080

## Publicar en GitHub Pages

En el repo: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs`**.

## Pendiente de confirmar con el vivero

- Vigencia de las 16 tierras, presentaciones (bolsa, m³, granel), tamaño de la bolsa y envíos.
- Horarios reales de cada sucursal y si abren domingos en temporada.
- Qué clientes y obras se pueden nombrar.
- Fotos originales en alta resolución (las actuales vienen de WhatsApp, 1280 px).
- A qué WhatsApp van los pedidos de presupuesto (hoy: casa central).
