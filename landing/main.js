/* =============================================================
   GERARD — "La Travesía"
   Escena Three.js persistente + cámara guiada por scroll.
   Patrón IIFE, sin módulos: funciona en file://, FTP y CDN.
   ============================================================= */
(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isMobile = matchMedia("(max-width: 719px)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* Un único bucle rAF para todo (escena, cursor…) — nunca uno por módulo. */
  var updaters = [];
  function startLoop() {
    var last = performance.now();
    function loop(t) {
      var dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      for (var i = 0; i < updaters.length; i++) updaters[i](t / 1000, dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ===========================================================
     Cursor — dos círculos limpios, blend difference
     =========================================================== */
  function initCursor() {
    var root = $("[data-cursor-root]");
    if (!root || !fineHover) return;
    document.documentElement.classList.add("has-cursor");
    var ring = $(".cursor-ring", root);
    var dot = $(".cursor-dot", root);
    var tx = 0, ty = 0, rx = 0, ry = 0, firstMove = false;

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (dot) dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
      if (!firstMove) {
        firstMove = true;
        rx = tx; ry = ty;
        if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        root.classList.add("is-ready");
      }
    }, { passive: true });

    updaters.push(function () {
      rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
      if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
    });

    var HOVERABLES = "[data-cursor], a[href], button";
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest(HOVERABLES)) root.classList.add("is-interactive");
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest(HOVERABLES) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(HOVERABLES)))
        root.classList.remove("is-interactive");
    });
  }

  /* ===========================================================
     Reveals con IntersectionObserver + red de seguridad 6 s
     =========================================================== */
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* ===========================================================
     Split de titulares por palabras (conserva <br> y <em>)
     =========================================================== */
  function initSplitWords() {
    var esc = function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    };
    var counter = { i: 0 };
    var wrap = function (text, counter) {
      return text.split(/(\s+)/).map(function (w) {
        if (/^\s+$/.test(w)) return w;
        return '<span class="split-word" style="--wi:' + (counter.i++) + '" aria-hidden="true">' + esc(w) + "</span>";
      }).join("");
    };

    $$("[data-split]").forEach(function (el) {
      el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
      counter.i = 0;
      var html = Array.prototype.map.call(el.childNodes, function (node) {
        if (node.nodeType === 3) return wrap(node.textContent, counter);
        if (node.nodeName === "BR") return "<br>";
        if (node.nodeType === 1) {
          var tag = node.tagName.toLowerCase();
          return "<" + tag + ">" + wrap(node.textContent, counter) + "</" + tag + ">";
        }
        return "";
      }).join("");
      el.innerHTML = html;
    });

    if (!("IntersectionObserver" in window)) {
      $$("[data-split]").forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.01 });
    $$("[data-split]").forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      $$("[data-split]:not(.is-visible)").forEach(function (el) { el.classList.add("is-visible"); });
    }, 6000);
  }

  /* ===========================================================
     Indicador de capítulo en la nav
     =========================================================== */
  function initChapterLabel() {
    var label = $("[data-chapter-label]");
    var sections = $$("[data-chapter]");
    if (!label || !sections.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) label.textContent = e.target.getAttribute("data-chapter");
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ===========================================================
     Anclas con scroll nativo suave
     =========================================================== */
  function initSmoothAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ===========================================================
     Micro-parallax DOM con GSAP (opcional, degradable)
     =========================================================== */
  function initDomParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    var heroInner = $(".hero-inner");
    if (heroInner) {
      gsap.to(heroInner, {
        yPercent: -30, opacity: 0, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 35%", scrub: true }
      });
    }
    $$(".block, .step").forEach(function (el) {
      gsap.fromTo(el, { y: 40 }, {
        y: -40, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });
  }

  /* ===========================================================
     LA ESCENA — cosmos digital atravesado por la cámara
     =========================================================== */
  function initScene() {
    if (!window.THREE) return;
    var canvas = $("#scene");
    if (!canvas) return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !isMobile, alpha: false, powerPreference: "high-performance" });
    } catch (e) {
      document.documentElement.classList.add("no-webgl");
      canvas.style.display = "none";
      return;
    }
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05060d);
    scene.fog = new THREE.FogExp2(0x05060d, 0.011);

    var camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 420);
    camera.position.set(0, 2, 60);

    var COL = {
      cyan: new THREE.Color(0x62e6ff),
      violet: new THREE.Color(0x8f7bff),
      warm: new THREE.Color(0xffb46b),
      dim: new THREE.Color(0x2a3550)
    };

    /* --- textura de brillo (canvas radial) para halos --- */
    function glowTexture(hex) {
      var c = document.createElement("canvas");
      c.width = c.height = 128;
      var ctx = c.getContext("2d");
      var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(" + hex + ",0.85)");
      g.addColorStop(0.35, "rgba(" + hex + ",0.28)");
      g.addColorStop(1, "rgba(" + hex + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      var tex = new THREE.CanvasTexture(c);
      return tex;
    }

    function glowSprite(hex, scale) {
      var mat = new THREE.SpriteMaterial({
        map: glowTexture(hex), blending: THREE.AdditiveBlending,
        transparent: true, depthWrite: false
      });
      var s = new THREE.Sprite(mat);
      s.scale.set(scale, scale, 1);
      return s;
    }

    /* --- 1. Nebulosa de partículas a lo largo del eje del viaje --- */
    var N = isMobile ? 1600 : 4600;
    var pos = new Float32Array(N * 3);
    var col = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var z = -280 + Math.random() * 320;              // -280..40
      var radius = 13 + Math.random() * 46;            // hueco central: la cámara viaja limpia
      var ang = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(ang) * radius + (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = Math.sin(ang) * radius * 0.55 - 4 + (Math.random() - 0.5) * 6;
      pos[i * 3 + 2] = z;
      var t = (z + 280) / 320;                          // 0 al fondo, 1 delante
      var c = COL.violet.clone().lerp(COL.cyan, t);
      if (z < -240) c.lerp(COL.warm, 0.55);             // la llegada es cálida
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    var nebGeo = new THREE.BufferGeometry();
    nebGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    nebGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    var nebMat = new THREE.PointsMaterial({
      size: 0.4, vertexColors: true, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    });
    var nebula = new THREE.Points(nebGeo, nebMat);
    scene.add(nebula);

    /* --- 2. Núcleo del portal (héroe) --- */
    var core = new THREE.Group();
    var coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(6, 1),
      new THREE.MeshBasicMaterial({ color: COL.cyan, wireframe: true, transparent: true, opacity: 0.75 })
    );
    var coreInner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.4, 0),
      new THREE.MeshBasicMaterial({ color: 0x0a1626 })
    );
    core.add(coreWire, coreInner, glowSprite("98,230,255", 34));
    scene.add(core);

    /* --- 3. Terreno de mallas bajo el viaje --- */
    var terrSegX = isMobile ? 40 : 70, terrSegY = isMobile ? 26 : 40;
    var terrGeo = new THREE.PlaneGeometry(420, 320, terrSegX, terrSegY);
    var terrain = new THREE.Mesh(
      terrGeo,
      new THREE.MeshBasicMaterial({ color: 0x1c5566, wireframe: true, transparent: true, opacity: 0.14 })
    );
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -17, -130);
    scene.add(terrain);
    var terrBase = terrGeo.attributes.position.array.slice();

    /* --- 4. Formas de los servicios --- */
    var shapes = [];
    function addShape(geo, color, x, y, z, op) {
      var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: color, wireframe: true, transparent: true, opacity: op || 0.6 }));
      m.position.set(x, y, z);
      m.userData.base = { x: x, y: y, z: z, seed: Math.random() * 10 };
      shapes.push(m);
      scene.add(m);
      return m;
    }
    addShape(new THREE.TorusKnotGeometry(3.6, 1.1, 110, 14), COL.cyan, -14, 4, -68);
    addShape(new THREE.OctahedronGeometry(4.6, 0), COL.violet, 15, -2, -86);
    addShape(new THREE.DodecahedronGeometry(3.8, 0), 0x4a6a8a, -11, -5, -104);

    /* --- 5. Túnel de anillos (proceso) --- */
    var rings = [];
    var RING_N = 13;
    for (var r = 0; r < RING_N; r++) {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(9.5, 0.055, 6, 72),
        new THREE.MeshBasicMaterial({
          color: (r % 3 === 0) ? COL.cyan : COL.violet,
          transparent: true, opacity: 0.34 + (r / RING_N) * 0.3,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      ring.position.set(Math.sin(r * 1.3) * 0.9, Math.cos(r * 0.9) * 0.9, -126 - r * 5.4);
      ring.userData.seed = r;
      rings.push(ring);
      scene.add(ring);
    }

    /* --- 6. Constelación de proyectos --- */
    var constel = new THREE.Group();
    var starN = 34;
    var starPos = [];
    for (var s = 0; s < starN; s++) {
      starPos.push(new THREE.Vector3(
        (Math.random() - 0.5) * 34,
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 16
      ));
    }
    var starArr = new Float32Array(starN * 3);
    starPos.forEach(function (v, idx) { starArr[idx * 3] = v.x; starArr[idx * 3 + 1] = v.y; starArr[idx * 3 + 2] = v.z; });
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starArr, 3));
    constel.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: COL.cyan, size: 0.7, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    })));
    var linePts = [];
    for (var a = 0; a < starN; a++) {
      for (var b = a + 1; b < starN; b++) {
        if (starPos[a].distanceTo(starPos[b]) < 9) { linePts.push(starPos[a].clone(), starPos[b].clone()); }
      }
    }
    var lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
    constel.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({
      color: 0x62e6ff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false
    })));
    constel.position.set(0, 0, -226);
    scene.add(constel);

    /* --- 7. Núcleo de llegada (contacto), cálido --- */
    var arrival = new THREE.Group();
    var arrWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(4.2, 1),
      new THREE.MeshBasicMaterial({ color: COL.warm, wireframe: true, transparent: true, opacity: 0.85 })
    );
    arrival.add(arrWire, glowSprite("255,180,107", 26));
    arrival.position.set(0, 0, -264);
    scene.add(arrival);

    /* --- 8. Decoración flotante (máx. 6) --- */
    var deco = [];
    var decoSpots = [[-20, 8, -30], [22, -6, -50], [-18, -8, -150], [20, 6, -170], [-16, 10, -210], [14, -9, -240]];
    decoSpots.forEach(function (p, idx) {
      var d = new THREE.Mesh(
        new THREE.TetrahedronGeometry(1.4, 0),
        new THREE.MeshBasicMaterial({ color: idx % 2 ? COL.violet : COL.cyan, wireframe: true, transparent: true, opacity: 0.5 })
      );
      d.position.set(p[0], p[1], p[2]);
      d.userData.seed = idx * 2.1;
      deco.push(d);
      scene.add(d);
    });

    /* --- Fotogramas de cámara: la travesía --- */
    var KEYS = [
      { p: 0.00, pos: [0, 2, 60],     look: [0, 0, 0],      fov: 60 },
      { p: 0.13, pos: [2, 1, 32],     look: [0, 0, -24],    fov: 62 },
      { p: 0.30, pos: [-8, 4, -28],   look: [5, -1, -82],   fov: 64 },
      { p: 0.46, pos: [6, 0, -94],    look: [-3, 0, -128],  fov: 66 },
      { p: 0.62, pos: [0, 0, -150],   look: [0, 0, -200],   fov: 74 },
      { p: 0.76, pos: [0, 2, -204],   look: [0, 0, -226],   fov: 64 },
      { p: 0.88, pos: [-3, 1, -236],  look: [0, 0, -264],   fov: 58 },
      { p: 1.00, pos: [0, 0, -251],   look: [0, 0, -264],   fov: 55 }
    ];

    function smoothstep(t) { return t * t * (3 - 2 * t); }
    var v3a = new THREE.Vector3(), v3b = new THREE.Vector3(), lookV = new THREE.Vector3();

    function applyCamera(progress) {
      var k0 = KEYS[0], k1 = KEYS[KEYS.length - 1];
      for (var i = 0; i < KEYS.length - 1; i++) {
        if (progress >= KEYS[i].p && progress <= KEYS[i + 1].p) { k0 = KEYS[i]; k1 = KEYS[i + 1]; break; }
      }
      var span = (k1.p - k0.p) || 1;
      var t = smoothstep(Math.min(Math.max((progress - k0.p) / span, 0), 1));

      v3a.set(k0.pos[0], k0.pos[1], k0.pos[2]).lerp(v3b.set(k1.pos[0], k1.pos[1], k1.pos[2]), t);
      camera.position.set(
        v3a.x + mouseX * (reduced ? 0.5 : 1.6),
        v3a.y + mouseY * (reduced ? 0.3 : 1.0),
        v3a.z
      );
      lookV.set(
        k0.look[0] + (k1.look[0] - k0.look[0]) * t,
        k0.look[1] + (k1.look[1] - k0.look[1]) * t,
        k0.look[2] + (k1.look[2] - k0.look[2]) * t
      );
      camera.lookAt(lookV);
      camera.rotation.z += mouseX * 0.015;

      var fov = k0.fov + (k1.fov - k0.fov) * t;
      if (Math.abs(fov - camera.fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }

    /* --- progreso de scroll con inercia + parallax de ratón --- */
    var target = 0, smooth = 0, mouseX = 0, mouseY = 0, mx = 0, my = 0;
    function readScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? window.scrollY / max : 0;
    }
    window.addEventListener("scroll", readScroll, { passive: true });
    readScroll();

    if (fineHover) {
      window.addEventListener("mousemove", function (e) {
        mx = (e.clientX / window.innerWidth) * 2 - 1;
        my = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });
    }

    window.addEventListener("resize", function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      readScroll();
    });

    var terrPos = terrGeo.attributes.position;
    updaters.push(function (t, dt) {
      smooth += (target - smooth) * Math.min(1, dt * 3.6);
      mouseX += (mx - mouseX) * Math.min(1, dt * 3);
      mouseY += (my - mouseY) * Math.min(1, dt * 3);

      /* vida de la escena */
      nebula.rotation.z = t * 0.02;
      core.rotation.y = t * 0.16;
      core.rotation.x = Math.sin(t * 0.4) * 0.12;
      var pulse = 1 + Math.sin(t * 1.4) * 0.045;
      coreWire.scale.setScalar(pulse);

      for (var i = 0; i < shapes.length; i++) {
        var sh = shapes[i], b = sh.userData.base;
        sh.rotation.x = t * 0.22 + b.seed;
        sh.rotation.y = t * 0.18 + b.seed;
        sh.position.y = b.y + Math.sin(t * 0.7 + b.seed) * 1.6;
      }
      for (var r = 0; r < rings.length; r++) {
        rings[r].rotation.z = t * 0.12 * (r % 2 ? 1 : -1) + rings[r].userData.seed;
      }
      constel.rotation.y = t * 0.05;
      arrWire.rotation.y = -t * 0.3;
      arrWire.scale.setScalar(1 + Math.sin(t * 1.1) * 0.06);
      for (var d = 0; d < deco.length; d++) {
        var dm = deco[d];
        dm.rotation.x = t * 0.3 + dm.userData.seed;
        dm.rotation.z = t * 0.2 + dm.userData.seed;
        dm.position.y += Math.sin(t * 0.8 + dm.userData.seed) * 0.004;
      }

      /* terreno ondulante (CPU, malla ligera) */
      if (!isMobile || (t % 0.06 < 0.03)) {
        for (var v = 0; v < terrPos.count; v++) {
          var x = terrBase[v * 3], y = terrBase[v * 3 + 1];
          terrPos.array[v * 3 + 2] = Math.sin(x * 0.045 + t * 0.7) * 1.7 + Math.cos(y * 0.06 + t * 0.5) * 1.4;
        }
        terrPos.needsUpdate = true;
      }

      applyCamera(smooth);
      renderer.render(scene, camera);
    });
  }

  /* ===========================================================
     Boot
     =========================================================== */
  function boot() {
    safe(initCursor, "initCursor");
    safe(initReveals, "initReveals");
    safe(initSplitWords, "initSplitWords");
    safe(initChapterLabel, "initChapterLabel");
    safe(initSmoothAnchors, "initSmoothAnchors");
    safe(initDomParallax, "initDomParallax");
    safe(initScene, "initScene");
    startLoop();
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
