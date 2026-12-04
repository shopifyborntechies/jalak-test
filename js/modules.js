/* =========================================================
   CeramicOS — modules.js
   Orders, Catalog, Logistics, Inventory, CRM, Accounting,
   Dashboard, Team, Mobile, How it works, FAQ, CTA + form.
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, $ = CO.$, $$ = CO.$$, gsap = CO.gsap, ST = CO.ST, M = CO.M, rm = CO.rm, fine = CO.fine;
  var animate = M.animate, stagger = M.stagger;
  var EASE = [0.22, 1, 0.36, 1];
  var motion = !rm && !!gsap && !!animate;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  // All visible strings used from JS live here (easy to translate later)
  var COPY = {
    status: ['Planned', 'Loading', 'Loaded', 'In transit', 'Delivered'],
    chaos: 'Scroll — watch chaos turn into order ',
    qtyNote: function (b, t) { return b + ' boxes = ' + t + ' tiles (1 box = 8 tiles). Boxes take priority.'; },
    formOk: 'Thank you! We will call you within one working day.',
    formErr: 'Please add your name and a phone number so we can reach you.',
    arrived: 'Arrived ✓', arrivedNote: 'PO-1188 arrived · +50 kg cobalt added to stock'
  };

  /* ================= STATION 5 · ORDERS & PRODUCTION (press line, glazing) =================
     entrance: tiles slide onto a perspective belt, one step after another
     scroll:   HORIZONTAL pinned scroll; the order token rides the belt, a glaze
               curtain falls over it at Glazing, the Kiln step heats up as it passes
     hover:    step cards flip in 3D to show details + who does the work */
  (function orders() {
    // editable boxes <-> tiles (boxes take priority)
    var PER = 8, bi = $('#boxesInput'), ti = $('#tilesInput'), note = $('#qtyNote');
    function sync(fromTiles) {
      var b = parseInt(bi.value, 10) || 0, t = parseInt(ti.value, 10) || 0;
      if (fromTiles) { b = Math.ceil(t / PER); bi.value = b; }
      ti.value = b * PER;
      note.textContent = COPY.qtyNote(b, b * PER);
    }
    bi.addEventListener('input', function () { sync(false); });
    ti.addEventListener('input', function () { var t = parseInt(ti.value, 10) || 0; var b = Math.ceil(t / PER); bi.value = b; note.textContent = COPY.qtyNote(b, t); });
    ti.addEventListener('change', function () { sync(true); });

    var pipe = $('#pipe'), pin = $('#pipePin'), track = $('#pipeTrack'), vp = pin.querySelector('.pipe-viewport');
    var steps = $$('.step'), glaze = $('#glazeFall'), kilnFace = $('.face.front', $$('.step')[3]), token = $('#token'), bar = $('#pipeBar'), fill = $('#railFill'), pct = $('#pipePct'), nameEl = $('#pipeStepName'), aria = $('#pipeProgressAria');
    var names = steps.map(function (s) { return $('h4', s).textContent; });

    function setProgress(p) {
      var f = steps[0].offsetLeft + steps[0].offsetWidth / 2, l = steps[steps.length - 1].offsetLeft + steps[steps.length - 1].offsetWidth / 2;
      var x = f + (l - f) * p - token.offsetWidth / 2;
      token.style.transform = 'translate3d(' + x + 'px,0,0)';
      // glaze curtain over step 3, kiln glow on step 4, strongest when the token is right there
      var cx = x + token.offsetWidth / 2, near = function (st) { return clamp(1 - Math.abs(cx - (st.offsetLeft + st.offsetWidth / 2)) / 190, 0, 1); };
      var g = near(steps[2]), k = near(steps[3]);
      glaze.style.left = (steps[2].offsetLeft + steps[2].offsetWidth / 2 - 66) + 'px';
      glaze.style.setProperty('--g', g.toFixed(3)); token.style.setProperty('--g', g.toFixed(3));
      kilnFace.style.setProperty('--heat', k.toFixed(3));
      fill.style.transform = 'scaleX(' + p + ')';
      bar.style.transform = 'scaleX(' + p + ')';
      var v = Math.round(p * 100); pct.textContent = v + '%'; aria.setAttribute('aria-valuenow', v);
      nameEl.textContent = names[Math.round(p * (names.length - 1))];
    }

    if (!motion) { pipe.classList.add('static'); setProgress(1); return; }
    gsap.set(steps, { opacity: 0 });
    CO.once(pipe, function () {
      gsap.fromTo(steps, { opacity: 0, x: -140, rotationY: -25 }, { opacity: 1, x: 0, rotationY: 0, duration: 0.8, stagger: 0.14, ease: 'power3.out', clearProps: 'transform' });
    }, '0px 0px 15% 0px');

    var mm = gsap.matchMedia();
    mm.add('(min-width: 1px)', function () {
      var dist = function () { return Math.max(0, track.scrollWidth - vp.clientWidth); };
      setProgress(0);
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: pipe, pin: pin, start: 'top top', end: function () { return '+=' + (dist() + innerHeight * 0.4); }, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { setProgress(clamp(s.progress / 0.92, 0, 1)); }
        }
      });
    });
  })();

  /* ================= CATALOG =================
     entrance: swatch grid fades up with stagger
     scroll:   swatches scale up and de-blur as they reach screen centre
     hover:    zoom into large preview + shine sweep + size/shade/stock */
  (function catalog() {
    var grid = $('#swatchGrid');
    $$('.swatch', grid).forEach(function (s) {
      var cell = document.createElement('div'); cell.className = 'sw-cell';
      s.parentNode.insertBefore(cell, s); cell.appendChild(s);
    });
    var cells = $$('.sw-cell', grid);
    if (!motion) return;
    gsap.from(cells, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });
    cells.forEach(function (c) {
      gsap.fromTo(c, { scale: 0.86, filter: 'blur(5px)' }, { scale: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: c, start: 'top 98%', end: 'top 62%', scrub: true } });
    });
  })();

  /* ================= LOGISTICS =================
     entrance: truck drives in along the road
     scroll:   truck follows an SVG path; status badge changes; route line draws
     hover:    shipment cards slide open a mini timeline; truck honks + bounces */
  (function logistics() {
    var base = $('#routeBase'), done = $('#routeDone'), truck = $('#truck'), body = $('.truck-body', truck);
    var status = $('#truckStatus'), km = $('#tripKm'), tbar = $('#tripBar'), badges = $$('#tripBadges span'), honk = $('#honk');
    var L = base.getTotalLength(), TOTAL_KM = 312, p = 0, e = rm ? 1 : 0, last = -1;
    done.style.strokeDasharray = L;
    function render() {
      var q = clamp(p, 0, 1), pt = base.getPointAtLength(q * L), pt2 = base.getPointAtLength(Math.min(L, q * L + 2));
      var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      truck.setAttribute('transform', 'translate(' + (pt.x - (1 - e) * 200).toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(1.6)');
      truck.style.opacity = e;
      done.style.strokeDashoffset = L * (1 - q);
      tbar.style.transform = 'scaleX(' + q + ')';
      km.textContent = Math.round(q * TOTAL_KM) + ' / ' + TOTAL_KM + ' km';
      var st = q < 0.08 ? 0 : q < 0.3 ? 1 : q < 0.42 ? 2 : q < 0.985 ? 3 : 4;
      if (st !== last) {
        last = st; status.textContent = COPY.status[st]; status.className = 'status s-' + st;
        badges.forEach(function (b, i) { b.classList.toggle('on', i === st); });
      }
    }
    render();
    if (rm || !gsap) { p = 1; render(); return; }
    CO.once($('#mapCard'), function () { gsap.to({ v: 0 }, { v: 1, duration: 1.6, ease: 'power2.out', onUpdate: function () { e = this.targets()[0].v; render(); } }); }, '0px 0px -15% 0px');
    ST.create({ trigger: '#mapCard', start: 'top 70%', end: 'bottom 30%', onUpdate: function (s) { p = s.progress; render(); } });
    // honk
    var honking = false;
    function beep() {
      if (honking) return; honking = true;
      var q = base.getPointAtLength(clamp(p, 0, 1) * L);
      honk.style.left = (q.x / 800 * 100) + '%'; honk.style.top = Math.max(2, q.y / 300 * 100 - 22) + '%'; honk.style.marginLeft = '-40px';
      gsap.to(body, { y: -7, duration: 0.1, repeat: 5, yoyo: true, ease: 'power1.inOut', onComplete: function () { gsap.set(body, { y: 0 }); honking = false; } });
      gsap.fromTo(honk, { opacity: 1, scale: 0.5 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' });
      gsap.to(honk, { opacity: 0, delay: 0.9, duration: 0.3 });
    }
    truck.addEventListener('pointerenter', beep); truck.addEventListener('focus', beep);
  })();

  /* ================= INVENTORY =================
     entrance: liquid-fill tanks fill up
     scroll:   counters count up; the low-stock tank drains and turns red; alert chip pops
     hover:    tank wobbles like liquid, shows reorder level + supplier */
  (function inventory() {
    var tanks = $$('.tank'), low = $('#lowTank'), chip = $('#alertChip'), btn = $('#markArrived'), po = $('.po div');
    var lowLiquid = $('.liquid', low), lowCount = $('#lowCount');
    var KG0 = 48, KG1 = 18, CAP = 120, arrived = false, entered = rm, chipOn = false;
    low.dataset.level = (KG0 / CAP * 100).toFixed(0);
    $$('.count').forEach(function (c) { c.dataset.to = c === lowCount ? KG0 : c.dataset.to; });
    function lvl(t) { return 100 - parseFloat(t.dataset.level); }
    function setLow(kg) {
      lowCount.textContent = Math.round(kg);
      gsap && gsap.set(lowLiquid, { yPercent: 100 - kg / CAP * 100 });
      low.classList.toggle('low', kg < 25);
    }
    function chipShow(on) {
      if (on === chipOn) return; chipOn = on;
      if (!motion) { chip.style.opacity = on ? 1 : 0; return; }
      if (on) animate(chip, { opacity: [0, 1], transform: ['scale(.2)', 'scale(1)'] }, { duration: 0.6, ease: [0.34, 1.8, 0.5, 1] });
      else animate(chip, { opacity: 0, transform: 'scale(.2)' }, { duration: 0.25 });
    }
    // hover wobble
    tanks.forEach(function (t) {
      t.addEventListener('pointerenter', function () { t.classList.remove('wobble'); void t.offsetWidth; t.classList.add('wobble'); });
      t.addEventListener('focus', function () { t.classList.remove('wobble'); void t.offsetWidth; t.classList.add('wobble'); });
      t.addEventListener('animationend', function (ev) { if (ev.animationName === 'wobble') t.classList.remove('wobble'); });
    });
    // mark arrived (updates stock)
    btn.addEventListener('click', function () {
      if (arrived) return; arrived = true;
      btn.textContent = COPY.arrived; btn.disabled = true; btn.style.opacity = 0.7; po.textContent = COPY.arrivedNote;
      chipShow(false);
      var o = { kg: parseFloat(lowCount.textContent) || KG1 };
      if (gsap) gsap.to(o, { kg: KG1 + 50, duration: 1.4, ease: 'power2.out', onUpdate: function () { setLow(o.kg); } }); else setLow(KG1 + 50);
    });

    if (!motion) {
      tanks.forEach(function (t) { var l = $('.liquid', t); if (gsap) gsap.set(l, { yPercent: lvl(t) }); else l.style.transform = 'translateY(' + lvl(t) + '%)'; var c = $('.count', t); c.textContent = CO.fmt(c.dataset.to); });
      setLow(KG1); chip.style.opacity = 1; chipOn = true; return;
    }
    chip.style.opacity = 0;
    gsap.set($$('.liquid'), { yPercent: 100 });
    CO.once($('#tankMock'), function () {
      tanks.forEach(function (t, i) {
        var l = $('.liquid', t), c = $('.count', t), to = +c.dataset.to, o = { v: 0 };
        gsap.to(l, { yPercent: lvl(t), duration: 1.8, delay: i * 0.18, ease: 'power3.out', onComplete: function () { if (t === low) entered = true; } });
        gsap.to(o, { v: to, duration: 1.8, delay: i * 0.18, ease: 'power3.out', onUpdate: function () { c.textContent = CO.fmt(Math.round(o.v)); } });
      });
    }, '0px 0px -15% 0px');
    // scroll: drain the low tank
    ST.create({
      trigger: '#tankMock', start: 'top 55%', end: 'bottom 25%', onUpdate: function (s) {
        if (!entered || arrived) return;
        var kg = KG0 - (KG0 - KG1) * clamp((s.progress - 0.05) / 0.8, 0, 1);
        setLow(kg); chipShow(kg < 25);
      }
    });
  })();

  /* ================= CRM =================
     entrance: kanban columns drop in from the top
     scroll:   a lead card travels New → Contacted → Quote → Won, then "Convert to order" burst
     hover:    card lifts + shows next follow-up; column header highlights */
  (function crm() {
    var board = $('#kanban'), cols = $$('.col', board), lead = $('#heroLead'), burst = $('#burst'), label = $('span', burst);
    var nexts = ['Fri 4 pm', 'Mon 11 am', 'Tue 3 pm', 'Thu 10 am', 'Today 5 pm', 'Wed 2 pm'];
    $$('.lead-card', board).forEach(function (c, i) { c.dataset.next = 'Next follow-up: ' + nexts[i % nexts.length]; c.title = c.dataset.next; });
    function pos(i) {
      var c = cols[i], cards = $$('.lead-card', c), last = cards[cards.length - 1];
      return { x: c.offsetLeft + 8, y: (last ? last.offsetTop + last.offsetHeight + 8 : c.offsetTop + 44), w: c.clientWidth - 16 };
    }
    function place(i) { var q = pos(i); gsap && gsap.set(lead, { x: q.x, y: q.y, width: q.w }); }
    if (!motion) { if (gsap) place(3); label.style.opacity = 1; return; }
    place(0);
    gsap.set(cols, { y: -140, opacity: 0 });
    gsap.set(lead, { opacity: 0 });
    CO.once(board, function () {
      gsap.to(cols, { y: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.14 });
      gsap.to(lead, { opacity: 1, duration: 0.5, delay: 0.9 });
    }, '0px 0px -10% 0px');

    var fired = false;
    function boom() {
      if (fired) return; fired = true;
      gsap.fromTo(label, { opacity: 0, scale: 0.4, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(3)' });
      for (var k = 0; k < 16; k++) {
        var i = document.createElement('i'); burst.appendChild(i);
        var a = k / 16 * Math.PI * 2, d = 50 + Math.random() * 70;
        gsap.fromTo(i, { x: 0, y: 0, opacity: 1, scale: 1, background: k % 2 ? '#d0663f' : '#2fe0cc' }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 20, opacity: 0, scale: 0.2, rotation: 200, duration: 0.9 + Math.random() * 0.4, ease: 'power2.out', onComplete: function () { this.targets()[0].remove(); } });
      }
    }
    function unboom() { if (!fired) return; fired = false; gsap.to(label, { opacity: 0, duration: 0.2 }); }

    var tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: board, start: 'top 70%', end: 'bottom 35%', scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: function (s) {
          var p = s.progress, idx = p < 0.12 ? 0 : p < 0.38 ? 1 : p < 0.62 ? 2 : 3;
          cols.forEach(function (c, i) { c.classList.toggle('hl', i === idx && p > 0.02); });
          if (p > 0.92) boom(); else if (p < 0.8) unboom();
        }
      }
    });
    tl.fromTo(lead, { x: function () { return pos(0).x; }, y: function () { return pos(0).y; }, width: function () { return pos(0).w; } }, { x: function () { return pos(0).x; }, y: function () { return pos(0).y; }, width: function () { return pos(0).w; }, duration: 0.1 });
    [1, 2, 3].forEach(function (i) {
      tl.to(lead, { x: function () { return pos(i).x; }, y: function () { return pos(i).y; }, width: function () { return pos(i).w; }, duration: 0.5 });
      tl.to({}, { duration: 0.15 });
    });
    tl.to({}, { duration: 0.2 });
  })();

  /* ================= ACCOUNTING =================
     entrance: invoice "prints" line by line (typewriter)
     scroll:   total adds up, PAID stamp lands, GST pie draws in
     hover:    invoice line shows the ledger entry it creates */
  (function accounting() {
    var wrap = $('#invoiceWrap'), inv = $('#invoice'), lines = $$('#invLines li'), toEl = $('.inv-to', inv), total = $('#invTotal'), stamp = $('#stamp');
    var pieA = $('#pieA'), pieB = $('#pieB'), tip = $('#ledgerTip'), TOTAL = +total.dataset.to;
    var billTo = 'Bill to: Sharma Tiles & Sanitary, Morbi';
    var items = lines.map(function (li) { var s = li.firstElementChild, b = li.lastElementChild; return { s: s, b: b, st: s.textContent, bt: b.textContent }; });

    // hover tooltip
    lines.forEach(function (li) {
      function show() { tip.textContent = 'Ledger entry → ' + li.dataset.ledger; tip.classList.add('show'); }
      function hide() { tip.classList.remove('show'); }
      li.addEventListener('pointerenter', show); li.addEventListener('focus', show); li.addEventListener('pointerleave', hide); li.addEventListener('blur', hide);
    });
    function setTotal(v) { total.textContent = '₹ ' + CO.fmt(Math.round(v)); }
    function setPie(f) { var a = f * 50; pieA.style.strokeDasharray = a + ' 100'; pieB.style.strokeDasharray = a + ' 100'; }
    if (!motion) { toEl.textContent = billTo; setTotal(TOTAL); setPie(1); stamp.style.opacity = 1; return; }

    toEl.textContent = ''; items.forEach(function (it) { it.s.textContent = ''; it.b.textContent = ''; }); setTotal(0);
    var stamped = false;
    function type(el, text, speed) {
      return new Promise(function (res) { var i = 0; (function t() { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(t, speed); else res(); })(); });
    }
    CO.once(inv, function () {
      animate(inv, { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, { duration: 0.9, ease: 'linear' });
      var chain = type(toEl, billTo, 8);
      items.forEach(function (it) { chain = chain.then(function () { return type(it.s, it.st, 7); }).then(function () { return type(it.b, it.bt, 16); }); });
    }, '0px 0px -20% 0px');

    ST.create({
      trigger: wrap, start: 'top 60%', end: 'bottom 40%', scrub: true, onUpdate: function (s) {
        var p = s.progress;
        setTotal(TOTAL * clamp((p - 0.05) / 0.4, 0, 1));
        setPie(clamp((p - 0.25) / 0.5, 0, 1));
        var on = p > 0.62;
        if (on && !stamped) { stamped = true; gsap.fromTo(stamp, { opacity: 0, scale: 3.2, rotation: -40 }, { opacity: 0.92, scale: 1, rotation: -14, duration: 0.45, ease: 'back.out(2.2)' }); }
        else if (!on && stamped) { stamped = false; gsap.to(stamp, { opacity: 0, duration: 0.2 }); }
      }
    });
  })();

  /* ================= DASHBOARD =================
     entrance: widgets rise with a spring
     scroll:   charts draw themselves when they enter the viewport
     hover:    crosshair + tooltip on chart points; neon-border glow (CSS) */
  (function dashboard() {
    var pts = [[30, 140, 18], [90, 120, 22], [150, 128, 20], [210, 90, 30], [270, 70, 34], [330, 52, 38], [390, 28, 41]];
    var months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], NS = 'http://www.w3.org/2000/svg';
    var g = $('#linePts'), circles = pts.map(function (p, i) {
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', 5); c.setAttribute('class', 'pt');
      c.setAttribute('tabindex', 0); c.setAttribute('aria-label', months[i] + ': ₹ ' + p[2] + ' lakh'); g.appendChild(c); return c;
    });
    var cross = $('#cross'), tip = $('#lineTip'), wrap = $('#lineWrap'), svg = $('#lineChart');
    function focusPt(i) {
      var p = pts[i]; circles.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      cross.setAttribute('x1', p[0]); cross.setAttribute('x2', p[0]); cross.style.opacity = 1;
      tip.textContent = months[i] + ' · ₹ ' + p[2] + ' lakh'; tip.style.left = (p[0] / 400 * 100) + '%'; tip.style.top = (p[1] / 180 * 100) + '%'; tip.style.opacity = 1;
    }
    function clear() { circles.forEach(function (c) { c.classList.remove('on'); }); cross.style.opacity = 0; tip.style.opacity = 0; }
    tip.style.transition = 'opacity .15s,left .12s,top .12s';
    cross.style.transition = 'opacity .15s';
    svg.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400, best = 0, bd = 1e9;
      pts.forEach(function (p, i) { var d = Math.abs(p[0] - x); if (d < bd) { bd = d; best = i; } }); focusPt(best);
    });
    svg.addEventListener('pointerleave', clear);
    circles.forEach(function (c, i) { c.addEventListener('focus', function () { focusPt(i); }); c.addEventListener('blur', clear); });

    var line = $('#linePath'), area = $('#lineArea'), bars = $$('#bars .bar i'), donuts = [['.d1', 45], ['.d2', 30], ['.d3', 25]];
    function final() {
      line.style.strokeDashoffset = 0; area.style.opacity = 1; circles.forEach(function (c) { c.style.opacity = 1; });
      donuts.forEach(function (d) { $(d[0]).style.strokeDasharray = d[1] + ' 100'; });
    }
    if (!motion) { final(); return; }
    var widgets = $$('#dash .widget'); widgets.forEach(function (w) { w.style.opacity = 0; });
    CO.once($('#dash'), function () {
      animate(widgets, { opacity: [0, 1], y: [90, 0] }, { type: 'spring', stiffness: 120, damping: 15, delay: stagger(0.12) });
    }, '0px 0px -8% 0px');
    gsap.set(bars, { scaleY: 0 }); gsap.set(circles, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
    CO.once($('.w-line'), function () {
      gsap.to(line, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', delay: 0.4 });
      gsap.to(area, { opacity: 1, duration: 1.2, delay: 1.4 });
      gsap.to(circles, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.26, delay: 0.5, ease: 'back.out(3)' });
    }, '0px 0px -25% 0px');
    CO.once($('.w-bars'), function () { gsap.to(bars, { scaleY: 1, duration: 1, stagger: 0.1, delay: 0.5, ease: 'elastic.out(1,.7)' }); }, '0px 0px -25% 0px');
    CO.once($('.w-donut'), function () {
      donuts.forEach(function (d, i) { gsap.fromTo(d[0], { strokeDasharray: '0 100' }, { strokeDasharray: d[1] + ' 100', duration: 1.2, delay: 0.5 + i * 0.5, ease: 'power2.inOut' }); });
    }, '0px 0px -25% 0px');
  })();

  /* ================= TEAM =================
     entrance: avatars pop in a circle
     scroll:   permission matrix switches on one cell at a time (lock → unlock)
     hover:    avatar expands to show role + modules */
  (function team() {
    var PEOPLE = [
      { i: 'RP', n: 'Rakesh Patel', r: 'Owner', m: 'Everything', c: '#0a9c8c' },
      { i: 'MS', n: 'Meera Shah', r: 'Sales manager', m: 'Orders, Catalog, CRM, Quotes', c: '#d0663f' },
      { i: 'RK', n: 'Ramesh Kumar', r: 'Production lead', m: 'Orders, Production steps', c: '#00695c' },
      { i: 'AN', n: 'Anita Nair', r: 'Store & quality', m: 'Inventory, Finished stock', c: '#5d6b6c' },
      { i: 'DP', n: 'Dinesh Pillai', r: 'Packing & loading', m: 'Shipments, Loading', c: '#14a090' },
      { i: 'FA', n: 'Farhan Ali', r: 'Accountant', m: 'Invoices, Ledger, GST', c: '#b4522d' },
      { i: 'RJ', n: 'Raju Jadeja', r: 'Driver', m: 'Driver link only', c: '#2b7ec9' },
      { i: 'SK', n: 'Suman Khanna', r: 'Admin', m: 'Team, Company settings', c: '#3f4d4e' }
    ];
    var wrap = $('#avatarCircle'), avs = [], R = 38;
    PEOPLE.forEach(function (p, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / PEOPLE.length, x = 50 + R * Math.cos(a), y = 50 + R * Math.sin(a);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'av'; b.style.left = x + '%'; b.style.top = y + '%'; b.style.background = 'linear-gradient(135deg,' + p.c + ',#0b1212)';
      b.setAttribute('aria-label', p.n + ', ' + p.r + '. Can open: ' + p.m);
      b.innerHTML = '<span aria-hidden="true">' + p.i + '</span><span class="av-card' + (y > 55 ? ' up' : '') + '" aria-hidden="true"><b>' + p.n + '</b><em>' + p.r + '</em>Can open: ' + p.m + '</span>';
      b.addEventListener('click', function () { var o = b.classList.contains('open'); avs.forEach(function (v) { v.el.classList.remove('open'); }); if (!o) b.classList.add('open'); });
      wrap.appendChild(b); avs.push({ el: b, x: x, y: y });
    });
    // permission matrix
    var cells = $$('#matrix td');
    cells.forEach(function (td) {
      var s = document.createElement('span'); s.className = 'perm'; s.innerHTML = '<svg class="ic l" aria-hidden="true"><use href="#i-lock"/></svg><svg class="ic u" aria-hidden="true"><use href="#i-unlock"/></svg><span class="sr-only">' + (td.dataset.on === '1' ? 'Allowed' : 'Not allowed') + '</span>';
      td.appendChild(s); td._perm = s;
    });
    var allowed = cells.filter(function (td) { return td.dataset.on === '1'; });
    if (!motion) { allowed.forEach(function (td) { td._perm.classList.add('on'); }); return; }

    var W = wrap.getBoundingClientRect().width || 400;
    gsap.set(avs.map(function (a) { return a.el; }), { opacity: 0, scale: 0 });
    CO.once(wrap, function () {
      avs.forEach(function (a, i) {
        gsap.fromTo(a.el, { x: (50 - a.x) / 100 * W, y: (50 - a.y) / 100 * W, scale: 0, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.8, delay: 0.1 + i * 0.12, ease: 'back.out(2.2)' });
      });
    }, '0px 0px -15% 0px');

    var shown = 0;
    ST.create({
      trigger: '#matrix', start: 'top 80%', end: 'bottom 50%', onUpdate: function (s) {
        var n = Math.round(clamp(s.progress / 0.9, 0, 1) * allowed.length);
        if (n === shown) return; shown = n;
        allowed.forEach(function (td, k) {
          var on = k < n, el = td._perm;
          if (on !== el.classList.contains('on')) { el.classList.toggle('on', on); el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 260); }
        });
      }
    });
  })();

  /* ================= MOBILE =================
     entrance: phone rises and rotates into place
     scroll:   screen inside the phone swaps through app screens
     hover:    phone tilts with the cursor; screen hot-spots light up (CSS) */
  (function mobile() {
    var screens = $$('#screens .screen'), dots = $$('#screenDots li'), wrap = $('#phoneWrap'), phone = $('#phone');
    var cur = 0;
    function show(i) { if (i === cur) return; cur = i; screens.forEach(function (s, k) { s.classList.toggle('on', k === i); }); dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); }
    if (!motion) return;
    wrap.style.opacity = 0;
    CO.once(wrap, function () {
      animate(wrap, { opacity: [0, 1], transform: ['translateY(180px) rotateX(24deg) rotateY(-50deg) scale(.88)', 'translateY(0px) rotateX(0deg) rotateY(0deg) scale(1)'] }, { duration: 1.4, ease: EASE });
    }, '0px 0px -10% 0px');

    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      ST.create({ trigger: '#mobileStage', start: 'top top', end: '+=260%', pin: true, anticipatePin: 1, onUpdate: function (s) { show(Math.min(3, Math.floor(s.progress * 4))); } });
    });
    mm.add('(max-width: 899px)', function () {
      ST.create({ trigger: wrap, start: 'top 70%', end: 'bottom 30%', onUpdate: function (s) { show(Math.min(3, Math.floor(s.progress * 4))); } });
    });
    if (fine) {
      gsap.set(phone, { transformPerspective: 1000 });
      var rx = gsap.quickTo(phone, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(phone, 'rotationY', { duration: 0.6, ease: 'power3' });
      wrap.addEventListener('pointermove', function (e) { var r = wrap.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 34); rx(-((e.clientY - r.top) / r.height - 0.5) * 24); });
      wrap.addEventListener('pointerleave', function () { rx(0); ry(0); });
    }
  })();

  /* ================= HOW IT WORKS =================
     entrance: numbered steps fade in
     scroll:   vertical line draws down and activates each step
     hover:    step expands to reveal a short screenshot (CSS) */
  (function how() {
    var wrap = $('#steps'), steps = $$('.hstep'), fillEl = $('#vlineFill');
    if (!motion) { steps.forEach(function (s) { s.classList.add('on'); }); fillEl.style.transform = 'scaleY(1)'; return; }
    steps.forEach(function (s) { s.style.opacity = 0; });
    CO.once(wrap, function () { animate(steps, { opacity: [0, 1] }, { duration: 1, delay: stagger(0.25), ease: 'linear' }); }, '0px 0px -10% 0px');
    ST.create({
      trigger: wrap, start: 'top 65%', end: 'bottom 60%', scrub: true, onUpdate: function (s) {
        fillEl.style.transform = 'scaleY(' + s.progress + ')';
        var y = s.progress * wrap.offsetHeight;
        steps.forEach(function (st) { st.classList.toggle('on', st.offsetTop + 26 <= y + 2); });
      }
    });
  })();

  /* ================= FAQ =================
     entrance: accordion items stagger in
     scroll:   sticky title on the left (CSS)
     hover:    animated underline; smooth height + rotating plus */
  (function faq() {
    var items = $$('.acc-item');
    items.forEach(function (it) {
      var btn = $('.acc-btn', it);
      btn.addEventListener('click', function () {
        var open = it.classList.contains('open');
        items.forEach(function (o) { o.classList.remove('open'); $('.acc-btn', o).setAttribute('aria-expanded', 'false'); });
        if (!open) { it.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
        if (ST) setTimeout(function () { ST.refresh(); }, 560);
      });
    });
    if (!motion) return;
    items.forEach(function (i) { i.style.opacity = 0; });
    CO.once($('#acc'), function () { animate(items, { opacity: [0, 1], transform: ['translateX(60px)', 'translateX(0px)'] }, { duration: 0.7, delay: stagger(0.1), ease: EASE }); }, '0px 0px -10% 0px');
  })();

  /* ================= FINAL CTA + CONTACT =================
     entrance: background tiles flip over to reveal the CTA
     scroll:   the mosaic slowly zooms out at the end of the page
     hover:    buttons ripple (core.js); footer links underline (CSS) */
  (function cta() {
    var sec = $('#contact'), mosaic = $('#ctaMosaic'), inner = $('#ctaInner');
    var cols = innerWidth < 700 ? 5 : 9, size = innerWidth / cols;
    var rows = Math.min(14, Math.ceil((sec.offsetHeight || 800) / size) + 2);
    var kinds = ['', '', '', 'alt', 'alt2', '', 'alt3', '', 'alt'];
    mosaic.style.setProperty('--cols', cols);
    for (var i = 0; i < cols * rows; i++) {
      var t = document.createElement('div'); t.className = 'mt ' + kinds[(i * 7 + (i >> 3)) % kinds.length];
      t.innerHTML = '<i></i><b></b>'; mosaic.appendChild(t);
    }
    var tiles = $$('.mt', mosaic);
    if (motion) {
      sec.classList.add('pre'); inner.style.opacity = 0;
      CO.once(sec, function () {
        sec.classList.remove('pre');
        gsap.to(tiles, { rotationY: 180, duration: 1.1, ease: 'power2.inOut', stagger: { amount: 1.4, grid: [rows, cols], from: 'center' } });
        animate(inner, { opacity: [0, 1], transform: ['translateY(30px)', 'translateY(0px)'] }, { duration: 1, delay: 0.9, ease: EASE });
      }, '0px 0px -25% 0px');
      gsap.fromTo(mosaic, { scale: 1.45 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    } else { gsap && gsap.set(tiles, { rotationY: 180 }); }

    // contact form (client-side; wire `action` to your backend / CRM)
    var form = $('#contactForm'), msg = $('#formMsg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name, phone = form.elements.phone, ok = true;
      [name, phone].forEach(function (f) { var bad = !f.value.trim(); f.classList.toggle('err', bad); f.setAttribute('aria-invalid', bad); if (bad) ok = false; });
      msg.className = 'form-msg' + (ok ? '' : ' err'); msg.textContent = ok ? COPY.formOk : COPY.formErr;
      if (ok) form.reset();
    });
  })();

  /* recalculate pins after fonts/images settle */
  if (ST) {
    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }
})();
