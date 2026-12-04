/* =========================================================
   CeramicOS — rail.js
   The factory-walkthrough layer:
   - a "Station N of 13" chip above each station's heading
   - a journey tracker pill with a little 3D tile that changes
     state as you walk down the line (clay, slurry, powder,
     pressed, ... shipped). Click it for the list of stations.
   Station names and numbers come from data-station attributes
   in index.html, so the copy stays in one place.
   ========================================================= */
(function () {
  'use strict';
  var CO = window.CO, $ = CO.$, $$ = CO.$$;
  var secs = $$('[data-station]');
  if (!secs.length) return;
  var total = secs.length;
  var COPY = { of: ' of ', station: 'Station ', label: 'Factory journey: stations' };

  /* ----- station chips ----- */
  secs.forEach(function (s) {
    var head = $('.sec-head, .mod-head, .about-copy', s);
    if (!head) return;
    var chip = document.createElement('p'); chip.className = 'station';
    var b = document.createElement('b'); b.textContent = COPY.station + s.getAttribute('data-station') + COPY.of + total;
    var n = document.createElement('span'); n.textContent = s.getAttribute('data-station-name');
    chip.appendChild(b); chip.appendChild(n); head.insertBefore(chip, head.firstChild);
  });

  /* ----- what the little tile looks like at each station (clay -> shipped) ----- */
  var LOOK = [
    ['linear-gradient(135deg,#a77b5a,#7a553b)', '38% 62% 46% 54% / 50% 40% 60% 50%', 1.0],    // 1 raw clay lump
    ['radial-gradient(circle at 35% 30%,#fff7e6,#d9c7a4 60%,#b39a6e)', '50%', 1.0],         // 2 slurry droplet / granule
    ['linear-gradient(135deg,#cdbfa3,#a99a7c)', '6px', 0.62],                               // 3 pressed (flat)
    ['linear-gradient(135deg,#d8cdb6,#c2b595)', '8px', 0.7],                                // 4 drying
    ['linear-gradient(135deg,#2fe0cc,#00806f 60%,#05403a)', '8px', 0.7],                    // 5 glazed
    ['repeating-linear-gradient(45deg,#0a9c8c 0 5px,#f5f0e7 5px 10px)', '8px', 0.7],       // 6 printed
    ['linear-gradient(135deg,#ffb066,#d0663f)', '8px', 0.7],                                // 7 fired
    ['linear-gradient(135deg,#2fe0cc,#00806f 60%,#05403a)', '2px', 0.7],                    // 8 sized / squared
    ['linear-gradient(135deg,#7ff0e0,#0a9c8c)', '3px', 0.7],                                // 9 polished / inspected
    ['linear-gradient(135deg,#f5f0e7,#cfe8e4)', '8px', 0.7],                                // 10 graded
    ['linear-gradient(135deg,#c9a273,#a07d4e)', '4px', 1.0],                                // 11 boxed
    ['linear-gradient(135deg,#d4b182,#9a7646)', '3px', 1.0],                                // 12 warehouse
    ['linear-gradient(135deg,#2fe0cc,#00806f 60%,#05403a)', '8px', 0.7]                     // 13 shipped
  ];

  /* ----- tracker ----- */
  var box = document.createElement('div'); box.className = 'jtrack'; box.id = 'jtrack';
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'jt-btn glass'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'jtList');
  btn.innerHTML = '<span class="jt-tile" aria-hidden="true"></span><span class="jt-txt"><small></small><b></b></span><svg class="ic" aria-hidden="true"><use href="#i-chev"/></svg>';
  var list = document.createElement('ol'); list.className = 'jt-list glass'; list.id = 'jtList'; list.hidden = true; list.setAttribute('aria-label', COPY.label);
  secs.forEach(function (s) {
    var li = document.createElement('li'), a = document.createElement('a'), i = document.createElement('i'), t = document.createElement('span');
    a.href = '#' + s.id; i.textContent = s.getAttribute('data-station'); t.textContent = s.getAttribute('data-station-name');
    a.appendChild(i); a.appendChild(t); li.appendChild(a); list.appendChild(li);
  });
  box.appendChild(btn); box.appendChild(list); document.body.appendChild(box);
  var tile = $('.jt-tile', btn), small = $('small', btn), name = $('.jt-txt b', btn), links = $$('a', list);

  function toggle(open) { list.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  btn.addEventListener('click', function () { toggle(list.hidden); });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { toggle(false); btn.focus(); } });

  /* ----- follow the scroll ----- */
  var cur = -1, ticking = false;
  function update() {
    ticking = false;
    var line = innerHeight * 0.4, idx = -1, frac = 0;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      if (r.top <= line && r.bottom > line) { idx = i; frac = (line - r.top) / r.height; break; }
    }
    box.classList.toggle('show', idx > -1);
    if (idx < 0) return;
    if (idx !== cur) {
      cur = idx;
      var L = LOOK[idx] || LOOK[LOOK.length - 1];
      tile.style.setProperty('--tb', L[0]); tile.style.setProperty('--tr', L[1]); tile.style.setProperty('--ts', L[2]);
      small.textContent = COPY.station + secs[idx].getAttribute('data-station') + COPY.of + total;
      name.textContent = secs[idx].getAttribute('data-station-name');
      links.forEach(function (a, k) { a.classList.toggle('on', k === idx); if (k === idx) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    }
    if (!CO.rm && !CO.paused) tile.style.setProperty('--ry', (-40 + frac * 80).toFixed(1) + 'deg');   // the tile turns as you scroll through a station
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
