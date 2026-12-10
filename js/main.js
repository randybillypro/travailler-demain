/* Travailler demain — comportements (amélioration progressive : le site reste lisible sans JS) */
(function () {
  'use strict';
  var d = document;

  // Date du jour
  try {
    var fmt = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    fmt = fmt.charAt(0).toUpperCase() + fmt.slice(1);
    d.querySelectorAll('[data-today]').forEach(function (el) { el.textContent = fmt; });
  } catch (e) {}

  // Menu hamburger
  var toggle = d.querySelector('.menu-toggle');
  var menu = d.getElementById('menu');
  if (toggle && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Fermer' : 'Menu';
    };
    toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  }

  // Barre de progression + retour en haut
  var bar = d.querySelector('.progress');
  var top = d.querySelector('.to-top');
  var ticking = false;
  function update() {
    var h = d.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var y = window.pageYOffset || h.scrollTop;
    if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    if (top) top.classList.toggle('show', y > 600);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
  if (top) top.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var skip = d.querySelector('.skip'); if (skip) skip.focus({ preventScroll: true });
  });

  // Partage
  var url = encodeURIComponent(window.location.href.split('#')[0]);
  var text = encodeURIComponent(d.title);
  var targets = {
    x: 'https://twitter.com/intent/tweet?url=' + url + '&text=' + text,
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + url,
    linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + url
  };
  d.querySelectorAll('[data-share]').forEach(function (a) {
    var t = targets[a.getAttribute('data-share')];
    if (t) { a.href = t; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });

  // Impression
  d.querySelectorAll('.print-btn').forEach(function (b) {
    b.addEventListener('click', function () { try { window.print(); } catch (e) {} });
  });
})();
