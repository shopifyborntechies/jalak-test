/* =========================================================
   CeramicOS — themefx.js
   One shared module for the live, topic-matched backgrounds.
   - A section opts in with data-fx="id". Each id has its own
     drawing function below, so no two sections look alike.
   - The canvas is only created while the section is near the
     screen, and is removed (memory freed) when it leaves.
   - One shared loop, capped at 30 fps; pixel ratio capped at 2
     (and lower on big screens to bound the fill cost).
   - Phones and low-end machines (CO.lite) and reduced motion get
     the CSS-only version (css/journey.css) instead. The pause
     toggle freezes the canvas on its current frame.
   - Backgrounds sit behind the content at low opacity (--fx-o).
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, $$ = CO.$$, root = document.documentElement;
  var specs = {}, C = {};
  CO.fxAdd = function (id, spec) { specs[id] = spec; };

  function readColors() {
    var cs = getComputedStyle(root);
    ['--teal-300', '--teal-400', '--teal-500', '--teal-600', '--terra', '--text', '--text-2', '--accent', '--kiln'].forEach(function (k) { C[k] = cs.getPropertyValue(k).trim(); });
    C.dark = root.getAttribute('data-theme') === 'dark';
  }
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var ease = { back: function (t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };

  /* ================= per-section drawings ================= */

  // Problem — static noise, scribble lines (torn paper edge is CSS)
  CO.fxAdd('problem', {
    init: function (w, h) {
      var nc = document.createElement('canvas'); nc.width = 320; nc.height = 200;
      var S = { nc: nc, ng: nc.getContext('2d'), tn: 0, sc: [] };
      for (var i = 0; i < 14; i++) {
        var x = rnd(0.02, 0.98), y = rnd(0.05, 0.95), pts = [];
        for (var k = 0; k < 46; k++) { x += rnd(-0.035, 0.035); y += rnd(-0.03, 0.03); pts.push([x, y]); }
        S.sc.push({ pts: pts, sp: rnd(0.05, 0.12), ph: Math.random() });
      }
      return S;
    },
    draw: function (g, w, h, t, dt, S) {
      g.clearRect(0, 0, w, h);
      S.tn += dt;
      if (S.tn > 0.09) {
        S.tn = 0;
        var im = S.ng.createImageData(320, 200), d = im.data;
        for (var i = 0; i < d.length; i += 4) { var v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 16; }
        S.ng.putImageData(im, 0, 0);
      }
      g.imageSmoothingEnabled = false; g.drawImage(S.nc, 0, 0, w, h);
      g.strokeStyle = C['--text-2']; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
      S.sc.forEach(function (s) {
        var k = (t * s.sp + s.ph) % 1, n = s.pts.length, a = Math.floor(k * (n - 14));
        g.globalAlpha = 0.4; g.beginPath();
        for (var j = a; j < a + 14; j++) { var p = s.pts[j]; j === a ? g.moveTo(p[0] * w, p[1] * h) : g.lineTo(p[0] * w, p[1] * h); }
        g.stroke();
      });
      g.globalAlpha = 1;
    }
  });

  // Platform overview — network of nodes, pulses travelling along the lines
  CO.fxAdd('overview', {
    init: function (w, h) {
      var n = [], i; for (i = 0; i < 38; i++) n.push({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-14, 14), vy: rnd(-14, 14) });
      return { n: n, pulses: [], tp: 0 };
    },
    draw: function (g, w, h, t, dt, S) {
      g.clearRect(0, 0, w, h);
      var n = S.n, i, j, L = 170;
      n.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; });
      g.strokeStyle = C['--teal-500']; g.lineWidth = 1;
      var edges = [];
      for (i = 0; i < n.length; i++) for (j = i + 1; j < n.length; j++) {
        var dx = n[i].x - n[j].x, dy = n[i].y - n[j].y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < L) { g.globalAlpha = (1 - d / L) * 0.55; g.beginPath(); g.moveTo(n[i].x, n[i].y); g.lineTo(n[j].x, n[j].y); g.stroke(); edges.push([i, j]); }
      }
      g.globalAlpha = 0.75; g.fillStyle = C['--teal-400'];
      n.forEach(function (p) { g.beginPath(); g.arc(p.x, p.y, 2.4, 0, 6.3); g.fill(); });
      S.tp += dt;
      if (S.tp > 0.28 && edges.length) { S.tp = 0; var e = edges[Math.random() * edges.length | 0]; S.pulses.push({ a: e[0], b: e[1], k: 0 }); }
      g.fillStyle = C['--teal-300'];
      S.pulses = S.pulses.filter(function (p) {
        p.k += dt * 1.1; if (p.k >= 1) return false;
        var a = n[p.a], b = n[p.b], x = a.x + (b.x - a.x) * p.k, y = a.y + (b.y - a.y) * p.k;
        g.globalAlpha = 0.25; g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill();
        g.globalAlpha = 0.95; g.beginPath(); g.arc(x, y, 3, 0, 6.3); g.fill(); return true;
      });
      g.globalAlpha = 1;
    }
  });

  // Why — live data ticker and rising mini-bars
  CO.fxAdd('why', {
    init: function (w, h) {
      var base = ['₹ 1,20,000', '▲ 18%', 'GST 18%', '450 boxes', 'CO-2417', 'SH-0931', '1,296 tiles', 'Shade A', '₹ 45,000', '▼ 3 rejects', '600×1200', 'PO-1188'];
      var rows = [0, 1, 2].map(function (r) { var s = base.slice(r * 2).concat(base.slice(0, r * 2)).join('     ') + '     '; return { y: 112 + r * 34, sp: 26 + r * 14, dir: r % 2 ? -1 : 1, s: s, wd: 0 }; });
      var bars = []; for (var i = 0; i < 30; i++) bars.push({ ph: Math.random() * 6.3, sp: rnd(0.4, 1.1) });
      return { rows: rows, bars: bars };
    },
    draw: function (g, w, h, t, dt, S) {
      g.clearRect(0, 0, w, h);
      g.font = '600 13px ui-monospace,Menlo,Consolas,monospace'; g.fillStyle = C['--text-2']; g.globalAlpha = 0.26;
      S.rows.forEach(function (r) {
        if (!r.wd) r.wd = g.measureText(r.s).width;
        var off = (t * r.sp * r.dir) % r.wd; if (off > 0) off -= r.wd;
        for (var x = off; x < w; x += r.wd) g.fillText(r.s, x, r.y);
      });
      var bw = w / S.bars.length;
      g.fillStyle = C['--teal-500'];
      S.bars.forEach(function (b, i) {
        var k = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * b.sp + b.ph)), bh = k * h * 0.26;
        g.globalAlpha = 0.16 + 0.12 * k; g.fillRect(i * bw + 3, h - bh, bw - 6, bh);
      });
      g.globalAlpha = 1;
    }
  });

  // About — a mosaic laying itself, tile by tile
  CO.fxAdd('about', {
    init: function (w, h) {
      var cs = 92, cols = Math.ceil(w / cs) + 1, rows = Math.ceil(h / cs) + 1, cells = [];
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) cells.push({ x: c * cs, y: r * cs, t0: (c + r) * 0.1 + Math.random() * 0.12, col: (c * 7 + r * 3 + (Math.random() * 3 | 0)) % 5 });
      return { cs: cs, cells: cells };
    },
    draw: function (g, w, h, t, dt, S) {
      g.clearRect(0, 0, w, h);
      var pal = [C['--teal-600'], C['--teal-500'], C['--text-2'], C['--teal-400'], C['--terra']], cs = S.cs, sweep = ((t * 0.12) % 1.6) - 0.3;
      S.cells.forEach(function (c) {
        var age = t - c.t0; if (age < 0) return;
        var k = Math.min(1, age / 0.55), s = 1.35 - 0.35 * ease.back(k), sz = (cs - 8) * s, o = (cs - sz) / 2;
        var lit = Math.max(0, 1 - Math.abs((c.x + c.y) / (w + h) - sweep) * 7);
        g.globalAlpha = (c.col === 4 ? 0.1 : 0.14) * k + lit * 0.12; g.fillStyle = pal[c.col];
        g.beginPath(); if (g.roundRect) g.roundRect(c.x + o, c.y + o, sz, sz, 8); else g.rect(c.x + o, c.y + o, sz, sz); g.fill();
        if (k > 0.9 && c.col % 2) { g.globalAlpha = 0.14; g.strokeStyle = C['--text']; g.lineWidth = 1; g.beginPath(); g.moveTo(c.x + cs / 2, c.y + 22); g.lineTo(c.x + cs - 22, c.y + cs / 2); g.lineTo(c.x + cs / 2, c.y + cs - 22); g.lineTo(c.x + 22, c.y + cs / 2); g.closePath(); g.stroke(); }
      });
      g.globalAlpha = 1;
    }
  });

  // Orders — slow conveyor lines, turning gears, kiln heat shimmer
  CO.fxAdd('orders', {
    init: function (w, h) {
      return { gears: [{ x: w * 0.07, y: h * 0.2, r: 74, n: 14, sp: 0.35 }, { x: w * 0.07 + 118, y: h * 0.2 + 70, r: 50, n: 10, sp: -0.5 }, { x: w * 0.94, y: h * 0.7, r: 96, n: 16, sp: 0.22 }, { x: w * 0.88, y: h * 0.7 - 150, r: 44, n: 9, sp: -0.5 }] };
    },
    draw: function (g, w, h, t, dt, S) {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = C['--text-2']; g.fillStyle = C['--accent']; g.lineWidth = 2;
      S.gears.forEach(function (ge) {
        var a0 = t * ge.sp, i; g.globalAlpha = 0.34; g.beginPath();
        for (i = 0; i < ge.n * 2; i++) { var a = a0 + i * Math.PI / ge.n, r = (i % 2 ? 0.82 : 1) * ge.r, x = ge.x + Math.cos(a) * r, y = ge.y + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.closePath(); g.stroke(); g.globalAlpha = 0.06; g.fill();
        g.globalAlpha = 0.34; g.beginPath(); g.arc(ge.x, ge.y, ge.r * 0.28, 0, 6.3); g.stroke();
      });
      var by = h * 0.88; g.globalAlpha = 0.3; g.beginPath(); g.moveTo(0, by); g.lineTo(w, by); g.moveTo(0, by + 14); g.lineTo(w, by + 14); g.stroke();
      var off = (t * 38) % 34; g.globalAlpha = 0.34; for (var x = -off; x < w; x += 34) g.fillRect(x, by + 4, 16, 3);
      g.fillStyle = C['--terra']; for (var b = 0; b < 4; b++) { var bx = ((t * 38 + b * (w / 4)) % (w + 120)) - 60; g.globalAlpha = 0.34; g.fillRect(bx, by - 22, 40, 22); }
      g.strokeStyle = C['--kiln']; g.lineWidth = 3;
      for (var i = 0; i < 4; i++) { g.globalAlpha = 0.16 - i * 0.03; g.beginPath(); for (var x2 = 0; x2 <= w; x2 += 14) { var y2 = h - 14 - i * 24 + Math.sin(x2 * 0.018 + t * (1.3 + i * 0.3)) * 9; x2 ? g.lineTo(x2, y2) : g.moveTo(x2, y2); } g.stroke(); }
      g.globalAlpha = 1;
    }
  });

  /* ================= engine ================= */
  var active = [], raf = 0, last = 0, clock = 0;

  function Inst(sec, id, wrap) { this.sec = sec; this.id = id; this.wrap = wrap; this.canvas = null; this.S = null; }
  Inst.prototype.size = function () {
    var w = this.wrap.clientWidth, h = this.wrap.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (w * h));
    this.w = w; this.h = h; this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.g = this.canvas.getContext('2d'); this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.S = specs[this.id].init(w, h);
  };
  Inst.prototype.start = function () {
    if (this.canvas) return;
    this.canvas = document.createElement('canvas'); this.wrap.appendChild(this.canvas);
    this.size(); active.push(this); this.draw(0, 0); ensure();
  };
  Inst.prototype.stop = function () {
    if (!this.canvas) return;
    active.splice(active.indexOf(this), 1);
    this.canvas.width = this.canvas.height = 0; this.canvas.remove(); this.canvas = this.g = this.S = null; ensure();
  };
  Inst.prototype.draw = function (t, dt) { specs[this.id].draw(this.g, this.w, this.h, t, dt, this.S, C); };

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = now - last; if (dt < 32) return;
    last = now; var d = Math.min(dt, 100) / 1000; clock += d;
    for (var i = 0; i < active.length; i++) active[i].draw(clock, d);
  }
  function ensure() {
    var run = active.length && !CO.paused && !document.hidden;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function init() {
    readColors();
    var full = !CO.rm && !CO.lite;
    var insts = [];
    $$('[data-fx]').forEach(function (sec) {
      var id = sec.getAttribute('data-fx');
      var wrap = document.createElement('div');
      wrap.className = 'fx' + (full && specs[id] ? '' : ' fx-lite'); wrap.setAttribute('data-fxid', id); wrap.setAttribute('aria-hidden', 'true');
      sec.insertBefore(wrap, sec.firstChild);
      if (full && specs[id]) {
        var inst = new Inst(sec, id, wrap); insts.push(inst);
        new IntersectionObserver(function (es) { es[0].isIntersecting ? inst.start() : inst.stop(); }, { rootMargin: '250px 0px' }).observe(sec);
      }
    });
    new MutationObserver(function () { readColors(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { active.slice().forEach(function (i) { i.size(); i.draw(clock, 0); }); }, 200); });
    document.addEventListener('visibilitychange', ensure);
    window.addEventListener('co:pause', ensure);
  }
  init();
})();
