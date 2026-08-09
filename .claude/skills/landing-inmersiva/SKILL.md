---
name: landing-inmersiva
description: Fabrica landings inmersivas scroll-driven con Three.js + GSAP sin build step (HTML/CSS/JS vanilla, listas para arrastrar a cualquier hosting estático). Una escena 3D persistente donde el scroll mueve una cámara por "capítulos" que se van descubriendo, estilo webs premiadas 2026 (FWA/Awwwards). Usa esta skill SIEMPRE que el usuario pida una "landing inmersiva", "web 3D", "página con three.js", "web que se descubre al hacer scroll", "scroll storytelling", "experiencia inmersiva", "web tipo awwwards/FWA", "web con cámara que viaja", o cualquier web donde el scroll deba sentirse como un viaje — aunque no diga la palabra "inmersiva". También cuando pida "otra landing como la de la travesía".
---

# Landing Inmersiva — "el scroll mueve una cámara"

Genera landings donde el usuario no baja una página: **atraviesa un lugar**. Una escena
Three.js fija ocupa el viewport; el scroll (con inercia) conduce la cámara por una ruta de
fotogramas clave; el contenido DOM flota encima en "capítulos" que se descubren al avanzar.

Proyecto de referencia ya construido en este repo: **`landing/`** ("La Travesía" de GERARD).
Úsalo como prueba de que la receta funciona, **no como plantilla a clonar** — cada nueva
landing necesita su propia metáfora, paleta y tipografías (ver §2).

## Stack innegociable

- HTML + CSS + JS vanilla. **Sin build, sin npm en runtime, sin frameworks, sin módulos ES**
  (`import`/`export` rompen `file://` y el cache-busting). Todo JS en patrón IIFE con
  `<script defer>` en orden: three → gsap → ScrollTrigger → manifest → main.
- Librerías **locales** en `lib/`: `three.min.js` (r149, el último build UMD clásico),
  `gsap.min.js`, `ScrollTrigger.min.js`. Si los CDN están bloqueados, descarga los tarballs
  de npm (siempre permitido) y extrae:
  `curl -sSL https://registry.npmjs.org/three/-/three-0.149.0.tgz | tar xz package/build/three.min.js`
  (igual con `gsap/-/gsap-3.12.5.tgz` → `package/dist/`).
- Scroll **nativo** (`scroll-behavior: smooth`). Nada de Lenis: la inercia de cámara ya la da
  el lerp del progreso (§3). Datos de marca en `lib/manifest.js` → `window.__BRAND__`.
- `.htaccess` con `no-cache` para html/css/js + `?v=YYYYMMDD` en cada `<link>`/`<script>`.

## 1 · Concepto: elige la metáfora del viaje

Antes de escribir código, decide QUÉ lugar se atraviesa. La metáfora dicta la escena, la
paleta y el copy. Rota entre proyectos — nunca repitas la del anterior:

| Metáfora | Escena 3D | Sensación |
|---|---|---|
| Cosmos / nebulosa | partículas + wireframes + túnel de anillos | tecnológico, épico (usada en `landing/`) |
| Océano / profundidad | planos ondulados, burbujas, luz cenital, azules→abisal | orgánico, calma |
| Ciudad nocturna | grid de cubos emisivos, "calles" de líneas, neones | urbano, comercial |
| Archivo / museo | salas que se encadenan, marcos flotantes, niebla cálida | editorial, lujo |
| Ascenso / montaña | terreno low-poly que sube, capas de niebla | esfuerzo, progreso |
| Interior de máquina | engranajes wireframe, conductos, pistones | industrial, precisión |

Escribe el viaje como guion: **5–7 capítulos** con nombre, qué se ve en 3D y qué cuenta el
DOM. Estructura probada: Portal (hero) → Manifiesto → Servicios → Proceso (el momento más
espectacular: túnel, ascensor, esclusa…) → Proyectos/Prueba social → Llegada (contacto, con
cambio de temperatura de color: el final se siente distinto al principio).

## 2 · Identidad: nunca genérica

- **Paleta**: fondo casi-negro TEÑIDO (nunca `#000`), texto hueso (nunca `#fff`), 2 acentos
  fríos o cálidos + 1 chispa opuesta reservada para la llegada. Rota familias entre
  proyectos (azul-cian/violeta ya usada en `landing/`).
- **Tipos**: display serif con itálica expresiva (Instrument Serif, Cormorant, Italiana,
  EB Garamond…) + sans geométrica de cuerpo (Space Grotesk, Manrope, Sora…) + mono para
  kickers/etiquetas (JetBrains Mono, IBM Plex Mono). Jerarquía exagerada: H1 a `10vw`,
  kickers a `0.68rem` con tracking `0.3em`. Rota los pares — no repitas Instrument+Grotesk.
- **Copy editorial en el idioma del usuario**: frases cortas, cero buzzwords ("unlock",
  "revoluciona"…), CTAs ligados a la metáfora ("Iniciar la travesía", "Sumergirse"…).
- El `<em>` del titular lleva degradado con `background-clip: text` — y tras el split de
  palabras, cada `.split-word` dentro del `em` necesita su propio clip (ver referencia).

## 3 · Construcción

Lee las referencias según la fase (no las cargues todas de golpe):

1. **`references/escena-y-camara.md`** — al montar la escena: elementos del cosmos,
   fotogramas de cámara, lerp de scroll, presupuesto de rendimiento, niebla, móvil.
2. **`references/capas-y-efectos.md`** — al maquetar: capas de contraste (scrim, viñeta,
   grano, halos), split de titulares, reveals, cursor, nav con capítulo activo.
3. **`references/checklist-robustez.md`** — SIEMPRE antes de dar por terminado: gotchas
   que rompen la web en silencio + QA con capturas headless.

Orden de trabajo recomendado: carpeta + libs → HTML completo con TODO el contenido
hardcodeado (la web debe leerse con JS apagado) → CSS con capas y tipografía → escena 3D →
efectos DOM → QA → deploy.

## 4 · Entrega

- Sirve en local (`python3 -m http.server 8765`) y verifica con capturas en 5–6 puntos del
  scroll (receta Playwright en el checklist) — el hero a medio construir y el túnel torcido
  solo se ven mirando, no leyendo el código.
- Entrega la carpeta lista para arrastrar a Hostinger/Netlify/GitHub Pages, con `.htaccess`
  dentro y una línea al usuario sobre cómo cambiar textos (`lib/manifest.js` + HTML).
