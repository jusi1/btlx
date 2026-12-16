/*
 * btl-nav.js – Haus-Schaltfläche oben rechts: zurück zur Startseite „btl Planungstools“.
 * Einbinden im <head>:  <script src="btl-nav.js" data-tool="<kürzel>"></script>
 * Optional: data-home="<Adresse der Startseite>" (Standard: claude.ai-Artifact der Startseite)
 * Easy/Expert wird an die Startseite mitgegeben.
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var HOME = (me && me.getAttribute('data-home')) || 'https://claude.ai/artifact/Q3Axa2MUVzkzvJfe8C6Y3r';
  var external = /^https?:/i.test(HOME);

  var css = document.createElement('style');
  css.textContent =
    '#btlhome{flex:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;' +
    'width:38px;height:38px;border-radius:10px;color:#fff;text-decoration:none;vertical-align:middle;' +
    'background:linear-gradient(135deg,#DC325A,#8E306A 55%,#2D2D7D);box-shadow:0 2px 8px rgba(18,17,48,.22);' +
    'transition:filter .15s,box-shadow .15s}' +
    '#btlhome:hover{filter:brightness(1.1);box-shadow:0 4px 14px rgba(18,17,48,.32)}' +
    '#btlhome:focus-visible{outline:3px solid #DC325A;outline-offset:2px}' +
    '#btlhome svg{width:20px;height:20px;display:block}' +
    '#btlhome.fixed{position:fixed;top:8px;right:10px;z-index:1000}' +
    '@media print{#btlhome{display:none!important}}' +
    '@media (prefers-reduced-motion:reduce){#btlhome{transition:none}}';
  (document.head || document.documentElement).appendChild(css);

  function mode() {
    var m = 'easy';
    try { m = localStorage.getItem('btlMode') || m; } catch (e) {}
    return m === 'expert' ? 'expert' : 'easy';
  }

  function build() {
    var a = document.createElement('a');
    a.id = 'btlhome';
    a.href = HOME;
    a.title = 'Zur Startseite btl Planungstools';
    a.setAttribute('aria-label', 'Zur Startseite btl Planungstools');
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M3 11.2 12 3.5l9 7.7M5.5 9.3V20h4.7v-5.6h3.6V20h4.7V9.3');
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2.2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p); a.appendChild(svg);
    a.addEventListener('click', function () { a.href = HOME.split('#')[0] + '#' + mode(); });
    return a;
  }

  // PDF-Button der Kopfzeile suchen: sichtbar, im oberen Bereich, Text enthält „PDF“
  function findPdf() {
    var list = document.querySelectorAll('button, a');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.id === 'btlhome' || !/\bPDF\b/.test(b.textContent || '')) continue;
      if (b.closest('dialog, [role=dialog], .modal, .dlg, #dlg')) continue;
      var r = b.getBoundingClientRect();
      if (r.width && r.height && r.top >= 0 && r.top < 220) return b;
    }
    return null;
  }

  function place() {
    if (document.getElementById('btlhome')) return true;
    var pdf = findPdf();
    if (!pdf) return false;
    var btn = build();
    var h = Math.round(pdf.getBoundingClientRect().height);
    if (h >= 28 && h <= 56) { btn.style.width = btn.style.height = h + 'px'; }
    pdf.insertAdjacentElement('afterend', btn);
    return true;
  }

  function start() {
    if (place()) return;
    // falls die Kopfzeile erst per Skript entsteht: kurz warten, sonst oben rechts fest einblenden
    var mo = new MutationObserver(function () { if (place()) { mo.disconnect(); clearTimeout(t); } });
    mo.observe(document.body, { childList: true, subtree: true });
    var t = setTimeout(function () {
      mo.disconnect();
      if (!place()) { var b = build(); b.classList.add('fixed'); document.body.appendChild(b); }
    }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
