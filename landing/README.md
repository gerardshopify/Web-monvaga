# La Travesía — landing inmersiva de GERARD

Landing scroll-driven: una escena Three.js persistente donde el scroll mueve la cámara a
través de 6 capítulos (Portal → Manifiesto → Servicios → Proceso → Proyectos → Contacto).

## Ver en local

```bash
cd landing && python3 -m http.server 8765
# abre http://localhost:8765/
```

También funciona abriendo `index.html` con doble clic (sin fuentes web).

## Editar contenido

- **Textos y secciones**: directamente en `index.html` (todo el contenido está hardcodeado).
- **Nombre, correo y capítulos**: `lib/manifest.js`.
- **Colores y tipografías**: variables al inicio de `styles.css` (`:root`).
- **Ruta de la cámara**: array `KEYS` en `main.js` (posición/mirada/FOV por progreso de scroll).

## Desplegar

Arrastra la carpeta `landing/` completa a Hostinger, Netlify o similar (el `.htaccess` va
incluido para que el hosting no sirva versiones cacheadas). En cada deploy que toque CSS/JS,
sube el `?v=YYYYMMDD` de los `<link>`/`<script>` de `index.html`.

## Stack

HTML + CSS + JS vanilla (patrón IIFE, sin build). Librerías locales en `lib/`:
Three.js r149 (UMD), GSAP 3.12.5 + ScrollTrigger. Sin fotos: la escena es la imagen.

La receta completa para fabricar más landings así está en `.claude/skills/landing-inmersiva/`.
