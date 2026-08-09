# Capas de contraste y efectos DOM

El texto flota sobre una escena en movimiento: sin capas de contraste se vuelve ilegible en
cuanto un wireframe brillante pasa por detrás. Son OBLIGATORIAS las cuatro:

```css
.scrim    { position: fixed; inset: 0; z-index: 1; pointer-events: none;
            background: rgba(5,6,13,0.26); }                    /* velo global */
.vignette { position: fixed; inset: 0; z-index: 1; pointer-events: none;
            background: radial-gradient(ellipse at center, transparent 32%,
              rgba(5,6,13,0.38) 72%, rgba(5,6,13,0.8) 100%),
            linear-gradient(180deg, rgba(5,6,13,0.5) 0%, transparent 26%,
              transparent 74%, rgba(5,6,13,0.62) 100%); }
.grain    { position: fixed; inset: 0; z-index: 2; pointer-events: none;
            opacity: 0.055; mix-blend-mode: overlay;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
/* halo local detrás de CADA bloque de texto */
.halo { position: relative; }
.halo::before { content: ""; position: absolute; inset: -3.5rem -4rem; z-index: -1;
  background: radial-gradient(ellipse at center, rgba(5,6,13,0.88) 0%,
    rgba(5,6,13,0.55) 58%, transparent 100%);
  filter: blur(10px); pointer-events: none; }
```

Más `text-shadow: 0 2px 24px rgba(0,0,0,0.85)` en titulares. Ajusta el color base de todas
al fondo de tu paleta. El grano usa el mismo data-URI siempre (no pesa nada).

## Estructura de capítulos

```html
<section class="chapter" id="manifiesto" data-chapter="01 · MANIFIESTO">
  <div class="block block-right halo"> …kicker + h2 + párrafos… </div>
</section>
```

- `min-height: 120–185vh` por capítulo (la altura ES el tiempo de cámara del tramo).
- `.block` con `max-width: 34rem`, variantes left/right/center alternadas según el lado que
  la cámara deja libre en ese tramo.
- Hero con `min-height: 100svh` (no `100vh` a secas — iOS salta).
- Nav fija con degradado propio hacia transparente (si no, los kickers que pasan por debajo
  se solapan con el indicador de capítulo).

## Indicador de capítulo

`IntersectionObserver` con `rootMargin: "-45% 0px -45% 0px"` sobre las secciones
`[data-chapter]` → escribe el label en la nav. Barato y preciso.

## Split de titulares por palabras

Divide conservando `<br>` y `<em>` (itera `childNodes`, no `textContent` del padre). Cada
palabra: `<span class="split-word" style="--wi:N" aria-hidden="true">`, y el padre recibe
`aria-label` con el texto completo. Revelado por IO + stagger:

```css
[data-split] .split-word { display: inline-block; opacity: 0;
  transform: translateY(0.55em) rotate(2deg);
  transition: opacity .7s var(--ease-soft), transform .7s var(--ease-soft);
  transition-delay: calc(var(--wi, 0) * 70ms); }
[data-split].is-visible .split-word { opacity: 1; transform: none; }
/* DEFENSIVO: si algo marca el titular como reveal, que nunca quede invisible */
.reveal[data-split], [data-reveal][data-split] { opacity: 1; transform: none; }
/* el degradado del em hay que re-aplicarlo a cada palabra tras el split */
h1 em .split-word, h2 em .split-word {
  background: linear-gradient(100deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent; }
```

Si el JS no llega a ejecutarse, el texto plano queda visible tal cual — nunca envuelvas el
titular en opacidad 0 desde CSS.

## Reveals

`[data-reveal]` con `opacity: 0; translateY(36px)` → `.is-revealed`. IO con `threshold:
0.01` (¡no 0.18!) y red de seguridad: a los 6 s, revela todo lo que siga oculto por encima
del fold. Sin `IntersectionObserver` → revela todo de inmediato.

## Cursor y micro-efectos

- Cursor de dos círculos con `mix-blend-mode: difference`, `opacity: 0` hasta el primer
  `mousemove` (si no, mancha en (0,0) al cargar). Solo con `(hover:hover) and
  (pointer:fine)`. El anillo se mueve por lerp en el bucle único.
- GSAP/ScrollTrigger para: fade-out del hero al scrollear y deriva vertical sutil
  (±40 px, scrub) de `.block`/`.step`. Nada de `gsap.from` sobre hijos de secciones
  pinneadas (no uses pin aquí: la cámara YA es la narrativa).
- Máximo 4–5 efectos de apoyo en total. La firma es la cámara; lo demás acompaña.

## Sin fotos

Estas landings no llevan fotografía: la escena ES la imagen. Para "capturas" de proyectos,
visuales abstractos en CSS (gradiente + 3 spans posicionados como barras/marcos). Cero
pipeline de imágenes, cero peso.

## Reduced motion

NO apagues la escena ni los micro-efectos (Windows trae `reduce` activado por defecto en
muchas configs y verían una web muerta). Gate solo: animación del scroll-hint, y reduce el
parallax de ratón a un tercio. `scroll-behavior: auto` en ese caso.
