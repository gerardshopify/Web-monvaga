# Escena y cámara — la mecánica del viaje

Todo vive en un `<canvas id="scene">` con `position: fixed; inset: 0; z-index: 0`. El DOM
va encima (`main { z-index: 10 }`). La cámara viaja por el eje −Z; los objetos se reparten
a lo largo de la ruta y cada capítulo "posee" un tramo.

## Setup del renderer (orden importa)

```js
var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !isMobile, alpha: false });
renderer.outputEncoding = THREE.sRGBEncoding;          // sin esto los colores salen lavados
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 2)); // ANTES de setSize
renderer.setSize(innerWidth, innerHeight);
scene.fog = new THREE.FogExp2(0x05060d, 0.011);        // mismo color que el fondo
scene.background = new THREE.Color(0x05060d);
```

Envuelve la creación del renderer en try/catch: si WebGL falla, `canvas.style.display =
"none"` + clase `no-webgl` en `<html>` y el degradado CSS del body hace de fondo. El
contenido DOM nunca depende del canvas.

**Niebla**: con `FogExp2` la visibilidad útil ≈ `1/densidad × 0.9`. Con 0.011 ves ~60–80
unidades — ajusta para que cada capítulo revele el siguiente sin mostrar el final del viaje.

## Materiales: wireframe + aditivo, sin luces

Usa solo `MeshBasicMaterial` (wireframe o sólido oscuro), `PointsMaterial` y
`LineBasicMaterial` — no necesitan luces, rinden en cualquier GPU y dan la estética
"holográfica". Para brillos, sprites con textura radial generada en canvas:

```js
function glowSprite(rgb, escala) {  // rgb = "98,230,255"
  var c = document.createElement("canvas"); c.width = c.height = 128;
  var g = c.getContext("2d").createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0, "rgba("+rgb+",0.85)"); g.addColorStop(1, "rgba("+rgb+",0)");
  c.getContext("2d").fillStyle = g; c.getContext("2d").fillRect(0,0,128,128);
  var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  s.scale.set(escala, escala, 1); return s;
}
```

En materiales aditivos (puntos, anillos, líneas) pon siempre `depthWrite: false` o
provocan recortes entre transparencias.

## Catálogo de elementos (elige 5–7, adaptados a la metáfora)

- **Campo de partículas** a lo largo del eje: BufferGeometry con posiciones en tubo hueco
  (radio > 12 para que la cámara viaje limpia), color por vértice interpolado según Z
  (acento A → acento B → chispa cálida al final). 4–5 k desktop, ~1.5 k móvil.
- **Núcleo del portal**: icosaedro wireframe + icosaedro sólido oscuro dentro + glow sprite.
  Pulso de escala `1 + sin(t·1.4)·0.045`.
- **Terreno/superficie**: `PlaneGeometry` grande (70×40 segmentos desktop) rotado −90°,
  wireframe con opacidad ~0.15, vértices Z desplazados con `sin/cos` por frame (guarda el
  array base con `.slice()` y escribe sobre `attributes.position.array`).
- **Formas por servicio**: torus knot / octaedro / dodecaedro wireframe flotando a los
  lados del tramo de servicios, rotación lenta + bob vertical con seed aleatorio.
- **Túnel**: 12–15 toros finos (`TorusGeometry(9.5, 0.05)`) espaciados ~5.5 unidades,
  jitter XY con `sin(i)`, opacidad creciente hacia el fondo, aditivos. El FOV sube al
  entrar (ver keyframes) y la sensación de velocidad se dispara.
- **Constelación**: 30–40 puntos aleatorios en elipsoide + `LineSegments` uniendo pares a
  distancia < 9. Grupo rotando despacio en Y.
- **Núcleo de llegada**: como el del portal pero con el color chispa y más pequeño/cercano.
- **Decoración flotante**: máx. 6 tetraedros pequeños repartidos por la ruta. Más es ruido.

## Fotogramas de cámara

Array ordenado por progreso `p ∈ [0,1]` del documento completo:

```js
var KEYS = [
  { p: 0.00, pos: [0,2,60],    look: [0,0,0],     fov: 60 },  // portal: núcleo de frente
  { p: 0.13, pos: [2,1,32],    look: [0,0,-24],   fov: 62 },  // empuje inicial
  { p: 0.30, pos: [-8,4,-28],  look: [5,-1,-82],  fov: 64 },  // manifiesto: pasa JUNTO al núcleo
  { p: 0.46, pos: [6,0,-94],   look: [-3,0,-128], fov: 66 },  // servicios: esquiva las formas
  { p: 0.62, pos: [0,0,-150],  look: [0,0,-200],  fov: 74 },  // túnel: FOV alto = velocidad
  { p: 0.76, pos: [0,2,-204],  look: [0,0,-226],  fov: 64 },  // salida a la constelación
  { p: 1.00, pos: [0,0,-251],  look: [0,0,-264],  fov: 55 },  // llegada: FOV bajo = reposo
];
```

Interpola dentro del segmento activo con `smoothstep(t) = t·t·(3−2t)` para posición, look y
fov. Actualiza `camera.fov` + `updateProjectionMatrix()` solo si cambia > 0.05. Reglas de
dirección de foto: nunca mires al vacío (cada keyframe encuadra el elemento de su
capítulo); alterna lados (izquierda→derecha→centro) para que los bloques DOM alternen; el
tramo espectacular va a ~2/3 del viaje.

**Sincroniza `p` con los capítulos**: `p` de cada sección ≈ su posición vertical relativa en
el documento. Con hero 100svh y capítulos de 120–185vh, verifica con capturas que cada
keyframe cae dentro de su sección (y ajusta `p`, no el HTML).

## Bucle único + inercia

UN solo `requestAnimationFrame` para toda la página (escena, cursor, lo que sea): array
`updaters` global donde cada módulo registra su función `(t, dt)`.

```js
var target = 0, smooth = 0;                       // progreso de scroll
window.addEventListener("scroll", function () {
  var max = document.documentElement.scrollHeight - innerHeight;
  target = max > 0 ? scrollY / max : 0;
}, { passive: true });
// en el updater:
smooth += (target - smooth) * Math.min(1, dt * 3.6);   // inercia independiente del framerate
```

Parallax de ratón: normaliza a [−1,1], lerp aparte (`dt·3`), aplícalo como offset a la
posición de cámara (±1.6 unidades; ±0.5 si `prefers-reduced-motion`) y un roll sutil
`camera.rotation.z += mouseX * 0.015` DESPUÉS de `lookAt`.

## Rendimiento

- DPR cap: 2 desktop, 1.5 móvil. `antialias: false` en móvil.
- Recuenta partículas/segmentos por `matchMedia("(max-width: 719px)")`.
- La deformación de terreno por CPU va bien hasta ~3 k vértices; por encima, redúcelos.
- En resize: aspect, `updateProjectionMatrix`, `setPixelRatio` y `setSize` de nuevo, y
  relee el progreso de scroll.
