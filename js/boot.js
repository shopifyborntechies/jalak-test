/* =========================================================
   CeramicOS — boot.js
   The libraries load from pinned CDN URLs (see index.html).
   If any of them failed, load the local copy from vendor/, then
   load the app scripts in order once the DOM is parsed.
   ========================================================= */
(function () {
  'use strict';
  var LIBS = [
    ['gsap', 'vendor/gsap.min.js'],
    ['ScrollTrigger', 'vendor/ScrollTrigger.min.js'],
    ['Lenis', 'vendor/lenis.min.js'],
    ['Motion', 'vendor/motion.js'] // local only; removed once the old section code is rewritten
  ];
  var APP = ['js/core.js', 'js/intro.js', 'js/themefx.js', 'js/hero.js', 'js/sections.js', 'js/problem.js', 'js/modules.js', 'js/rail.js'];

  function load(src) {
    return new Promise(function (res) {
      var s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = function () { res(true); };
      s.onerror = function () { console.warn('[CeramicOS] could not load ' + src); res(false); };
      document.head.appendChild(s);
    });
  }

  function go() {
    var chain = Promise.resolve();
    LIBS.forEach(function (l) {
      chain = chain.then(function () { if (!window[l[0]]) return load(l[1]); });
    });
    // injected together: they download in parallel and still run in order (async = false)
    chain.then(function () { APP.forEach(load); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
