# Checklist de robustez — pasar SIEMPRE antes de entregar

Errores que rompen la web en silencio (aprendidos en proyectos reales) + QA visual.

## Los mandamientos

1. **Sin `<script type="module">` ni `import`/`export`.** IIFE + `<script defer>` en orden:
   three → gsap → ScrollTrigger → manifest → main. Verifica:
   `grep -rn 'type="module"' *.html` y `grep -rnE '^import|^export' main.js lib/manifest.js`
   deben devolver nada.
2. **Contenido hardcodeado en HTML.** Con JS apagado la página se lee entera (pierde
   animación y 3D, no información). JS solo enriquece.
3. **Cada `init*` envuelto en `safe(fn, nombre)`** (try/catch con warn). Un init caído no
   tumba el resto del boot.
4. **`renderer` en try/catch** + fallback `no-webgl` (canvas oculto, degradado CSS de
   fondo). La landing sin WebGL sigue siendo una landing oscura elegante y legible.
5. **Un solo bucle rAF** para escena + cursor + todo. Nunca un rAF por módulo.
6. **`setPixelRatio` ANTES de `setSize`**, y `outputEncoding = sRGBEncoding` o los acentos
   salen lavados.
7. **IO con `threshold ≤ 0.05`** + red de seguridad a los 6 s que revela lo pendiente.
8. **CSS defensivo**: `.reveal[data-split] { opacity: 1; transform: none; }` — un titular
   nunca puede quedarse invisible por un conflicto reveal/split.
9. **`overflow-x: clip`** en html/body (no `hidden`: rompe sticky).
10. **`?v=YYYYMMDD`** en cada `<link>`/`<script src>` + `.htaccess` con
    `no-cache, must-revalidate` para html/css/js. Bump en cada deploy.
11. **Reduced motion**: no apagues la identidad (escena, hovers, fades) — solo loops
    decorativos infinitos y parallax fuerte. Windows trae `reduce` activado de fábrica.
12. **`mouseover`/`mouseout` con `relatedTarget`** en vez de `mouseenter`/`mouseleave`
    para hovers delegados (testeable en headless y compatible).

## Accesibilidad mínima

- `lang` correcto, UN `<h1>`, skip-link, `:focus-visible` visible, `aria-label` en
  titulares spliteados (los spans van `aria-hidden`), `aria-hidden` en canvas y capas
  decorativas, contraste AA del texto sobre el fondo más claro que pueda pasar por detrás
  (para eso están los halos).

## QA visual con capturas (no opcional)

El único modo de ver que la cámara encuadra bien cada capítulo es MIRAR. Con el server
local corriendo (`python3 -m http.server 8765` desde la carpeta del proyecto):

```js
// shoot.js — npm i playwright-core (browsers ya presentes en el entorno; si no,
// PLAYWRIGHT_BROWSERS_PATH o executablePath a tu Chromium local)
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8765/', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  for (const [name, f] of [['hero',0],['cap1',0.2],['cap2',0.38],['cap3',0.6],['cap4',0.78],['final',0.97]]) {
    await p.evaluate(f => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * f }), f);
    await p.waitForTimeout(2600);                    // deja que el lerp de cámara llegue
    await p.screenshot({ path: `shots/${name}.png` });
  }
  console.log('errores:', errs);  await b.close();
})();
```

Revisa cada captura preguntando: ¿el texto se lee sobre lo que hay detrás? ¿el keyframe
encuadra el elemento de SU capítulo? ¿algún titular a medio revelar que nunca termina?
¿el móvil (viewport 390×844) respira? Ajusta `p` de los keyframes o los `min-height` de
los capítulos y repite. Dos o tres pasadas suelen bastar.

## Antes del deploy

- `grep -rnE '\.(jpg|png)' *.html *.css *.js` → nada (estas landings no llevan fotos).
- Probar apertura por doble clic (`file://`) — debe funcionar todo menos las fuentes web.
- Carpeta final: `index.html`, `styles.css`, `main.js`, `.htaccess`, `lib/` (4 ficheros),
  `assets/favicon.svg`. Nada más. Arrastrable a cualquier hosting estático.
