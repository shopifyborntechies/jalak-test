/* =========================================================
   CeramicOS — core.js
   Shared helpers (window.CO), Lenis + ScrollTrigger sync, theme
   (with circular view transition), pause-animations toggle,
   navbar (dropdown, drawer, active section), progress bar,
   magnetic cursor with context labels, magnetic buttons,
   card spotlight borders, ripple, CTA analytics events.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var rm = root.classList.contains('rm');
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var hasGSAP = typeof gsap !== 'undefined';
  if (hasGSAP && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  // "lite" = phones and weaker machines get CSS-only backgrounds and the CSS 3D hero.
  // Override while testing with ?fx=full or ?fx=lite.
  function isLite() {
    var q = location.search;
    if (/fx=full/.test(q)) return false;
    if (/fx=lite/.test(q)) return true;
    var cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8, net = navigator.connection;
    return cores <= 4 || mem <= 4 || !!(net && net.saveData) ||
      window.matchMedia('(max-width:899px)').matches || window.matchMedia('(pointer:coarse)').matches;
  }

  var CO = window.CO = {
    rm: rm, fine: fine, lite: isLite(), $: $, $$: $$,
    gsap: hasGSAP ? gsap : null, ST: hasGSAP ? ScrollTrigger : null,
    M: window.Motion || {}, lenis: null, scrollVelocity: 0,
    paused: root.classList.contains('paused'),
    // resolves when the factory intro has revealed the page (immediately if there is no intro)
    introDone: null, resolveIntro: null,
    // run cb once when el first enters the viewport
    once: function (el, cb, margin) {
      if (!el) return;
      if (!('IntersectionObserver' in window)) { cb(); return; }
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); cb(); }
      }, { rootMargin: margin || '0px 0px -12% 0px', threshold: 0.01 });
      io.observe(el);
    },
    // run onEnter()/onLeave() when el is visible / hidden (for looping work)
    watch: function (el, onEnter, onLeave) {
      var io = new IntersectionObserver(function (es) { es[0].isIntersecting ? onEnter() : onLeave && onLeave(); });
      io.observe(el);
      return io;
    },
    fmt: function (n) { return Number(n).toLocaleString('en-IN'); },
    // privacy-friendly events: a DOM event anyone can listen to, plus Plausible if the site adds it
    track: function (name, detail) {
      try { window.dispatchEvent(new CustomEvent('ceramicos:event', { detail: Object.assign({ name: name }, detail || {}) })); } catch (e) {}
      try { if (window.plausible) window.plausible(name, { props: detail || {} }); } catch (e) {}
    }
  };
  CO.introDone = new Promise(function (res) { CO.resolveIntro = res; });
  if (!root.classList.contains('intro-on')) CO.resolveIntro();

  /* ---------- Lenis smooth scrolling ---------- */
  if (!rm && typeof Lenis !== 'undefined') {
    var lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: !CO.paused });
    CO.lenis = lenis;
    if (hasGSAP) {
      lenis.on('scroll', function (e) { CO.scrollVelocity = e.velocity; ScrollTrigger.update(); });
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    if (root.classList.contains('intro-on')) lenis.stop();
  }

  function scrollToTarget(hash) {
    var el = hash === '#top' ? document.body : $(hash);
    if (!el) return;
    if (CO.lenis) CO.lenis.scrollTo(hash === '#top' ? 0 : el, { offset: -(parseInt(getComputedStyle(root).getPropertyValue('--nav-h')) || 68) + 6, duration: 1.6 });
    else el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
  }
  CO.scrollTo = scrollToTarget;

  document.addEventListener('click', function (e) {
    var cta = e.target.closest('[data-cta]');
    if (cta) CO.track('cta_click', { id: cta.getAttribute('data-cta') });
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.length < 2) return;
    var t = h === '#top' ? true : $(h);
    if (!t) return;
    e.preventDefault();
    closeDrawer(); closeDD();
    scrollToTarget(h);
    try { history.replaceState(null, '', h); } catch (er) {}
  });

  /* ---------- theme (circular reveal where View Transitions exist) ---------- */
  var themeBtn = $('#themeBtn');
  function applyTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('ceramicos-theme', next); } catch (e) {}
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', next === 'dark' ? '#0b1212' : '#f5f0e7');
  }
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !rm && !CO.paused) {
      var r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var vt = document.startViewTransition(function () { applyTheme(next); });
      vt.ready.then(function () {
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(150vmax at ' + x + 'px ' + y + 'px)'] },
          { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    } else applyTheme(next);
  });

  /* ---------- pause animations (WCAG 2.2.2) ---------- */
  var pauseBtn = $('#pauseBtn');
  function setPaused(p) {
    CO.paused = p;
    root.classList.toggle('paused', p);
    pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
    pauseBtn.setAttribute('aria-label', p ? 'Play animations' : 'Pause animations');
    if (CO.lenis) CO.lenis.options.smoothWheel = !p;
    try { localStorage.setItem('ceramicos-pause', p ? '1' : '0'); } catch (e) {}
    window.dispatchEvent(new CustomEvent('co:pause', { detail: p }));
  }
  pauseBtn.addEventListener('click', function () { setPaused(!CO.paused); });
  if (CO.paused) { pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.setAttribute('aria-label', 'Play animations'); }

  /* ---------- navbar: dropdown + drawer ---------- */
  var dd = $('#modulesDD'), ddBtn = $('.dd-btn', dd);
  function openDD() { dd.classList.add('open'); ddBtn.setAttribute('aria-expanded', 'true'); }
  function closeDD() { dd.classList.remove('open'); ddBtn.setAttribute('aria-expanded', 'false'); }
  ddBtn.addEventListener('click', function () { dd.classList.contains('open') ? closeDD() : openDD(); });
  if (fine) { var ddT; dd.addEventListener('mouseenter', function () { clearTimeout(ddT); openDD(); }); dd.addEventListener('mouseleave', function () { ddT = setTimeout(closeDD, 160); }); }
  document.addEventListener('click', function (e) { if (!dd.contains(e.target)) closeDD(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDD(); closeDrawer(); } });

  var burger = $('#burger'), drawer = $('#drawer');
  function openDrawer() { drawer.hidden = false; burger.setAttribute('aria-expanded', 'true'); burger.querySelector('use').setAttribute('href', '#i-close'); if (CO.lenis) CO.lenis.stop(); }
  function closeDrawer() { if (drawer.hidden) return; drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.querySelector('use').setAttribute('href', '#i-menu'); if (CO.lenis) CO.lenis.start(); }
  burger.addEventListener('click', function () { drawer.hidden ? openDrawer() : closeDrawer(); });
  drawer.addEventListener('click', function (e) { if (e.target === drawer) closeDrawer(); });

  /* ---------- scroll progress + active section + FAB ---------- */
  var bar = $('#progressBar'), fab = $('#fab');
  var sections = $$('[data-section]');
  var navLinks = $$('[data-nav]');
  var moduleIds = ['orders', 'catalog', 'logistics', 'inventory', 'crm', 'accounting', 'dashboard', 'team', 'mobile'];
  var navMap = { problem: '_', top: '_' };
  var cssBar = root.classList.contains('sd');
  var ticking = false, lastActive = '';

  function onScroll() {
    ticking = false;
    if (!cssBar) {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    }
    // active section: the one crossing 40% of the viewport height
    var cur = 'top', line = innerHeight * 0.4;
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= line && r.bottom > line) cur = sections[i].getAttribute('data-section');
    }
    if (cur !== lastActive) {
      lastActive = cur;
      var key = navMap[cur] || cur;
      navLinks.forEach(function (l) {
        var k = l.getAttribute('data-nav');
        var on = k === key || (k === 'modules' && moduleIds.indexOf(key) > -1);
        l.classList.toggle('active', on);
        if (on) l.setAttribute('aria-current', k === 'modules' ? 'true' : 'location'); else l.removeAttribute('aria-current');
      });
    }
    // floating button hides near the top and while the contact section is on screen
    var c = $('#contact').getBoundingClientRect();
    var hide = c.top < innerHeight * 0.7 || scrollY < innerHeight * 0.5;
    fab.style.opacity = hide ? '0' : '1';
    fab.style.pointerEvents = hide ? 'none' : 'auto';
    fab.style.transform = hide ? 'translateY(20px)' : '';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  fab.style.transition = 'opacity .3s, transform .4s';
  onScroll();

  /* ---------- magnetic cursor with context labels (desktop only) ---------- */
  if (fine && !rm && hasGSAP) {
    root.classList.add('has-cursor');
    var cur = $('#cursor');
    var dot = $('.cursor-dot', cur), ring = $('.cursor-ring', cur), lab = $('.cursor-label', cur);
    var dx = gsap.quickTo(dot, 'x', { duration: 0.05 }), dy = gsap.quickTo(dot, 'y', { duration: 0.05 });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
    var lx = gsap.quickTo(lab, 'x', { duration: 0.35, ease: 'power3' }), ly = gsap.quickTo(lab, 'y', { duration: 0.35, ease: 'power3' });
    var sel = 'a,button,input,textarea,[data-magnetic],.swatch,.node,.tank,.av,.step,.ship,.lead-card,.hstep,.truck,.stat,.htile';
    var AUTO = [['.swatch', 'View'], ['.node', 'Open']];   // default labels; data-cursor="…" on any element overrides
    var lastT = null, magEl = null;
    function cursorTarget(t) {
      lastT = t;
      var lbl = '', l = t.closest && t.closest('[data-cursor]');
      if (l) lbl = l.getAttribute('data-cursor');
      else for (var i = 0; i < AUTO.length; i++) if (t.closest && t.closest(AUTO[i][0])) { lbl = AUTO[i][1]; break; }
      lab.textContent = lbl;
      cur.classList.toggle('has-label', !!lbl);
      cur.classList.toggle('big', !lbl && !!(t.closest && t.closest(sel)));
      magEl = t.closest ? t.closest('[data-magnetic]') : null;
    }
    window.addEventListener('pointermove', function (e) {
      if (e.target !== lastT) cursorTarget(e.target);
      var x = e.clientX, y = e.clientY;
      dx(x); dy(y);
      if (magEl) { var r = magEl.getBoundingClientRect(); x += (r.left + r.width / 2 - x) * 0.3; y += (r.top + r.height / 2 - y) * 0.3; }
      rx(x); ry(y); lx(x); ly(y);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { cur.style.opacity = 0; });
    document.documentElement.addEventListener('pointerenter', function () { cur.style.opacity = 1; });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !rm && hasGSAP) {
    $$('[data-magnetic]').forEach(function (el) {
      var qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.38); qy((e.clientY - (r.top + r.height / 2)) * 0.5);
      });
      el.addEventListener('pointerleave', function () { qx(0); qy(0); });
    });
  }

  /* ---------- card spotlight border (follows the cursor) ---------- */
  if (fine && !rm) {
    var SPOT = '.feat li,.stat,.curtain-card,.widget,.mock,.form,.acc-item,.ship';
    document.addEventListener('pointermove', function (e) {
      var h = e.target.closest && e.target.closest(SPOT);
      if (!h) return;
      if (!h.classList.contains('spot-host')) {
        h.classList.add('spot-host');
        var s = document.createElement('i'); s.className = 'spot'; s.setAttribute('aria-hidden', 'true'); h.appendChild(s);
      }
      var r = h.getBoundingClientRect();
      h.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      h.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- button ripple ---------- */
  $$('.ripple').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      if (rm || !hasGSAP) return;
      var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
      var d = document.createElement('span');
      d.className = 'rip';
      d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      b.appendChild(d);
      gsap.to(d, { scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: function () { d.remove(); } });
    });
  });
})();
