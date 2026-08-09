/* =============================================================
   VELMAR — "La costa al atardecer"
   Escena Three.js persistente: carretera de costa, sol poniente,
   túnel de arcos y llegada nocturna. El scroll conduce la cámara.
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

  /* Un único bucle rAF para toda la página. */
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
     Cursor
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
     Reveals + red de seguridad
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
     Split de titulares (conserva <br> y <em>)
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
     Indicador de capítulo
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
     Anclas suaves nativas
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
     Micro-parallax DOM con GSAP (degradable)
     =========================================================== */
  function initDomParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    var heroInner = $(".hero-inner");
    if (heroInner) {
      gsap.to(heroInner, {
        yPercent: -28, opacity: 0, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 35%", scrub: true }
      });
    }
    $$(".block, .step").forEach(function (el) {
      gsap.fromTo(el, { y: 36 }, {
        y: -36, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });
  }

  /* ===========================================================
     LA ESCENA — la costa al atardecer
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
    scene.background = new THREE.Color(0x241409);
    scene.fog = new THREE.FogExp2(0x241409, 0.0105);

    var camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 460);
    camera.position.set(0, 3.2, 58);

    var COL = {
      gold: new THREE.Color(0xc9995c),
      leather: new THREE.Color(0x9a6b3c),
      spark: new THREE.Color(0xe57e50),
      ivory: new THREE.Color(0xf1e7d6),
      bronze: new THREE.Color(0x5a4326)
    };

    function glowTexture(rgb) {
      var c = document.createElement("canvas");
      c.width = c.height = 128;
      var ctx = c.getContext("2d");
      var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(" + rgb + ",0.9)");
      g.addColorStop(0.35, "rgba(" + rgb + ",0.3)");
      g.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    }
    function glowSprite(rgb, scale, opacity) {
      var mat = new THREE.SpriteMaterial({
        map: glowTexture(rgb), blending: THREE.AdditiveBlending,
        transparent: true, depthWrite: false, fog: false
      });
      if (opacity != null) mat.opacity = opacity;
      var s = new THREE.Sprite(mat);
      s.scale.set(scale, scale, 1);
      return s;
    }

    /* --- 1. El mar: plano ondulado en bronce --- */
    var seaSegX = isMobile ? 44 : 76, seaSegY = isMobile ? 26 : 42;
    var seaGeo = new THREE.PlaneGeometry(520, 400, seaSegX, seaSegY);
    var sea = new THREE.Mesh(
      seaGeo,
      new THREE.MeshBasicMaterial({ color: 0x5a4326, wireframe: true, transparent: true, opacity: 0.16 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -7, -130);
    scene.add(sea);
    var seaBase = seaGeo.attributes.position.array.slice();
    var seaPos = seaGeo.attributes.position;

    /* --- 2. El sol poniente + su reflejo en el agua --- */
    var sun = new THREE.Group();
    var sunHalo = glowSprite("229,126,80", 240, 0.9);  // halo coral amplio
    var sunDisc = glowSprite("240,190,120", 72, 0.95); // disco champán
    sun.add(sunHalo, sunDisc);
    sun.position.set(0, 12, -335);
    scene.add(sun);
    var sunPath = glowSprite("229,126,80", 1, 0.3);    // columna de reflejo
    sunPath.scale.set(14, 95, 1);
    sunPath.position.set(0, -30, -330);
    scene.add(sunPath);

    /* --- 3. La carretera: línea discontinua central + arcenes --- */
    var roadGroup = new THREE.Group();
    var dashGeo = new THREE.BoxGeometry(0.16, 0.02, 2.0);
    var dashMat = new THREE.MeshBasicMaterial({ color: 0xc9995c, transparent: true, opacity: 0.32 });
    for (var d = 0; d < 56; d++) {
      var dash = new THREE.Mesh(dashGeo, dashMat);
      dash.position.set(0, -3.2, 48 - d * 6);
      roadGroup.add(dash);
    }
    var edgeGeo = new THREE.BoxGeometry(0.06, 0.01, 340);
    var edgeMat = new THREE.MeshBasicMaterial({ color: 0xf1e7d6, transparent: true, opacity: 0.12 });
    var edgeL = new THREE.Mesh(edgeGeo, edgeMat); edgeL.position.set(-3.7, -3.3, -110);
    var edgeR = new THREE.Mesh(edgeGeo, edgeMat); edgeR.position.set(3.7, -3.3, -110);
    roadGroup.add(edgeL, edgeR);
    scene.add(roadGroup);

    /* --- 4. El túnel: arcos elípticos champán --- */
    var arches = [];
    var ARCH_N = 15;
    for (var r = 0; r < ARCH_N; r++) {
      var arch = new THREE.Mesh(
        new THREE.TorusGeometry(7.6, 0.055, 6, 64),
        new THREE.MeshBasicMaterial({
          color: (r % 3 === 0) ? 0xf1e7d6 : 0xc9995c,
          transparent: true, opacity: 0.3 + (r / ARCH_N) * 0.32,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      arch.scale.set(1.8, 1.05, 1);
      arch.position.set(0, 1.3, -100 - r * 6.6);
      arch.userData.seed = r;
      arches.push(arch);
      scene.add(arch);
    }

    /* --- 5. La ruta en el mapa: curva de costa + hitos --- */
    var routeGroup = new THREE.Group();
    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-17, 0, -206),
      new THREE.Vector3(-6, 2.2, -216),
      new THREE.Vector3(6, 0.4, -224),
      new THREE.Vector3(13, 3, -234),
      new THREE.Vector3(-1, 1.2, -244)
    ]);
    var routeTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 70, 0.07, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xe57e50, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    routeGroup.add(routeTube);
    [0, 0.33, 0.66, 1].forEach(function (u) {
      var p = curve.getPoint(u);
      var hito = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xc9995c })
      );
      hito.position.copy(p);
      routeGroup.add(hito);
      var g = glowSprite("201,153,92", 4.5, 0.5);
      g.position.copy(p);
      routeGroup.add(g);
    });
    scene.add(routeGroup);

    /* --- 6. Estrellas cálidas que van saliendo --- */
    var starN = isMobile ? 360 : 850;
    var starPos = new Float32Array(starN * 3);
    for (var s = 0; s < starN; s++) {
      starPos[s * 3] = (Math.random() - 0.5) * 340;
      starPos[s * 3 + 1] = 8 + Math.random() * 70;
      starPos[s * 3 + 2] = -70 - Math.random() * 270;
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    var stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xf1e7d6, size: 0.55, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    }));
    scene.add(stars);

    /* --- 7. La luna de la llegada --- */
    var moon = new THREE.Group();
    var moonHalo = glowSprite("222,214,198", 40, 0.55);
    var moonDisc = glowSprite("241,231,214", 14, 0.9);
    moon.add(moonHalo, moonDisc);
    moon.position.set(16, 34, -305);
    scene.add(moon);

    /* --- 8. Decoración: 6 diamantes de coñac flotando --- */
    var deco = [];
    var decoSpots = [[-18, 6, -30], [20, 4, -55], [-15, 7, -150], [17, 5, -170], [-14, 8, -215], [12, 6, -248]];
    decoSpots.forEach(function (p, idx) {
      var dm = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.0, 0),
        new THREE.MeshBasicMaterial({ color: idx % 2 ? 0xc9995c : 0x9a6b3c, wireframe: true, transparent: true, opacity: 0.5 })
      );
      dm.position.set(p[0], p[1], p[2]);
      dm.userData.seed = idx * 2.3;
      deco.push(dm);
      scene.add(dm);
    });

    /* --- Fotogramas de cámara + color del cielo --- */
    var KEYS = [
      { p: 0.00, pos: [0, 3.2, 58],   look: [0, 3, -80],     fov: 56, sky: 0x241409 },
      { p: 0.12, pos: [-2, 2.8, 30],  look: [2, 2, -50],     fov: 59, sky: 0x211208 },
      { p: 0.27, pos: [7, 3.2, -18],  look: [-4, 1, -70],    fov: 62, sky: 0x1d1008 },
      { p: 0.44, pos: [0, 1.6, -90],  look: [0, 1.2, -140],  fov: 65, sky: 0x170c06 },
      { p: 0.58, pos: [0, 1.3, -146], look: [0, 1.2, -205],  fov: 73, sky: 0x120905 },
      { p: 0.70, pos: [-6, 5, -204],  look: [4, 0, -230],    fov: 60, sky: 0x0f0806 },
      { p: 0.84, pos: [5, 3, -238],   look: [-2, 1.5, -262], fov: 56, sky: 0x0b0706 },
      { p: 1.00, pos: [0, 2.4, -252], look: [3, 5, -280],    fov: 52, sky: 0x080505 }
    ];

    function smoothstep(t) { return t * t * (3 - 2 * t); }
    var v3a = new THREE.Vector3(), v3b = new THREE.Vector3(), lookV = new THREE.Vector3();
    var skyA = new THREE.Color(), skyB = new THREE.Color();

    function applyCamera(progress) {
      var k0 = KEYS[0], k1 = KEYS[KEYS.length - 1];
      for (var i = 0; i < KEYS.length - 1; i++) {
        if (progress >= KEYS[i].p && progress <= KEYS[i + 1].p) { k0 = KEYS[i]; k1 = KEYS[i + 1]; break; }
      }
      var span = (k1.p - k0.p) || 1;
      var t = smoothstep(Math.min(Math.max((progress - k0.p) / span, 0), 1));

      v3a.set(k0.pos[0], k0.pos[1], k0.pos[2]).lerp(v3b.set(k1.pos[0], k1.pos[1], k1.pos[2]), t);
      camera.position.set(
        v3a.x + mouseX * (reduced ? 0.5 : 1.5),
        v3a.y + mouseY * (reduced ? 0.3 : 0.9),
        v3a.z
      );
      lookV.set(
        k0.look[0] + (k1.look[0] - k0.look[0]) * t,
        k0.look[1] + (k1.look[1] - k0.look[1]) * t,
        k0.look[2] + (k1.look[2] - k0.look[2]) * t
      );
      camera.lookAt(lookV);
      camera.rotation.z += mouseX * 0.012;

      var fov = k0.fov + (k1.fov - k0.fov) * t;
      if (Math.abs(fov - camera.fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }

      /* el cielo pasa del atardecer a la noche durante el viaje */
      skyA.setHex(k0.sky); skyB.setHex(k1.sky);
      skyA.lerp(skyB, t);
      scene.background.copy(skyA);
      scene.fog.color.copy(skyA);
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

    updaters.push(function (t, dt) {
      smooth += (target - smooth) * Math.min(1, dt * 3.6);
      mouseX += (mx - mouseX) * Math.min(1, dt * 3);
      mouseY += (my - mouseY) * Math.min(1, dt * 3);

      /* mar en calma: ondas lentas y bajas */
      if (!isMobile || (t % 0.06 < 0.03)) {
        for (var v = 0; v < seaPos.count; v++) {
          var x = seaBase[v * 3], y = seaBase[v * 3 + 1];
          seaPos.array[v * 3 + 2] = Math.sin(x * 0.04 + t * 0.5) * 1.1 + Math.cos(y * 0.05 + t * 0.35) * 0.9;
        }
        seaPos.needsUpdate = true;
      }

      /* el sol se pone y la luna sale con el avance del viaje */
      var nightT = Math.min(Math.max((smooth - 0.68) / 0.26, 0), 1);
      sunHalo.material.opacity = 0.9 * (1 - nightT * 0.75);
      sunDisc.material.opacity = 0.95 * (1 - nightT * 0.85);
      sunPath.material.opacity = 0.3 * (1 - nightT);
      sun.position.y = 12 - nightT * 14;                 // se hunde en el horizonte
      moonHalo.material.opacity = 0.55 * nightT;
      moonDisc.material.opacity = 0.9 * nightT;

      var breathe = 1 + Math.sin(t * 0.8) * 0.03;
      sun.scale.setScalar(breathe);
      moon.rotation.z = t * 0.02;

      for (var r = 0; r < arches.length; r++) {
        arches[r].rotation.z = Math.sin(t * 0.25 + arches[r].userData.seed) * 0.05;
      }
      routeGroup.rotation.y = Math.sin(t * 0.12) * 0.04;
      for (var d = 0; d < deco.length; d++) {
        var dm = deco[d];
        dm.rotation.x = t * 0.28 + dm.userData.seed;
        dm.rotation.z = t * 0.2 + dm.userData.seed;
        dm.position.y += Math.sin(t * 0.7 + dm.userData.seed) * 0.003;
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
