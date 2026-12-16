/*
 * btl-shim.js – gemeinsame Ergänzungen für die btl-Tools
 *
 * 1. Gemeinsame Navigationsleiste (nur wenn das Skript-Tag data-suite="planung" trägt):
 *    „← Startseite“ + direkter Wechsel zwischen den fünf Planungstools.
 *    Läuft überall: claude.ai, GitHub Pages, lokaler Webserver, iPhone-/iPad-App.
 *    data-home = Pfad zur Startseite (Standard: ../index.html)
 *
 * 2. Außerhalb von claude.ai: Ersatz für window.claude.use('downloads')
 *    (Browser: normaler Download, App: Teilen-Dialog). 'db' gibt es dort nicht –
 *    die Tools speichern dann lokal (in allen Tools als Rückfall eingebaut).
 *
 * 3. In der App: runder ⌂-Knopf zur Gesamt-Startseite auf Seiten ohne Leiste.
 */
(function () {
  'use strict';

  var me = document.currentScript;
  var attr = function (n) { return me ? me.getAttribute(n) : null; };
  var suite = attr('data-suite');
  var HOME = attr('data-home') || '../index.html';
  var nativeBridge =
    window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.btlSave;
  window.BTL_IN_APP = !!nativeBridge;

  /* ================= 1. Navigationsleiste ================= */
  var SUITES = {
    planung: {
      name: 'btl Planungstools',
      tools: [
        ['display-the-world', 'Display the World!', 'Projektion & Video'],
        ['make-some-noise', 'Make some Noise!', 'Ton'],
        ['light-it-up', 'Light it up!', 'Licht'],
        ['rig-it-up', 'Rig it up!', 'Rigging'],
        ['wire-it-up', 'Wire it up!', 'Verschaltung']
      ]
    }
  };
  var S = SUITES[suite];
  if (S) {
    var H = 34; // Höhe der Leiste in px
    var cur = (location.pathname.match(/\/([a-z-]+)\/(?:index\.html)?$/) || [])[1] || '';

    // Platz sofort reservieren, damit die Tools ihre 3D-Ansicht schon in der richtigen Größe anlegen
    var css = document.createElement('style');
    css.textContent =
      '#btlnav{position:relative;z-index:1000;height:' + H + 'px;display:flex;align-items:stretch;gap:2px;' +
      'padding:0 10px 0 max(10px,env(safe-area-inset-left));background:#121130;color:#fff;' +
      'font:600 13px/1 Manrope,system-ui,sans-serif;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;' +
      'white-space:nowrap;box-sizing:border-box;-webkit-text-size-adjust:100%}' +
      '#btlnav::-webkit-scrollbar{display:none}' +
      '#btlnav a{display:flex;align-items:center;gap:6px;padding:0 12px;color:rgba(255,255,255,.72);text-decoration:none;' +
      'border-bottom:3px solid transparent;border-top:3px solid transparent;flex:none}' +
      '#btlnav a:hover,#btlnav a:focus-visible{color:#fff;background:rgba(255,255,255,.07);outline:none}' +
      '#btlnav a[aria-current=page]{color:#fff;border-bottom-color:#DC325A;' +
      'border-image:linear-gradient(90deg,#DC325A,#8E306A,#2D2D7D) 0 0 1 0}' +
      '#btlnav .home{color:#fff;font-weight:800;background:linear-gradient(90deg,#DC325A,#8E306A 60%,#2D2D7D);' +
      'border-radius:7px;margin:5px 10px 5px 0;padding:0 12px;border:0}' +
      '#btlnav .home:hover,#btlnav .home:focus-visible{filter:brightness(1.12);background:linear-gradient(90deg,#DC325A,#8E306A 60%,#2D2D7D)}' +
      '#btlnav .sep{align-self:center;width:1px;height:16px;background:rgba(255,255,255,.25);margin:0 6px;flex:none}' +
      '#btlnav .sn{align-self:center;color:rgba(255,255,255,.45);font-weight:700;margin-right:4px;flex:none}' +
      '#btlnav small{font-weight:500;color:rgba(255,255,255,.45);font-size:11px}' +
      '@media (max-width:1100px){#btlnav small{display:none}}' +
      '@media (max-width:700px){#btlnav .sn{display:none}}' +
      // Tools mit Vollbild-Layout (#app = 100vh) um die Leistenhöhe kürzen
      'body>#app{height:calc(100vh - ' + H + 'px)!important;height:calc(100dvh - ' + H + 'px)!important}' +
      '@media print{#btlnav{display:none!important}body>#app{height:100vh!important}}';
    (document.head || document.documentElement).appendChild(css);

    var mode = function () {
      var m = 'easy';
      try { m = localStorage.getItem('btlMode') || m; } catch (e) {}
      return m === 'expert' ? 'expert' : 'easy';
    };

    var build = function () {
      var nav = document.createElement('nav');
      nav.id = 'btlnav';
      nav.setAttribute('aria-label', S.name);
      var home = document.createElement('a');
      home.className = 'home'; home.href = HOME; home.textContent = '← Startseite';
      home.title = 'Zurück zur Startseite ' + S.name;
      nav.appendChild(home);
      var sn = document.createElement('span'); sn.className = 'sn'; sn.textContent = S.name; nav.appendChild(sn);
      var sep = document.createElement('span'); sep.className = 'sep'; nav.appendChild(sep);
      S.tools.forEach(function (t) {
        var a = document.createElement('a');
        a.href = '../' + t[0] + '/index.html';
        a.dataset.tool = t[0];
        a.appendChild(document.createTextNode(t[1]));
        var s = document.createElement('small'); s.textContent = t[2]; a.appendChild(s);
        if (t[0] === cur) a.setAttribute('aria-current', 'page');
        nav.appendChild(a);
      });
      // Easy/Expert-Modus beim Wechsel mitgeben
      nav.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a');
        if (a && !e.defaultPrevented) a.href = a.getAttribute('href').split('#')[0] + '#' + mode();
      });
      return nav;
    };

    var insert = function () {
      if (!document.body || document.getElementById('btlnav')) return !!document.body;
      document.body.insertBefore(build(), document.body.firstChild);
      setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 0);
      return true;
    };
    if (!insert()) {
      var mo = new MutationObserver(function () { if (insert()) mo.disconnect(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
      document.addEventListener('DOMContentLoaded', function () { insert(); mo.disconnect(); });
    }
  }

  /* ================= 3. App: ⌂-Knopf auf Seiten ohne Leiste ================= */
  if (nativeBridge && !S && attr('data-homebtn') !== 'off' && /\/[a-z-]+\/(index\.html)?$/.test(location.pathname)) {
    document.addEventListener('DOMContentLoaded', function () {
      var b = document.createElement('a');
      b.href = HOME;
      b.setAttribute('aria-label', 'Zur Startseite');
      b.textContent = '⌂';
      b.style.cssText = 'position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:2147483647;width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;font:700 22px system-ui;color:#fff;text-decoration:none;background:linear-gradient(135deg,#DC325A,#8E306A,#2D2D7D);box-shadow:0 4px 14px rgba(0,0,0,.35);opacity:.9';
      document.body.appendChild(b);
    });
  }

  /* ================= 2. Downloads außerhalb von claude.ai ================= */
  if (window.claude && window.claude.use) return; // in claude.ai: echte Funktionen nutzen

  function guessType(n) {
    n = String(n || '').toLowerCase();
    if (/\.pdf$/.test(n)) return 'application/pdf';
    if (/\.png$/.test(n)) return 'image/png';
    if (/\.jpe?g$/.test(n)) return 'image/jpeg';
    if (/\.csv$/.test(n)) return 'text/csv';
    if (/\.json$/.test(n)) return 'application/json';
    if (/\.html?$/.test(n)) return 'text/html';
    if (/\.xlsx$/.test(n)) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    if (/\.zip$/.test(n)) return 'application/zip';
    if (/\.svg$/.test(n)) return 'image/svg+xml';
    return 'application/octet-stream';
  }

  function toBlob(data, filename) {
    if (data instanceof Blob) return data;
    var type = guessType(filename);
    if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) return new Blob([data], { type: type });
    if (typeof data === 'string') {
      var m = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(data);
      if (m) {
        if (m[2]) {
          var bin = atob(m[3]), u = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          return new Blob([u], { type: m[1] || type });
        }
        return new Blob([decodeURIComponent(m[3])], { type: m[1] || type });
      }
      return new Blob([data], { type: type });
    }
    return new Blob([JSON.stringify(data)], { type: 'application/json' });
  }

  function blobToBase64(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { var s = String(r.result); res(s.slice(s.indexOf(',') + 1)); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(blob);
    });
  }

  var pending = {}, seq = 0;
  // Antwort der App (Teilen-Dialog geschlossen)
  window.__btlSaveDone = function (id, ok, msg) {
    var p = pending[id]; if (!p) return; delete pending[id];
    ok ? p.res() : p.rej(new Error(msg || 'cancelled'));
  };

  var downloads = {
    save: function (opts) {
      opts = opts || {};
      var name = String(opts.filename || opts.name || 'download').replace(/[\\/:*?"<>|]/g, '_');
      var blob = toBlob(opts.data, name);
      if (nativeBridge) {
        return blobToBase64(blob).then(function (b64) {
          return new Promise(function (res, rej) {
            var id = ++seq; pending[id] = { res: res, rej: rej };
            nativeBridge.postMessage({ id: id, filename: name, mime: blob.type || guessType(name), base64: b64 });
          });
        });
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
      return Promise.resolve();
    }
  };

  window.claude = window.claude || {};
  window.claude.use = function (cap) {
    if (cap === 'downloads') return Promise.resolve(downloads);
    return Promise.reject(new Error('Funktion "' + cap + '" ist außerhalb von claude.ai nicht verfügbar'));
  };
})();
