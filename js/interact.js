/* Interactions : fenêtre de source au clic, filtre par source, onglets de l’oral */
(function () {
  'use strict';
  var d = document;
  var DATA = window.SOURCES_DATA || [];
  var pop = d.getElementById('pop');
  var current = null;

  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  function closePop(returnFocus) {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    if (current) { current.setAttribute('aria-expanded', 'false'); if (returnFocus) current.focus(); }
    current = null;
  }

  function openPop(btn) {
    var n = parseInt(btn.getAttribute('data-src'), 10);
    var s = DATA.filter(function (x) { return x.n === n; })[0];
    if (!s || !pop) return;
    if (current === btn && !pop.hidden) { closePop(true); return; }
    if (current) current.setAttribute('aria-expanded', 'false');
    current = btn;
    btn.setAttribute('aria-expanded', 'true');

    pop.className = 'popover s' + n;
    pop.textContent = '';
    var close = el('button', 'pop-close', '×');
    close.type = 'button'; close.setAttribute('aria-label', 'Fermer');
    close.addEventListener('click', function () { closePop(true); });
    pop.appendChild(close);
    pop.appendChild(el('span', 'kicker', s.type));
    pop.appendChild(el('h4', null, s.media));
    pop.appendChild(el('p', 'pop-note', btn.getAttribute('data-note') || s.note));
    pop.appendChild(el('p', 'pop-title', '« ' + s.titre + ' »'));
    var act = el('div', 'pop-actions');
    var open = el('a', 'btn', 'Ouvrir la source ↗');
    open.href = s.url; open.target = '_blank'; open.rel = 'noopener noreferrer';
    var fiche = el('a', 'btn ghost', 'Voir la fiche');
    fiche.href = s.fiche;
    act.appendChild(open); act.appendChild(fiche);
    pop.appendChild(act);
    pop.setAttribute('aria-label', 'Source : ' + s.media);
    pop.hidden = false;

    if (window.innerWidth < 600) {
      pop.classList.add('sheet');
    } else {
      var r = btn.getBoundingClientRect();
      var w = pop.offsetWidth, h = pop.offsetHeight;
      var left = clamp(r.left, 12, window.innerWidth - w - 12);
      var top = r.bottom + 8;
      if (top + h > window.innerHeight - 8 && r.top - h - 8 > 8) top = r.top - h - 8;
      pop.style.left = (left + window.pageXOffset) + 'px';
      pop.style.top = (top + window.pageYOffset) + 'px';
    }
    open.focus({ preventScroll: true });
  }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  d.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.cite');
    if (c) { e.preventDefault(); openPop(c); return; }
    if (pop && !pop.hidden && !e.target.closest('#pop')) closePop(false);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(true); });
  window.addEventListener('resize', function () { closePop(false); });

  // Filtre « une source à la fois »
  var lgs = [].slice.call(d.querySelectorAll('.lg'));
  lgs.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-focus');
      var already = b.getAttribute('aria-pressed') === 'true';
      lgs.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      if (f === '0' || already) { d.body.removeAttribute('data-focus'); }
      else { d.body.setAttribute('data-focus', f); b.setAttribute('aria-pressed', 'true'); }
    });
  });

  // Onglets de l’oral
  var tabs = [].slice.call(d.querySelectorAll('.tabs [role=tab]'));
  if (tabs.length) {
    var panels = tabs.map(function (t) { return d.getElementById(t.getAttribute('aria-controls')); });
    var select = function (i, focus, push) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (push) { try { history.replaceState(null, '', '#' + tabs[i].id.replace('tab-', '')); } catch (e) {} }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select((i + tabs.length - 1) % tabs.length, true, true); }
      });
    });
    var fromHash = function () {
      var h = (location.hash || '').replace('#', '');
      var i = tabs.map(function (t) { return t.id.replace('tab-', ''); }).indexOf(h);
      select(i >= 0 ? i : 0, false, false);
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
    var big = d.querySelector('.big-toggle');
    var oral = d.querySelector('.oral');
    if (big && oral) big.addEventListener('click', function () {
      var on = oral.classList.toggle('big');
      big.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
})();
