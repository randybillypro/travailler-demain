/* Mouvement au défilement : apparitions, image qui se déploie, section épinglée, texte mot à mot, compteurs */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  // Apparition au défilement
  var rev = [].slice.call(d.querySelectorAll('.reveal'));
  function show(el) {
    el.classList.add('in');
    setTimeout(function () { el.classList.add('done'); }, 1400);
  }
  if (reduce || !('IntersectionObserver' in window)) {
    rev.forEach(function (e) { e.classList.add('in', 'done'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (e) { io.observe(e); });
  }

  // Compteurs
  var counters = [].slice.call(d.querySelectorAll('[data-count]'));
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = clamp((ts - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * e).toLocaleString('fr-FR') + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  // Texte mot à mot
  var scrubs = [].slice.call(d.querySelectorAll('[data-scrub]'));
  scrubs.forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = d.createElement('span');
      s.className = 'w' + (reduce ? ' on' : '');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(d.createTextNode(' '));
    });
    el._w = el.querySelectorAll('.w');
  });

  // Éléments pilotés par le défilement
  var zooms = [].slice.call(d.querySelectorAll('[data-zoom]'));
  var morphs = [].slice.call(d.querySelectorAll('[data-morph]'));
  var wide = window.matchMedia('(min-width: 900px)');
  var ticking = false;

  function frame() {
    var vh = window.innerHeight;
    if (!reduce) {
      zooms.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = clamp((vh * 0.95 - r.top) / (vh * 0.65), 0, 1);
        el.style.setProperty('--p', p.toFixed(3));
      });
      if (wide.matches) {
        morphs.forEach(function (el) {
          var r = el.getBoundingClientRect();
          var p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
          el.style.setProperty('--p', p.toFixed(3));
        });
      }
      scrubs.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = clamp((vh * 0.85 - r.top) / (vh * 0.45 + r.height * 0.3), 0, 1);
        var n = Math.round(p * el._w.length);
        for (var i = 0; i < el._w.length; i++) el._w[i].classList.toggle('on', i < n);
      });
    }
    ticking = false;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();
})();
