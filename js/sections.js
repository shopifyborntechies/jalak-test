/* =========================================================
   CeramicOS — sections.js
   Station 2 Platform overview (spray drying)
   Station 3 Why CeramicOS (pressing)
   Station 4 About us (drying)
   The hero is in hero.js, the problem section in problem.js.
   Every section has its own entrance / scroll / hover effect.
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, $ = CO.$, $$ = CO.$$, gsap = CO.gsap, ST = CO.ST, rm = CO.rm, fine = CO.fine;

  /* ================= STATION 2 · PLATFORM OVERVIEW (spray drying) =================
     entrance: droplets spray from a nozzle above and land as liquid blobs
     scroll:   hot air dries them, they harden into granules (the module
               nodes) while the whole orbit slowly turns
     hover:    a granule pops (burst ring), the rest dim, tooltip; click jumps */
  (function orbit() {
    var MODS = [
      { id: 'orders', icon: 'orders', label: 'Orders & Production', tip: 'Create orders and follow them through cutting, glazing, kiln and packing.' },
      { id: 'catalog', icon: 'tile', label: 'Catalog & Designs', tip: 'Every design with size, shade, batch, photos and live stock.' },
      { id: 'dashboard', icon: 'chart', label: 'Dashboard', tip: 'What needs attention today, plus sales and production charts.' },
      { id: 'team', icon: 'shield', label: 'Team & Security', tip: 'Roles, access areas and private customer details.' },
      { id: 'accounting', icon: 'invoice', label: 'Accounting & GST', tip: 'Invoices, ledger, bank reconciliation and GST reports.' },
      { id: 'crm', icon: 'users', label: 'CRM & Sales', tip: 'Leads, follow-ups, quotes and complaints in one place.' },
      { id: 'mobile', icon: 'phone', label: 'Mobile & Drivers', tip: 'Phone-first forms, driver links and QR scanning. No app.' },
      { id: 'inventory', icon: 'clay', label: 'Inventory', tip: 'Raw materials, low-stock alerts, suppliers and purchase orders.' },
      { id: 'logistics', icon: 'truck', label: 'Logistics', tip: 'Book shipments, track loading and follow the truck on a map.' }
    ];
    var ring = $('#orbitRing'), lines = $('#orbitLines'), orbitEl = $('#orbit'), core = $('#orbitCore');
    var R = 37, NS = 'http://www.w3.org/2000/svg';
    [R, 22].forEach(function (r) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 50); c.setAttribute('cy', 50); c.setAttribute('r', r); lines.appendChild(c); });
    var nodes = [], lns = [];
    MODS.forEach(function (m, i) {
      var ang = -Math.PI / 2 + i * (2 * Math.PI / MODS.length);
      var x = 50 + R * Math.cos(ang), y = 50 + R * Math.sin(ang);
      var a = document.createElement('a');
      a.className = 'node'; a.href = '#' + m.id; a.style.left = x + '%'; a.style.top = y + '%';
      a.setAttribute('aria-label', m.label + ' — ' + m.tip);
      a.innerHTML = '<span class="node-in"><span class="bubble"><svg class="ic"><use href="#i-' + m.icon + '"/></svg></span><span class="nlabel">' + m.label + '</span><span class="ntip' + (y < 50 ? ' below' : '') + '" role="tooltip">' + m.tip + '</span></span>';
      ring.appendChild(a); nodes.push({ el: a, x: x, y: y });
      var ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', 50); ln.setAttribute('y1', 50); ln.setAttribute('x2', x); ln.setAttribute('y2', y);
      lines.insertBefore(ln, lines.firstChild); lns.push(ln);
      var on = function () { orbitEl.classList.add('dimmed'); a.classList.add('hl'); };
      var off = function () { orbitEl.classList.remove('dimmed'); a.classList.remove('hl'); };
      a.addEventListener('pointerenter', on); a.addEventListener('pointerleave', off);
      a.addEventListener('focus', on); a.addEventListener('blur', off);
      a.addEventListener('pointerenter', function () { a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop'); });
    });
    if (rm || !gsap) return;

    var ins = nodes.map(function (n) { return $('.node-in', n.el); });
    var labels = ins.map(function (n) { return $('.nlabel', n); });
    var W = orbitEl.getBoundingClientRect().width || 600;
    gsap.set(core, { scale: 0 });
    gsap.set(ins, { opacity: 0, '--hard': 0 });
    gsap.set(labels, { opacity: 0 });
    lns.forEach(function (l) { l.style.strokeDasharray = 40; l.style.strokeDashoffset = 40; });

    // entrance: the nozzle sprays, droplets fall and land as liquid blobs
    CO.once(orbitEl, function () {
      var tl = gsap.timeline();
      tl.to(core, { scale: 1, duration: 0.7, ease: 'back.out(1.8)' });
      nodes.forEach(function (n, i) {
        var dx = (50 - n.x) / 100 * W, dy = (-16 - n.y) / 100 * W;   // start at the nozzle above the orbit
        tl.fromTo(ins[i], { x: dx, y: dy, scale: 0.22, opacity: 1 }, { x: 0, y: 0, scale: 1, duration: 0.95, ease: 'bounce.out' }, 0.5 + i * 0.17);
        tl.to(labels[i], { opacity: 1, duration: 0.4 }, 1.2 + i * 0.17);
        tl.to(lns[i], { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, 1.0 + i * 0.17);
      });
    }, '0px 0px -20% 0px');

    // scroll: hot air hardens the droplets into granules, the orbit turns
    gsap.to(ins, { '--hard': 1, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: '.orbit-wrap', start: 'top 78%', end: 'center 42%', scrub: 0.6 } });
    var tlr = gsap.timeline({ scrollTrigger: { trigger: '.orbit-wrap', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    tlr.to([ring, lines], { rotation: 140, ease: 'none' }, 0).to(ins, { rotation: -140, ease: 'none' }, 0);

    // hover: the whole orbit tilts a little toward the cursor (3D)
    if (fine) {
      gsap.set(orbitEl, { transformPerspective: 1100 });
      var rx = gsap.quickTo(orbitEl, 'rotationX', { duration: 0.7, ease: 'power3' }), ry = gsap.quickTo(orbitEl, 'rotationY', { duration: 0.7, ease: 'power3' });
      var wrap = $('.orbit-wrap');
      wrap.addEventListener('pointermove', function (e) { var r = wrap.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 12); });
      wrap.addEventListener('pointerleave', function () { rx(0); ry(0); });
    }
  })();

  /* ================= STATION 3 · WHY CERAMICOS (pressing) =================
     entrance: powder sits in the die over each card (granules hide the numbers)
     scroll:   a press plate comes down (scrubbed); on impact the powder
               compacts, the grid shakes and the numbers are stamped in
               (slot-machine roll); the plate lifts away
     hover:    cards press down into the surface in 3D, following the cursor */
  (function why() {
    var rolls = [];
    $$('.roll').forEach(function (r) {
      var val = r.dataset.roll, dec = parseInt(r.dataset.decimal || 0, 10);
      var str = String(val); if (dec) str = str.slice(0, -dec) + '.' + str.slice(-dec);
      r.setAttribute('role', 'text');
      var cols = [];
      str.split('').forEach(function (ch) {
        if (ch === '.') { var d = document.createElement('span'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'display:block;height:1.15em'; d.textContent = '.'; r.appendChild(d); return; }
        var col = document.createElement('span'); col.className = 'rcol'; col.setAttribute('aria-hidden', 'true');
        var h = ''; for (var k = 0; k < 30; k++) h += '<span>' + (k % 10) + '</span>';
        col.innerHTML = h; col.dataset.d = ch; r.appendChild(col); cols.push(col);
        if (gsap) gsap.set(col, { yPercent: rm ? -(20 + +ch) / 30 * 100 : 0 });
      });
      rolls.push(cols);
    });
    var rolled = false;
    function roll() {
      if (rolled || !gsap) return; rolled = true;
      rolls.forEach(function (cols) { cols.forEach(function (col, i) { gsap.to(col, { yPercent: -(20 + +col.dataset.d) / 30 * 100, duration: 1.8 + i * 0.4, ease: 'power4.out', delay: i * 0.1 }); }); });
    }
    if (rm || !gsap || !ST) return;

    var zone = $('#pressZone'), plate = $('#pressPlate'), grid = $('#statGrid'), cards = $$('[data-press-card]'), powders = $$('.powder');
    var stamped = false;
    function stamp() {
      stamped = true;
      gsap.to(powders, { scaleY: 0, duration: 0.3, ease: 'power3.out', stagger: 0.05 });
      gsap.fromTo(grid, { y: 0 }, { y: 4, duration: 0.05, repeat: 7, yoyo: true, ease: 'none', clearProps: 'y' });
      gsap.fromTo(cards, { scaleY: 0.95 }, { scaleY: 1, duration: 0.6, ease: 'elastic.out(1,.45)', stagger: 0.04 });
      roll();
    }
    var press = gsap.timeline({ scrollTrigger: { trigger: zone, start: 'top 82%', end: 'top 14%', scrub: 0.5, onUpdate: function (s) { if (s.progress >= 0.5 && !stamped) stamp(); } } });
    press.fromTo(plate, { y: -90, opacity: 0 }, { y: 54, opacity: 1, duration: 1, ease: 'power2.in' }).to(plate, { y: -90, opacity: 0, duration: 1, ease: 'power2.out' });

    // marquee ticker (a constant data feed behind the numbers, pauses with the toggle)
    var track = $('#marqueeTrack'), x = 0, last = window.scrollY, dir = 1;
    gsap.ticker.add(function () {
      if (CO.paused) { last = window.scrollY; return; }
      var y = window.scrollY, d = y - last; last = y;
      if (Math.abs(d) > 0.2) dir = d > 0 ? 1 : -1;
      x -= (0.7 + Math.min(60, Math.abs(d)) * 0.8) * dir;
      var half = track.scrollWidth / 2;
      if (x <= -half) x += half; if (x > 0) x -= half;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    });

    // hover: the card is pressed down into the surface and tilts with the cursor
    if (fine) cards.forEach(function (c) {
      gsap.set(c, { transformPerspective: 800 });
      var rx = gsap.quickTo(c, 'rotationX', { duration: 0.4, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: 0.4, ease: 'power3' });
      c.addEventListener('pointerenter', function () { gsap.to(c, { z: -16, duration: 0.3, ease: 'power3.out' }); });
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 12); });
      c.addEventListener('pointerleave', function () { gsap.to(c, { z: 0, duration: 0.5, ease: 'power3.out' }); rx(0); ry(0); });
    });
  })();

  /* ================= STATION 4 · ABOUT US (drying) =================
     entrance: a colour curtain wipes off each card (the mosaic background
               lays itself tile by tile, see themefx.js)
     scroll:   the paragraph dries: it starts damp and blurred and sharpens
               while it fills with ink word by word; heat lines rise
     hover:    glaze pours into the card from the side the cursor entered */
  (function about() {
    var p = $('#fillText');
    var words = p.textContent.trim().split(/\s+/);
    p.setAttribute('aria-label', words.join(' '));
    p.innerHTML = words.map(function (w) { return '<span class="fw" aria-hidden="true">' + w + '</span>'; }).join(' ');
    var cur = $$('.curtain');
    if (rm || !gsap) { $$('.fw').forEach(function (w) { w.style.opacity = 1; }); cur.forEach(function (c) { c.remove(); }); return; }
    gsap.to('.fw', { opacity: 1, stagger: 0.5, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    gsap.fromTo(p, { filter: 'blur(5px)' }, { filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 86%', end: 'top 42%', scrub: true } });
    CO.once($('.about-values'), function () {
      gsap.to(cur, { scaleX: 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.18 });
    }, '0px 0px -15% 0px');
    $$('.curtain-card').forEach(function (c) {
      var set = function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--ex', (e.clientX - r.left) + 'px'); c.style.setProperty('--ey', (e.clientY - r.top) + 'px'); };
      c.addEventListener('pointerenter', set); c.addEventListener('pointerleave', set);
    });
  })();
})();
