/* =========================================================
   CeramicOS — intro.js
   Factory preloader (about 4 s, first visit per session):
   clay slab -> press stamp -> glaze spray -> kiln + heat shimmer
   -> tiles into boxes -> truck passes -> tiles assemble the logo
   -> tile-flip curtain reveals the hero.
   Real loading %, Skip button, plays once per session,
   reduced motion = a simple logo fade.
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, root = document.documentElement;
  var el = document.getElementById('intro');
  if (!el) return;
  if (!root.classList.contains('intro-on')) { el.remove(); return; }

  var gsap = CO.gsap, rm = CO.rm;
  var $ = function (s) { return el.querySelector(s); };
  var inertList = ['#nav', '#main', '.footer', '#fab', '#drawer'].map(function (s) { return document.querySelector(s); }).filter(Boolean);
  var finished = false;

  function setInert(v) { inertList.forEach(function (n) { if (v) n.setAttribute('inert', ''); else n.removeAttribute('inert'); }); }
  setInert(true);

  function finish() {
    if (finished) return; finished = true;
    root.classList.remove('intro-on', 'intro-rm');
    el.remove();
    setInert(false);
    try { sessionStorage.setItem('co-intro', '1'); } catch (e) {}
    if (CO.lenis) CO.lenis.start();
    CO.resolveIntro();
    if (CO.ST) CO.ST.refresh();
  }
  setTimeout(function () { finish(); }, 15000);      // failsafe
  setTimeout(CO.resolveIntro, 17000);

  if (!gsap) { finish(); return; }

  /* ----- logo mark: 9 tile pieces cut from the real icon ----- */
  var asm = $('#logoAsm'), pieces = [];
  for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
    var p = document.createElement('i'); p.style.setProperty('--c', c); p.style.setProperty('--r', r);
    asm.appendChild(p); pieces.push(p);
  }

  /* ----- tile-wall curtain ----- */
  var wall = $('#introCurtain');
  var size = Math.max(110, Math.sqrt(innerWidth * innerHeight / 56));
  var cx = Math.max(4, Math.ceil(innerWidth / size)), cy = Math.max(3, Math.ceil(innerHeight / size));
  wall.style.setProperty('--cx', cx); wall.style.setProperty('--cy', cy);
  for (var i = 0; i < cx * cy; i++) wall.appendChild(document.createElement('i'));
  var tiles = [].slice.call(wall.children);
  gsap.set(tiles, { transformPerspective: 900 });

  function flipOut(fast) {
    gsap.to('.intro-stage,.intro-hud,.intro-skip', { opacity: 0, duration: fast ? 0.15 : 0.25, overwrite: 'auto' });
    gsap.to(tiles, {
      rotationY: 90, duration: fast ? 0.3 : 0.45, ease: 'power2.in',
      stagger: { each: fast ? 0.012 : 0.02, from: 'center', grid: [cx, cy] }, onComplete: finish
    });
    gsap.delayedCall(fast ? 0.1 : 0.15, CO.resolveIntro);
  }

  var skipBtn = $('#introSkip');
  skipBtn.focus({ preventScroll: true });

  /* ----- reduced motion: just the logo, faded in and out ----- */
  if (rm) {
    gsap.timeline({ onComplete: finish })
      .fromTo('.intro-stage', { opacity: 0 }, { opacity: 1, duration: 0.35 })
      .to('.intro-stage', { opacity: 0, duration: 0.3 }, '+=0.35')
      .to(tiles, { opacity: 0, duration: 0.25 }, '<');
    gsap.delayedCall(0.8, CO.resolveIntro);
    return;
  }

  /* ----- real loading progress ----- */
  var parts = { libs: true, fonts: false, load: document.readyState === 'complete', logo: false };
  var real = 25;
  function recompute() { real = (parts.libs ? 25 : 0) + (parts.fonts ? 25 : 0) + (parts.load ? 40 : 0) + (parts.logo ? 10 : 0); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { parts.fonts = true; recompute(); }); else parts.fonts = true;
  if (!parts.load) window.addEventListener('load', function () { parts.load = true; recompute(); });
  var img = new Image(); img.onload = img.onerror = function () { parts.logo = true; recompute(); }; img.src = 'assets/icon.png';
  setTimeout(function () { parts = { libs: true, fonts: true, load: true, logo: true }; recompute(); }, 7000);
  recompute();

  /* ----- timeline ----- */
  var HOLD = 3.3;                       // the animation waits here until loading really finishes
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  tl.timeScale(1.08);

  gsap.set('#introTruck', { x: -190 });
  gsap.set('#nozzle', { opacity: 0, x: 110 });
  gsap.set('.bx', { opacity: 0 });
  gsap.set('#fin rect', { opacity: 0, x: 520, y: 232 });
  gsap.set(pieces, { opacity: 0 });
  gsap.set('#introWord', { opacity: 0 });

  // 1. clay slab slides in
  tl.fromTo('#slab', { x: -300 }, { x: 0, duration: 0.55 }, 0);
  // 2. press stamps it
  tl.to('#press', { y: 106, duration: 0.15, ease: 'power3.in' }, 0.6)
    .to('#slabBody', { scaleY: 0.88, transformOrigin: '50% 100%', duration: 0.06 }, 0.75)
    .to('#tilePat', { opacity: 1, duration: 0.08 }, 0.75)
    .fromTo('#dust circle', { scale: 0.2, opacity: 0.8 }, { scale: 2.4, opacity: 0, y: -10, x: function (i) { return i % 2 ? 12 : -12; }, duration: 0.45 }, 0.77)
    .to('#slabBody', { scaleY: 1, duration: 0.15 }, 0.82)
    .to('#press', { y: 0, duration: 0.25 }, 0.82);
  // 3. glaze sprays across
  tl.to('#nozzle', { opacity: 1, duration: 0.1 }, 1.0)
    .to('#nozzle', { x: 250, duration: 0.55, ease: 'none' }, 1.05)
    .fromTo('#spray .sp', { y: 0, opacity: 0 }, { y: 132, opacity: 1, duration: 0.28, ease: 'power1.in', stagger: 0.04, repeat: 1 }, 1.05)
    .to('#glazeClip', { attr: { width: 140 }, duration: 0.55, ease: 'none' }, 1.05)
    .to('#nozzle', { opacity: 0, duration: 0.1 }, 1.62)
    .fromTo('#slabShine', { opacity: 0 }, { opacity: 0.5, duration: 0.2 }, 1.58);
  // 4. kiln glows, heat rises, the tile goes in
  tl.to('#kilnGlow', { opacity: 1, duration: 0.45 }, 1.55)
    .to('#heat', { opacity: 1, duration: 0.3 }, 1.65)
    .to('#slab', { x: 235, scale: 0.74, svgOrigin: '180 298', duration: 0.55, ease: 'power2.inOut' }, 1.7)
    .to('#slab', { opacity: 0, duration: 0.1 }, 2.2)
    .fromTo('#kilnGlow', { scale: 1 }, { scale: 1.04, svgOrigin: '415 318', duration: 0.15, yoyo: true, repeat: 1 }, 2.2);
  // 5. finished tiles stack into boxes
  tl.to('.bx', { opacity: 1, duration: 0.01, stagger: 0.12 }, 2.2)
    .from('.bx', { scale: 0, transformOrigin: '50% 100%', duration: 0.3, ease: 'back.out(2)', stagger: 0.12 }, 2.2);
  [[2.28, 596, 262], [2.4, 680, 262], [2.52, 638, 210]].forEach(function (f, i) {
    var t = $('#fin').children[i];
    tl.set(t, { opacity: 1, x: 520, y: 232 }, f[0])
      .to(t, { x: f[1], duration: 0.3, ease: 'power1.inOut' }, f[0])
      .to(t, { y: f[2], duration: 0.3, ease: 'power2.in' }, f[0])
      .to(t, { opacity: 0, duration: 0.05 }, f[0] + 0.3);
  });
  // 6. a truck passes
  tl.to('#introTruck', { x: 980, duration: 0.7, ease: 'none' }, 2.5)
    .to('.bx', { opacity: 0, duration: 0.15, stagger: 0.05 }, 2.78)
    .to('.factory', { opacity: 0, duration: 0.25 }, 3.0);
  // 7. tiles fly together into the logo mark
  pieces.forEach(function (p, i) {
    tl.fromTo(p, { x: rand(-420, 420), y: rand(-260, 260), rotation: rand(-160, 160), scale: 0.3, opacity: 0 },
      { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, 2.85 + i * 0.03);
  });
  tl.to('#introWord', { opacity: 1, y: 0, duration: 0.3 }, 3.1);
  // 8. curtain
  tl.addLabel('hold', HOLD);
  tl.to('.intro-hud', { opacity: 0, duration: 0.2 }, HOLD + 0.1)
    .to('.intro-stage', { opacity: 0, duration: 0.25 }, HOLD + 0.25)
    .to(tiles, { rotationY: 90, duration: 0.45, ease: 'power2.in', stagger: { each: 0.02, from: 'center', grid: [cx, cy] } }, HOLD + 0.3)
    .call(CO.resolveIntro, null, HOLD + 0.45)
    .call(finish, null, '>');
  gsap.set('.intro-stage', { opacity: 1 });
  CO.introTL = tl;                       // test hook: lets the browser tests seek to exact frames

  /* ----- counter + hold-for-loading ----- */
  var pctEl = $('#introPct'), barEl = $('#introBar'), shown = 0;
  gsap.ticker.add(function tick() {
    if (finished) { gsap.ticker.remove(tick); return; }
    var t = tl.time();
    if (!skipped && !tl.paused() && t >= HOLD && real < 100) tl.pause();          // wait for the real load to finish
    else if (!skipped && tl.paused() && real >= 100) tl.play();
    var target = Math.min(real, Math.min(100, t / HOLD * 100));
    shown += (target - shown) * 0.25; if (Math.abs(target - shown) < 0.4) shown = target;
    pctEl.textContent = Math.round(shown);
    barEl.style.transform = 'scaleX(' + (shown / 100) + ')';
  });

  /* ----- skip ----- */
  var skipped = false;
  function skip() {
    if (skipped || finished) return; skipped = true;
    tl.kill();
    flipOut(true);
  }
  skipBtn.addEventListener('click', skip);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') skip(); });
})();
