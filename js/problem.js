/* =========================================================
   CeramicOS — problem.js
   Section 2 · Station 1: raw materials and the ball mill.
   entrance: lumps of clay, feldspar and quartz tumble into the mill
   scroll:   desktop = pinned 3D drum turns through 5 clusters while
             each pain point's chaos resolves into the CeramicOS
             version (teal wipe + glow + tick). Phones = no pin,
             each card resolves as it scrolls past.
   hover:    chaos escalates (card tilts in 3D, art jolts, the tile
             shatters); the fixed card links to its module.
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, $ = CO.$, $$ = CO.$$, gsap = CO.gsap, ST = CO.ST, rm = CO.rm;
  var stage = $('#problemStage');
  if (!stage) return;
  var items = $$('.pitem'), faces = $$('.face-c'), drumIn = $('#drumIn'), navLis = $$('#drumNav li'), drum = $('#drum');
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- the 14 chaos illustrations (decorative, aria-hidden) ---------- */
  var V = function (inner) { return '<svg viewBox="0 0 200 120" focusable="false">' + inner + '</svg>'; };
  var ART = {
    // 1 · handwritten scribbles, ink smudge, crumpled paper
    pen: V('<g class="a-wob"><path class="k-paper" d="M52 10 L148 6 L156 36 L146 62 L154 108 L50 112 L40 84 L48 56 L40 30Z"/><path class="k-line k-dim" d="M52 10 L74 34 L56 56 M156 36 L130 50 L146 62 M50 112 L72 90"/></g>' +
      '<path class="k-line k-ink a-scrib" pathLength="100" d="M62 32 q9-9 18 0 t18 0 t18 0 t18 0 M60 50 q11-9 20 2 t22-2 t20 4 t14-3 M62 70 q9-9 18 1 t18-1 t18 2 M64 88 q10-8 18 1 t16-1"/><circle class="a-smudge" cx="126" cy="80" r="13"/>'),
    // 2 · chat bubbles with ticks, notification badges pile up, phone shakes
    chat: V('<g class="a-shake"><rect class="k-line" x="72" y="8" width="56" height="104" rx="9"/><rect class="k-fill" x="77" y="18" width="46" height="84" rx="4"/>' +
      '<g class="a-bub"><rect class="k-wa" x="80" y="24" width="30" height="13" rx="5"/><path class="k-tk" d="M96 31l2 2 4-4M101 31l2 2 4-4"/></g>' +
      '<g class="a-bub b2"><rect class="k-wa" x="88" y="44" width="30" height="13" rx="5"/><path class="k-tk" d="M104 51l2 2 4-4M109 51l2 2 4-4"/></g>' +
      '<g class="a-bub b3"><rect class="k-wa" x="80" y="64" width="30" height="13" rx="5"/><path class="k-tk" d="M96 71l2 2 4-4M101 71l2 2 4-4"/></g>' +
      '<g class="a-bub b4"><rect class="k-wa" x="88" y="84" width="30" height="13" rx="5"/><path class="k-tk" d="M104 91l2 2 4-4M109 91l2 2 4-4"/></g></g>' +
      '<g class="a-badge d1"><circle class="k-redf" cx="136" cy="18" r="9"/><text class="k-wt" x="136" y="21">9</text></g>' +
      '<g class="a-badge d2"><circle class="k-redf" cx="154" cy="34" r="11"/><text class="k-wt" x="154" y="37">23</text></g>' +
      '<g class="a-badge d3"><circle class="k-redf" cx="58" cy="30" r="13"/><text class="k-wt" x="58" y="34">47</text></g>'),
    // 3 · items drifting randomly in a messy pile
    pile: V('<g class="a-dr" style="--x:24px;--y:-12px;--r:30deg;--t:4.6s"><rect class="k-box" x="42" y="40" width="26" height="18" rx="3"/></g>' +
      '<g class="a-dr" style="--x:-18px;--y:16px;--r:-40deg;--t:5.4s"><rect class="k-paper" x="86" y="30" width="22" height="28" rx="2"/></g>' +
      '<g class="a-dr" style="--x:20px;--y:18px;--r:50deg;--t:4.2s"><circle class="k-fill" cx="124" cy="46" r="11"/></g>' +
      '<g class="a-dr" style="--x:-26px;--y:-10px;--r:-20deg;--t:6s"><path class="k-line" d="M150 36 l14 24 h-28z"/></g>' +
      '<g class="a-dr" style="--x:16px;--y:-20px;--r:60deg;--t:5s"><rect class="k-note" x="58" y="70" width="22" height="22" rx="2"/></g>' +
      '<g class="a-dr" style="--x:-22px;--y:-14px;--r:-55deg;--t:4.8s"><rect class="k-box" x="102" y="76" width="28" height="18" rx="3"/></g>' +
      '<g class="a-dr" style="--x:18px;--y:-18px;--r:35deg;--t:5.8s"><circle class="k-line k-red" cx="150" cy="84" r="9"/></g>' +
      '<g class="a-dr" style="--x:-14px;--y:12px;--r:-30deg;--t:4.4s"><rect class="k-line" x="28" y="82" width="20" height="14" rx="2"/></g>'),
    // 4 · numbers and rows fading out of an empty folder
    folder: V('<path class="k-line" d="M40 40 h40 l10 12 h70 v54 H40z"/><path class="k-line k-dim" d="M40 52 h140"/>' +
      '<g class="a-rise"><text class="k-txt" x="62" y="84">1,20,000</text></g><g class="a-rise r2"><text class="k-txt" x="102" y="92">CO-2417</text></g>' +
      '<g class="a-rise r3"><text class="k-txt" x="56" y="96">45,000</text></g><g class="a-rise r4"><text class="k-txt" x="96" y="80">Q3 · 118</text></g>'),
    // 5 · two nodes, broken dashed line, sparks
    gap: V('<circle class="k-line" cx="36" cy="60" r="17"/><circle class="k-fill" cx="36" cy="60" r="12"/><circle class="k-line" cx="164" cy="60" r="17"/><circle class="k-fill" cx="164" cy="60" r="12"/>' +
      '<path class="k-line k-dash" d="M56 60 H88 M112 60 H144"/><g class="a-spark"><path class="k-line k-red" d="M92 48 l7 9 -7 5 9 9 M108 46 l-6 9 8 5 -7 9"/></g><text class="k-big a-blink" x="100" y="40" style="fill:var(--terra)">?</text>'),
    // 6 · separate islands with no links
    islands: V('<g class="a-bob" style="--x:-4px;--y:-7px;--t:3.2s"><ellipse class="k-fill" cx="46" cy="72" rx="30" ry="12"/><rect class="k-line" x="34" y="44" width="24" height="22" rx="3"/></g>' +
      '<g class="a-bob" style="--x:3px;--y:-9px;--t:4s"><ellipse class="k-fill" cx="104" cy="56" rx="26" ry="11"/><path class="k-line" d="M92 34 l12-14 12 14z M94 34 v18 h20 v-18"/></g>' +
      '<g class="a-bob" style="--x:5px;--y:-6px;--t:3.6s"><ellipse class="k-fill" cx="158" cy="86" rx="28" ry="12"/><circle class="k-line" cx="158" cy="64" r="12"/></g>' +
      '<text class="k-txt a-blink" x="76" y="30" style="fill:var(--terra)">?</text><text class="k-txt a-blink" x="134" y="40" style="fill:var(--terra);animation-delay:.5s">?</text>'),
    // 7 · two gauges that do not match, see-saw
    gauges: V('<path class="k-line" d="M20 74 A32 32 0 0 1 84 74"/><line class="k-line k-red a-nd1" x1="52" y1="74" x2="52" y2="46"/><circle class="k-fill" cx="52" cy="74" r="4"/>' +
      '<path class="k-line" d="M116 74 A32 32 0 0 1 180 74"/><line class="k-line k-red a-nd2" x1="148" y1="74" x2="148" y2="46"/><circle class="k-fill" cx="148" cy="74" r="4"/>' +
      '<text class="k-sm" x="52" y="92">USED</text><text class="k-sm" x="148" y="92">MADE</text>' +
      '<g class="a-see"><path class="k-line" d="M40 104 H160"/></g><path class="k-fill" d="M100 106 l-8 11 h16z"/>'),
    // 8 · a tank draining unnoticed
    tank: V('<rect class="k-line" x="70" y="14" width="60" height="84" rx="8"/><rect class="k-wfill a-level" x="74" y="18" width="52" height="78" rx="5"/>' +
      '<path class="k-line" d="M100 98 v8"/><circle class="k-wfill a-drip" cx="100" cy="106" r="3"/><text class="k-txt a-blink" x="148" y="60" style="fill:var(--terra)">?</text><path class="k-line k-dim" d="M64 40 h-8 M64 70 h-8"/>'),
    // 9 · conveyor where the count skips
    belt: V('<rect class="k-line" x="20" y="78" width="160" height="12" rx="6"/><path class="k-line a-belt" d="M28 84 H172"/>' +
      '<g class="a-run"><rect class="k-box" x="22" y="56" width="22" height="20" rx="3"/></g><g class="a-run x2"><rect class="k-box" x="22" y="56" width="22" height="20" rx="3"/></g><g class="a-run x3"><rect class="k-box" x="22" y="56" width="22" height="20" rx="3"/></g>' +
      '<rect class="k-line" x="68" y="8" width="64" height="28" rx="6"/><text class="k-txt a-cnt" x="100" y="27" text-anchor="middle">041</text><text class="k-txt a-cnt c2" x="100" y="27" text-anchor="middle">042</text><text class="k-txt a-cnt c3" x="100" y="27" text-anchor="middle">045</text><text class="k-txt a-cnt c4" x="100" y="27" text-anchor="middle">046</text><text class="k-txt a-cnt c5" x="100" y="27" text-anchor="middle">049</text>'),
    // 10 · tile whose crack draws itself, shatters on hover
    crack: V('<polygon class="k-tile pc1" points="60,18 100,18 94,60 58,56"/><polygon class="k-tile pc2" points="100,18 142,18 144,56 94,60"/><polygon class="k-tile pc3" points="58,56 94,60 98,102 60,102"/><polygon class="k-tile pc4" points="94,60 144,56 142,102 98,102"/>' +
      '<path class="k-line k-red a-crack" pathLength="100" d="M100 18 L94 60 L98 102 M58 56 L94 60 L144 56"/>'),
    // 11 · totals that never add up, red numbers drifting
    money: V('<g class="a-bob" style="--x:3px;--y:-4px;--t:3s"><text class="k-txt" x="44" y="30">₹ 1,20,000</text></g><g class="a-bob" style="--x:-3px;--y:-5px;--t:3.6s"><text class="k-txt" x="44" y="48">+ ₹ 45,000</text></g><g class="a-bob" style="--x:4px;--y:-3px;--t:4s"><text class="k-txt" x="44" y="66">+ ₹ 6,500</text></g>' +
      '<path class="k-line" d="M44 74 H158"/><g class="a-dr" style="--x:8px;--y:-6px;--r:-3deg;--t:3.4s"><text class="k-txt k-redt" x="44" y="94">= ₹ 1,98,740 ?</text></g><g class="a-rise"><text class="k-txt k-redt" x="140" y="60">−₹ 700</text></g>'),
    // 12 · two counters flickering with a red difference
    counters: V('<rect class="k-line" x="14" y="22" width="76" height="52" rx="7"/><text class="k-sm" x="52" y="38">SYSTEM</text><text class="k-big a-fl" x="52" y="62">300</text><text class="k-big a-fl f2" x="52" y="62">298</text>' +
      '<rect class="k-line" x="110" y="22" width="76" height="52" rx="7"/><text class="k-sm" x="148" y="38">SHELF</text><text class="k-big a-fl" x="148" y="62">212</text><text class="k-big a-fl f2" x="148" y="62">215</text>' +
      '<text class="k-big a-fl f3" x="100" y="100" style="fill:var(--terra)">−88</text>'),
    // 13 · truck stuck at the gate, ticking clock
    gate: V('<rect class="k-fill" x="30" y="32" width="9" height="72"/><g class="a-arm"><rect class="k-redf" x="38" y="38" width="62" height="8" rx="2"/></g>' +
      '<g class="a-jit"><rect class="k-box" x="104" y="62" width="40" height="30" rx="4"/><path class="k-line" d="M144 70 h14 l9 11 v11 h-23z"/><circle class="k-fill" cx="116" cy="96" r="6"/><circle class="k-fill" cx="156" cy="96" r="6"/></g>' +
      '<circle class="k-line" cx="170" cy="28" r="16"/><line class="k-line k-red a-hand" x1="170" y1="28" x2="170" y2="16"/><circle class="k-fill" cx="170" cy="28" r="2"/>'),
    // 14 · contact cards and sticky notes flying around
    cards: V('<g class="a-dr" style="--x:22px;--y:10px;--r:24deg;--t:4.4s"><rect class="k-card" x="26" y="26" width="44" height="30" rx="4"/><circle class="k-fill" cx="38" cy="38" r="6"/><path class="k-line k-dim" d="M48 36 h16 M48 44 h12"/></g>' +
      '<g class="a-dr" style="--x:-20px;--y:14px;--r:-28deg;--t:5.2s"><rect class="k-card" x="120" y="24" width="44" height="30" rx="4"/><circle class="k-fill" cx="132" cy="36" r="6"/><path class="k-line k-dim" d="M142 34 h16 M142 42 h12"/></g>' +
      '<g class="a-dr" style="--x:16px;--y:-14px;--r:40deg;--t:3.8s"><rect class="k-note" x="82" y="46" width="26" height="26" rx="2"/><path class="k-line k-dim" d="M87 56 h16 M87 63 h10"/></g>' +
      '<g class="a-dr" style="--x:-18px;--y:-12px;--r:-35deg;--t:5.6s"><rect class="k-card" x="30" y="76" width="44" height="30" rx="4"/><circle class="k-fill" cx="42" cy="88" r="6"/><path class="k-line k-dim" d="M52 86 h16 M52 94 h12"/></g>' +
      '<g class="a-dr" style="--x:14px;--y:-16px;--r:30deg;--t:4.8s"><rect class="k-note" x="132" y="72" width="26" height="26" rx="2"/><path class="k-line k-dim" d="M137 82 h16 M137 89 h10"/></g>')
  };
  items.forEach(function (it) { $('.chaos', it).innerHTML = ART[it.getAttribute('data-art')] || ''; });

  /* ---------- which face is turned toward you ---------- */
  function setLive(i) {
    faces.forEach(function (f, k) { f.classList.toggle('live', k === i); });
    navLis.forEach(function (l, k) { l.classList.toggle('on', k === i); });
  }
  setLive(0);

  /* ---------- reduced motion / no GSAP: everything already fixed, stacked ---------- */
  if (rm || !gsap || !ST) {
    items.forEach(function (it) { it.style.setProperty('--p', 1); });
    faces.forEach(function (f) { f.classList.add('live'); });
    drum.classList.add('static');
    return;
  }

  /* ---------- entrance: raw lumps tumble into the mill ---------- */
  var lumpsHost = $('#rawDrop');
  var COLORS = ['#a77b5a', '#d9b3a0', '#e9e4d8', '#f3efe6', '#8d5d43'];
  function poly() { var n = 7, p = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, r = 38 + Math.random() * 12; p.push((50 + Math.cos(a) * r).toFixed(0) + '% ' + (50 + Math.sin(a) * r).toFixed(0) + '%'); } return 'polygon(' + p.join(',') + ')'; }
  CO.once(stage, function () {
    var lumps = [];
    for (var i = 0; i < 10; i++) {
      var l = document.createElement('i'); l.className = 'lump';
      var s = 16 + Math.random() * 20; l.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (28 + Math.random() * 44) + '%;--c:' + COLORS[i % COLORS.length] + ';clip-path:' + poly();
      lumpsHost.appendChild(l); lumps.push(l);
    }
    gsap.fromTo(lumps, { y: -170, rotation: function () { return Math.random() * 200 - 100; }, opacity: 1 },
      { y: function () { return 40 + Math.random() * 90; }, rotation: function () { return Math.random() * 360; }, duration: 0.85, ease: 'power2.in', stagger: 0.1,
        onComplete: function () { gsap.to(lumps, { scale: 0, opacity: 0, duration: 0.35, stagger: 0.03, onComplete: function () { lumps.forEach(function (x) { x.remove(); }); } }); } });
  }, '0px 0px -15% 0px');

  /* ---------- scroll ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', function () {
    var R = function () { return faces[0].offsetHeight / (2 * Math.tan(Math.PI / 5)); };
    gsap.set(drumIn, { z: function () { return -R(); }, rotationX: 0 });
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: stage, start: 'top top+=76', end: function () { return '+=' + Math.round(innerHeight * 3.8); }, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function () { setLive(clamp(Math.round(gsap.getProperty(drumIn, 'rotationX') / 72), 0, 4)); }
      }
    });
    faces.forEach(function (f, i) {
      var at = i * 3.4, mine = $$('.pitem', f);
      if (i > 0) tl.to(drumIn, { rotationX: i * 72, duration: 1, ease: 'power2.inOut' }, at);
      tl.to(mine, { '--p': 1, duration: 0.8, stagger: 0.4 }, at + (i > 0 ? 1.05 : 0.3));
    });
    tl.to({}, { duration: 0.4 });
    return function () { setLive(0); };
  });
  mm.add('(max-width: 899px)', function () {
    items.forEach(function (it) {
      gsap.to(it, { '--p': 1, ease: 'none', scrollTrigger: { trigger: it, start: 'top 84%', end: 'top 42%', scrub: 0.4 } });
    });
    faces.forEach(function (f) { CO.watch(f, function () { f.classList.add('live'); }, function () { f.classList.remove('live'); }); });
  });
})();
