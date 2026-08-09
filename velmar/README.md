# VELMAR — Alquiler de coches de lujo · Costa del Sol

Landing inmersiva: una escena Three.js persistente recorre la costa del atardecer a la
noche mientras el scroll conduce la cámara por 7 capítulos (Costa → La casa → La flota →
El servicio/túnel → Las rutas → Sin letra pequeña → Reserva). El cielo cambia de color
durante el viaje: el sol se pone y sale la luna.

## Ver en local

```bash
cd velmar && python3 -m http.server 8765
# abre http://localhost:8765/
```

También funciona con doble clic en `index.html` (sin fuentes web).

## Datos a cambiar antes de publicar

- **Teléfono y WhatsApp** (ahora `+34 600 000 000`, placeholder): en `index.html`
  (buscar `600 000 000`) y en `lib/manifest.js`.
- **Correo** (`reservas@velmar.es`, placeholder): igual, en ambos ficheros.
- **Precios y flota**: sección `02 · La flota` de `index.html`.
- **Colores y tipografías**: variables `:root` de `styles.css`.
- **Ruta de cámara**: array `KEYS` en `main.js`.

## Desplegar

Arrastra la carpeta `velmar/` completa a Hostinger/Netlify (incluye `.htaccess`).
En cada deploy que toque CSS/JS, sube el `?v=YYYYMMDD` de `index.html`.

## Stack

HTML + CSS + JS vanilla (IIFE, sin build). Three.js r149 UMD + GSAP 3.12.5 locales en
`lib/`. Sin fotos: la escena y los blueprints SVG de los coches son la imagen.
Generada con la skill del repo `.claude/skills/landing-inmersiva/`.
