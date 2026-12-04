/* =========================================================
   CeramicOS — hero.js
   Section 1.
   entrance: headline unmasks line by line; 3D tiles settle in
   scroll:   camera dollies through the tile cloud
   hover:    tiles tilt toward the cursor; drag spins the cluster
   background: Three.js glazed tiles + kiln embers + dust on capable
   desktops. Everyone else (phones, low-end, no WebGL, reduced
   motion) gets CSS 3D tiles and CSS embers.
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, $ = CO.$, $$ = CO.$$, gsap = CO.gsap, ST = CO.ST, rm = CO.rm, fine = CO.fine;
  var root = document.documentElement;
  var hero = $('#top'), canvas = $('#heroGL'), tilesWrap = $('#heroTiles');
  if (!hero) return;

  var scrollP = 0;                    // 0..1 while the hero scrolls away

  /* ---------- shared: headline + fades + scroll fade ---------- */
  function textIn() {
    root.classList.add('hero-ready');
    if (rm || !gsap) return;
    gsap.fromTo('#heroTitle .ln i', { yPercent: 112, skewY: 5 }, { yPercent: 0, skewY: 0, duration: 1.1, ease: 'expo.out', stagger: 0.14 });
    gsap.fromTo('[data-hero-fade]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.45 });
  }
  if (!rm && gsap && ST) {
    gsap.to('.hero-content', { y: -50, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom top', scrub: true } });
    gsap.to('.grid-pattern', { y: 120, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    ST.create({ trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: function (s) { scrollP = s.progress; } });
  }

  /* ---------- CSS 3D fallback (phones, low-end, no WebGL, reduced motion) ---------- */
  function cssMode() {
    root.classList.remove('has3d');
    var tiles = $$('.htile');
    tiles.forEach(function (t) {
      if ($('.asm', t)) return;
      var glare = $('.glare', t);
      var asm = document.createElement('div'); asm.className = 'asm'; asm.style.cssText = 'position:absolute;inset:0';
      var tilt = document.createElement('div'); tilt.className = 'tilt';
      tilt.appendChild(glare); asm.appendChild(tilt); t.appendChild(asm);
    });
    tilesWrap.style.opacity = 1;
    if (rm || !gsap) return;

    var rnd = function (s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
    CO.introDone.then(function () {
      tiles.forEach(function (t, i) {
        var a = rnd(i + 1) * Math.PI * 2, d = 260 + rnd(i + 9) * 260;
        gsap.fromTo($('.asm', t), { opacity: 0, x: Math.cos(a) * d, y: Math.sin(a) * d, z: -300, rotation: rnd(i + 3) * 180 - 90, scale: 0.3 },
          { opacity: 1, x: 0, y: 0, z: 0, rotation: 0, scale: 1, duration: 1.5, delay: 0.25 + i * 0.1, ease: 'back.out(1.35)' });
      });
    });
    // scroll: tiles drift apart at different speeds (lighter on phones)
    var k = CO.lite ? 0.5 : 1;
    tiles.forEach(function (t, i) {
      var depth = parseFloat(t.dataset.depth);
      gsap.to(t, { y: depth * 190 * k, x: (i % 2 ? 1 : -1) * depth * 46 * k, rotation: (i % 2 ? 1 : -1) * depth * 8 * k, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
    // hover: tiles tilt toward the cursor, glare follows
    if (!fine) return;
    var qs = tiles.map(function (t) {
      var tilt = $('.tilt', t);
      gsap.set(tilt, { transformPerspective: 800 });
      return { t: t, tilt: tilt, glare: $('.glare', t), rx: gsap.quickTo(tilt, 'rotationX', { duration: 0.5, ease: 'power3' }), ry: gsap.quickTo(tilt, 'rotationY', { duration: 0.5, ease: 'power3' }) };
    });
    hero.addEventListener('pointermove', function (e) {
      qs.forEach(function (o) {
        var r = o.t.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / 500, dy = (e.clientY - (r.top + r.height / 2)) / 500;
        var near = e.target.closest && e.target.closest('.htile') === o.t;
        var m = near ? 38 : 16;
        o.ry(Math.max(-1, Math.min(1, dx)) * m); o.rx(-Math.max(-1, Math.min(1, dy)) * m);
        if (near) { o.tilt.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%'); o.tilt.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%'); }
      });
    });
    hero.addEventListener('pointerleave', function () { qs.forEach(function (o) { o.rx(0); o.ry(0); }); });
    qs.forEach(function (o) {
      o.t.addEventListener('pointerenter', function () { o.glare.style.opacity = 1; });
      o.t.addEventListener('pointerleave', function () { o.glare.style.opacity = 0; });
    });
  }

  /* ---------- decide the mode ---------- */
  function webglOK() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  var wantGL = !rm && !CO.lite && gsap && ST && webglOK();

  if (!wantGL) {
    cssMode();
    CO.introDone.then(textIn);
    return;
  }

  // 3D mode: tiles stay hidden until the scene is ready; if it never gets ready we fall back.
  root.classList.add('has3d');
  CO.introDone.then(function () {
    textIn();
    var go = function () { start3D().catch(function (err) { console.warn('[CeramicOS] 3D hero unavailable, using CSS tiles.', err); cssMode(); }); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1200 }); else setTimeout(go, 200);
  });

  /* =========================================================
     Three.js scene
     ========================================================= */
  var state = null;          // set once the scene exists, for fallback / disposal

  async function start3D() {
    var THREE;
    try { THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'); }
    catch (e) { THREE = await import('../vendor/three.module.min.js'); }

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
    var BASE_Z = 15;
    camera.position.set(0, 0, BASE_Z);
    var group = new THREE.Group(); scene.add(group);
    var disposables = [];
    var track = function (o) { disposables.push(o); return o; };

    /* ----- studio environment so the glaze has something to reflect ----- */
    (function env() {
      var es = new THREE.Scene();
      es.add(new THREE.Mesh(new THREE.BoxGeometry(34, 34, 34), new THREE.MeshBasicMaterial({ color: 0x172626, side: THREE.BackSide })));
      var panel = function (w, h, x, y, z, ry, hex, k) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
        m.position.set(x, y, z); m.rotation.y = ry; es.add(m);
      };
      panel(14, 7, -11, 6, 9, 0.7, 0xffffff, 7); panel(8, 12, 13, 1, 7, -0.9, 0xffd9b0, 6); panel(18, 3, 0, 13, 0, 0, 0xcff5ee, 5); panel(10, 5, 0, -9, 10, 0, 0x9fe8de, 2.5);
      var pm = new THREE.PMREMGenerator(renderer);
      var rt = pm.fromScene(es, 0.03); pm.dispose();
      scene.environment = rt.texture; track(rt);
    })();

    /* ----- procedural tile faces ----- */
    var tex = function (draw) {
      var c = document.createElement('canvas'); c.width = c.height = 512;
      draw(c.getContext('2d'), 512);
      var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; track(t); return t;
    };
    var R = Math.random;
    var faces = [
      tex(function (g, s) { var gr = g.createLinearGradient(0, 0, s, s); gr.addColorStop(0, '#2fe0cc'); gr.addColorStop(.55, '#00806f'); gr.addColorStop(1, '#05403a'); g.fillStyle = gr; g.fillRect(0, 0, s, s); var rg = g.createRadialGradient(s * .3, s * .25, 10, s * .3, s * .25, s * .7); rg.addColorStop(0, 'rgba(255,255,255,.28)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, s, s); }),
      tex(function (g, s) { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, s, s); for (var i = 0; i < 16; i++) { g.strokeStyle = '#6f7b7b'; g.globalAlpha = .06 + R() * .22; g.lineWidth = .6 + R() * 2.4; g.beginPath(); var x = R() * s, y = 0; g.moveTo(x, y); for (var k = 0; k < 7; k++) { x += (R() - .5) * s * .35; y += s / 7; g.quadraticCurveTo(x + (R() - .5) * 70, y - s / 14, x, y); } g.stroke(); } g.globalAlpha = 1; }),
      tex(function (g, s) { g.fillStyle = '#efe7d6'; g.fillRect(0, 0, s, s); g.strokeStyle = '#0a9c8c'; g.lineWidth = 6; var n = 4, st = s / n; for (var i = 0; i <= n; i++) for (var j = 0; j <= n; j++) { g.beginPath(); g.moveTo(i * st, j * st - st / 2); g.lineTo(i * st + st / 2, j * st); g.lineTo(i * st, j * st + st / 2); g.lineTo(i * st - st / 2, j * st); g.closePath(); g.stroke(); } g.fillStyle = '#0a9c8c'; for (i = 0; i < n; i++) for (j = 0; j < n; j++) { g.beginPath(); g.arc(i * st + st / 2, j * st + st / 2, 11, 0, 7); g.fill(); } }),
      tex(function (g, s) { var gr = g.createLinearGradient(0, 0, s, s); gr.addColorStop(0, '#e08a60'); gr.addColorStop(1, '#b4522d'); g.fillStyle = gr; g.fillRect(0, 0, s, s); for (var i = 0; i < 900; i++) { g.fillStyle = 'rgba(0,0,0,' + R() * .07 + ')'; g.fillRect(R() * s, R() * s, 2, 2); } }),
      tex(function (g, s) { g.fillStyle = '#18211f'; g.fillRect(0, 0, s, s); for (var i = 0; i < 1400; i++) { g.fillStyle = 'rgba(255,255,255,' + R() * .1 + ')'; g.fillRect(R() * s, R() * s, 1 + R() * 2, 1 + R() * 2); } g.strokeStyle = 'rgba(47,224,204,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, s * .7); g.bezierCurveTo(s * .3, s * .5, s * .6, s * .9, s, s * .6); g.stroke(); }),
      tex(function (g, s) { var gr = g.createLinearGradient(0, s, s, 0); gr.addColorStop(0, '#0a9c8c'); gr.addColorStop(1, '#9ff3e6'); g.fillStyle = gr; g.fillRect(0, 0, s, s); })
    ];
    var mats = faces.map(function (m, i) {
      return track(new THREE.MeshPhysicalMaterial({ map: m, roughness: i === 3 ? 0.5 : 0.22, metalness: 0, clearcoat: i === 3 ? 0.3 : 1, clearcoatRoughness: 0.06, emissive: 0x0a9c8c, emissiveIntensity: 0 }));
    });

    var geoCache = {};
    function tileGeo(w, h, d) {
      var key = w + 'x' + h; if (geoCache[key]) return geoCache[key];
      var r = Math.min(w, h) * 0.08, x = -w / 2, y = -h / 2, s = new THREE.Shape();
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      var g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 6 });
      g.translate(0, 0, -d / 2);
      var p = g.attributes.position, uv = g.attributes.uv;
      for (var i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
      uv.needsUpdate = true; track(g); geoCache[key] = g; return g;
    }

    //          w    h     x     y     z   mat  rotZ
    var SPEC = [[2.2, 2.2, 0.4, 0.2, 0, 0, 0.08], [1.4, 2.8, -1.9, 0.9, -0.6, 1, -0.1], [1.6, 1.6, 2.5, 1.5, -0.3, 2, 0.22],
      [1.2, 2.4, 2.9, -1.4, 0.4, 3, -0.18], [1.8, 1.8, -1.3, -1.6, 0.6, 4, 0.12], [1.0, 1.0, 0.9, 2.1, -0.8, 5, -0.3],
      [1.3, 1.3, -3.2, -0.2, -1.2, 1, 0.2], [0.9, 1.8, 0.2, -2.4, 0.2, 0, 0.05], [1.1, 1.1, 1.9, -0.1, 1.1, 2, -0.25],
      [0.8, 0.8, -0.5, 1.6, 1.2, 3, 0.35], [1.5, 1.5, -2.6, 2.3, -1.5, 4, -0.15]];
    var meshes = SPEC.map(function (s, i) {
      var m = new THREE.Mesh(tileGeo(s[0], s[1], 0.16), mats[s[5]]);
      m.userData = { bx: s[2], by: s[3], bz: s[4], rz: s[6], ph: R() * 6.28, sp: 0.5 + R() * 0.6, fz: 0.4 + R() * 0.8, enter: 0, h: 0, hTarget: 0 };
      m.scale.setScalar(0.001);
      group.add(m); return m;
    });

    /* ----- lights ----- */
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1d3a36, 0.35));
    var key = new THREE.DirectionalLight(0xffe2c4, 1.5); key.position.set(4, 5, 7); scene.add(key);
    var rim = new THREE.DirectionalLight(0x6ff5e6, 1.1); rim.position.set(-6, 2, -3); scene.add(rim);
    var glow = new THREE.PointLight(0xb5fff2, 28, 18, 2); glow.position.set(0, 0, 5); scene.add(glow);

    /* ----- embers and dust ----- */
    var sprite = (function () {
      var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
      var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var t = new THREE.CanvasTexture(c); track(t); return t;
    })();
    function cloud(n, size, colors, ySpeed, spread) {
      var pos = new Float32Array(n * 3), col = new Float32Array(n * 3), meta = [];
      for (var i = 0; i < n; i++) {
        pos[i * 3] = (R() - .5) * spread[0]; pos[i * 3 + 1] = (R() - .5) * spread[1]; pos[i * 3 + 2] = (R() - .5) * spread[2] - 1;
        var c = new THREE.Color(colors[(R() * colors.length) | 0]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        meta.push({ v: ySpeed * (0.4 + R() * 1.2), ph: R() * 6.28 });
      }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      var m = new THREE.PointsMaterial({ size: size, map: sprite, transparent: true, depthWrite: false, vertexColors: true, sizeAttenuation: true });
      var p = new THREE.Points(g, m); p.userData = { meta: meta, spread: spread }; scene.add(p); track(g); track(m); return p;
    }
    var embers = cloud(110, 0.2, [0xffb347, 0xff7a2f, 0xd0663f, 0xffd98a], 0.9, [20, 11, 8]);
    var dust = cloud(170, 0.075, [0xffffff, 0xcff5ee, 0xfff1dd], 0.12, [22, 12, 10]);
    function drift(p, t, dt) {
      var a = p.geometry.attributes.position, m = p.userData.meta, half = p.userData.spread[1] / 2;
      for (var i = 0; i < m.length; i++) {
        var y = a.getY(i) + m[i].v * dt; if (y > half) y = -half;
        a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * 0.6 + m[i].ph) * 0.004);
      }
      a.needsUpdate = true;
    }

    function theme() {
      var dark = root.getAttribute('data-theme') === 'dark';
      embers.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; embers.material.opacity = dark ? 0.95 : 0.7;
      dust.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; dust.material.opacity = dark ? 0.4 : 0.55;
      dust.material.color.set(dark ? 0xffffff : 0x0a9c8c);
      embers.material.needsUpdate = dust.material.needsUpdate = true;
      renderer.toneMappingExposure = dark ? 1.05 : 0.95;
      scene.environmentIntensity = dark ? 0.9 : 1.15;
      glow.intensity = dark ? 22 : 9;
    }
    theme();
    var mo = new MutationObserver(theme); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    /* ----- sizing ----- */
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      var w = hero.clientWidth, h = hero.clientHeight;
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      var vh = 2 * Math.tan(camera.fov * Math.PI / 360) * BASE_Z, vw = vh * camera.aspect;
      var s = Math.min(1, vw / 15) * 0.8;                  // keep the cluster clear of the headline
      group.scale.setScalar(s);
      group.position.x = vw * (camera.aspect > 1.3 ? 0.27 : 0.05);
      group.position.y = camera.aspect > 1.3 ? 0 : vh * 0.18;
    }
    var ro = new ResizeObserver(resize); ro.observe(hero); resize();

    /* ----- pointer: hover tilt, spotlight, drag to spin ----- */
    var ptr = { x: 0, y: 0, inside: false }, ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
    var dragging = false, lastX = 0, dragRot = 0, dragVel = 0, lastActive = performance.now();
    var wake = function () { lastActive = performance.now(); };
    canvas.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.y = -(((e.clientY - r.top) / r.height) * 2 - 1); ptr.inside = true;
      if (dragging) { var dx = e.clientX - lastX; lastX = e.clientX; dragVel = dx * 0.012; dragRot += dragVel; }
      wake();
    });
    canvas.addEventListener('pointerleave', function () { ptr.inside = false; });
    canvas.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); wake(); });
    var up = function () { dragging = false; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

    /* ----- loop ----- */
    var visible = true, raf = 0, time = 0, last = performance.now(), entering = true, frames = 0, slow = 0, stage = 0, cssFell = false;
    var full = /fx=full/.test(location.search);

    function update(dt) {
      time += dt;
      var lerp = function (a, b, k) { return a + (b - a) * k; };
      // hover pick (only while the pointer is over the canvas)
      var hit = null;
      if (ptr.inside && !dragging) { v2.set(ptr.x, ptr.y); ray.setFromCamera(v2, camera); var hits = ray.intersectObjects(meshes, false); if (hits.length) hit = hits[0].object; }
      meshes.forEach(function (m) {
        var u = m.userData;
        u.h = lerp(u.h, m === hit ? 1 : 0, 0.12);
        var bob = Math.sin(time * u.sp + u.ph) * 0.12;
        var spread = 1 + scrollP * 1.3;
        m.position.set(u.bx * spread, u.by * (1 + scrollP * 1.1) + bob, u.bz + scrollP * u.fz * 5 + u.h * 0.55 - (1 - u.enter) * 10);
        m.rotation.set(Math.sin(time * 0.4 + u.ph) * 0.07 - ptr.y * 0.45 * u.h + (1 - u.enter) * 2.2,
          Math.cos(time * 0.35 + u.ph) * 0.09 + ptr.x * 0.45 * u.h, u.rz + Math.sin(time * 0.3 + u.ph) * 0.04);
        m.scale.setScalar(Math.max(0.001, u.enter) * (1 + u.h * 0.07));
        m.material.emissiveIntensity = 0;
      });
      if (hit) hit.material.emissiveIntensity = 0.12;
      // drag inertia, then spring back to the composed pose
      if (!dragging) { dragRot += dragVel; dragVel *= 0.93; dragRot *= 0.985; }
      group.rotation.y = lerp(group.rotation.y, ptr.x * 0.28 + dragRot, 0.07);
      group.rotation.x = lerp(group.rotation.x, -ptr.y * 0.16 + scrollP * 0.3, 0.07);
      camera.position.z = BASE_Z - scrollP * 7;
      // cursor light
      glow.position.set(group.position.x + ptr.x * 5, ptr.y * 3.5, 5);
      drift(embers, time, dt); drift(dust, time, dt);
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var active = dragging || entering || now - lastActive < 1800 || Math.abs(CO.scrollVelocity) > 0.05;
      var interval = active ? 14 : 32;                      // 60 fps while interacting, 30 fps when idle
      var dt = now - last; if (dt < interval - 1) return; last = now;
      update(Math.min(dt, 80) / 1000);
      renderer.render(scene, camera);
      // adaptive quality: drop pixel ratio once, then fall back to CSS tiles
      if (++frames > 40 && !full) {
        slow += dt > 45 ? 1 : 0;
        if (frames % 90 === 0) {
          if (slow > 54) {
            if (stage === 0 && dpr > 1) { dpr = 1; resize(); stage = 1; } else if (!cssFell) { cssFell = true; dispose(); cssMode(); return; }
          }
          slow = 0;
        }
      }
    }
    var dead = false;                                   // set once the scene is disposed so nothing can restart the loop
    function start() { if (!dead && !raf && visible && !document.hidden && !CO.paused) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    window.addEventListener('co:pause', function () { if (dead) return; if (CO.paused) { stop(); update(0); renderer.render(scene, camera); } else start(); });
    if (ST) ST.addEventListener('scrollEnd', wake);

    function dispose() {
      dead = true; stop(); ro.disconnect(); mo.disconnect();
      disposables.forEach(function (d) { try { d.dispose(); } catch (e) {} });
      renderer.dispose(); renderer.forceContextLoss();
    }

    // entrance: tiles settle from depth, one by one
    root.classList.add('has3d-ready');
    canvas.classList.add('on');
    meshes.forEach(function (m, i) { gsap.to(m.userData, { enter: 1, duration: 1.5, delay: 0.1 + i * 0.09, ease: 'back.out(1.25)' }); });
    gsap.delayedCall(0.1 + meshes.length * 0.09 + 1.6, function () { entering = false; });
    // snapshot() is a test hook: renders one frame and returns it as a PNG data URL
    state = { dispose: dispose, snapshot: function () { update(0); renderer.render(scene, camera); return canvas.toDataURL('image/png'); } };
    CO.hero3d = state;
    start();
  }
})();
