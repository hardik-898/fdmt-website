/* ============================================================
   FDMT ADMIN PANEL — logo ya footer line pe 5 baar tap karo (ya URL ke end me #admin lagao).
   Koi database nahi: saari edits content.json me jaati hain.
   Draft is device pe auto-save hota hai; "Publish" karne pe sabko dikhta hai.
   ============================================================ */
(function () {
  'use strict';
  var H = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CFG = window.CONFIG = window.CONFIG || {}, ORIG = JSON.parse(JSON.stringify(CFG));
  var PAGES = [['index', 'Home'], ['about', 'About'], ['products', 'Products'], ['materials', 'Materials'], ['industries', 'Industries'], ['capabilities', 'Capabilities'], ['quality', 'Quality'], ['certifications', 'Certifications'], ['standards-and-grades', 'Standards & grades'], ['how-to-order', 'How to order'], ['careers', 'Careers'], ['contact', 'Contact']];
  var PAGE = (location.pathname.split('/').pop() || 'index').replace(/\.html?$/, '') || 'index';
  var TXT = 'h1,h2,h3,h4,h5,h6,p,li,td,th,dt,dd,label,blockquote,figcaption,summary,.eyebrow,.tag,.badge,.lead,.stat b,.stat span,.logo small,.copy>span,.btn,nav.main a,.dock a,footer a,.menu a,.dd>a';
  var BLOCK = '.plate,.step,li,tr';
  var LK = { tel: 'tel', wa: 'whatsapp', mail: 'email', map: 'mapLink' };
  var LKL = { tel: 'Call number (+91…, bina space)', wa: 'WhatsApp number (bina +)', mail: 'Email', map: 'Google Maps link' };
  var D = { v: 1, ts: 0, pin: '', config: {}, theme: {}, logo: '', hero: '', pages: {} };
  var dirty = false, editing = false, previewing = false, texts = [], imgs = [], saveT;

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function P() { return D.pages[PAGE] || (D.pages[PAGE] = {}); }
  function hs(s) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
  function toText(el) {
    var c = el.cloneNode(true);
    $$('span.fire-text', c).forEach(function (s) { s.replaceWith('*' + s.textContent + '*'); });
    $$('br', c).forEach(function (b) { b.replaceWith('\n'); });
    return c.textContent.trim();
  }
  function fromText(t) { return esc(t).replace(/\*([^*\n]+)\*/g, '<span class="fire-text">$1</span>').replace(/\n/g, '<br>'); }
  function fld(l, id, v, t, list) { return '<label>' + l + '</label><input id="' + id + '" type="' + (t || 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (list ? ' list="' + list + '"' : '') + ' autocomplete="off">'; }
  function g(id) { return $('#' + id).value; }
  var store = {
    open: function (cb) { try { var q = indexedDB.open('fx', 1); q.onupgradeneeded = function () { q.result.createObjectStore('s'); }; q.onsuccess = function () { cb(q.result); }; q.onerror = function () { cb(); }; } catch (e) { cb(); } },
    get: function (k) { return new Promise(function (r) { store.open(function (db) { if (!db) return r(); try { var x = db.transaction('s').objectStore('s').get(k); x.onsuccess = function () { r(x.result); }; x.onerror = function () { r(); }; } catch (e) { r(); } }); }); },
    set: function (k, v) { return new Promise(function (r) { store.open(function (db) { if (!db) return r(); try { var t = db.transaction('s', 'readwrite'); t.objectStore('s').put(v, k); t.oncomplete = function () { r(true); }; t.onerror = function () { r(); }; } catch (e) { r(); } }); }); }
  };
  function saveDraft() { clearTimeout(saveT); saveT = setTimeout(function () { store.set('draft', { dirty: dirty, data: D }); }, 150); }
  function touch() { dirty = true; saveDraft(); dot(); }
  function dot() { var d = $('#fx-dot'); if (d) d.style.display = dirty ? 'inline-block' : 'none'; }
  function toast(m) { var t = $('#fx-toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fx-toast' })); t.textContent = m; t.style.opacity = 1; clearTimeout(t._t); t._t = setTimeout(function () { t.style.opacity = 0; }, 3200); }
  function img2data(file, max, png) {
    return new Promise(function (ok, no) {
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'), x;
          c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
          x = c.getContext('2d'); if (!png) { x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); }
          x.drawImage(im, 0, 0, c.width, c.height);
          ok(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82));
        };
        im.onerror = function () { no(new Error('Image padh nahi payi')); }; im.src = fr.result;
      };
      fr.onerror = no; fr.readAsDataURL(file);
    });
  }

  /* ---------- CSS ---------- */
  var css = '.fx-wait body{visibility:hidden}.logo,.copy{touch-action:manipulation}' +
    '.logo-plate.fx-limg{padding:0!important;background:none!important;box-shadow:none!important;border:0!important;display:flex;align-items:center}.logo-plate.fx-limg::before,.logo-plate.fx-limg::after{display:none!important}.logo-plate.fx-limg img{height:44px;width:auto;max-width:210px;object-fit:contain;display:block}' +
    '.photo.has-img span{display:none}body:not(.fx-edit) .fx-hid,.fx-prev .fx-hid{display:none!important}' +
    'body.fx-edit{padding-top:46px}.fx-edit header.top{top:46px}.fx-edit:not(.fx-prev) .rv,.fx-edit:not(.fx-prev) .step{opacity:1!important;transform:none!important}' +
    '.fx-edit:not(.fx-prev) .fx-t,.fx-edit:not(.fx-prev) .fx-i,.fx-edit:not(.fx-prev) .logo-plate{outline:1px dashed rgba(255,154,31,.55);outline-offset:2px;cursor:pointer}' +
    '.fx-edit:not(.fx-prev) .fx-t:hover,.fx-edit:not(.fx-prev) .fx-i:hover,.fx-edit:not(.fx-prev) .logo-plate:hover{outline:2px solid #ffc247;background-color:rgba(255,154,31,.12)}' +
    '.fx-edit:not(.fx-prev) .fx-hid{opacity:.35;outline:2px dashed #ff3b3b}' +
    '#fx-bar{position:fixed;top:0;left:0;right:0;height:46px;z-index:100000;display:flex;gap:6px;align-items:center;padding:6px 8px;background:#17181b;border-bottom:2px solid #ff5a00;font:600 13px system-ui,sans-serif;overflow-x:auto;box-sizing:border-box}' +
    '#fx-bar button,#fx-bar select{height:34px;border:0;border-radius:6px;padding:0 12px;background:#2e3035;color:#eee;font:inherit;white-space:nowrap;cursor:pointer;flex:none}#fx-bar select{max-width:150px}#fx-bar .pri{background:#ff5a00;color:#fff}#fx-bar .sp{flex:1}' +
    '#fx-dot{display:none;width:8px;height:8px;border-radius:50%;background:#ffe14d;margin-left:6px}' +
    '#fx-sheet{position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.65);display:flex;align-items:flex-end;justify-content:center;font:15px system-ui,sans-serif;color:#e8e8ea}' +
    '.fx-box{width:100%;max-width:560px;max-height:90vh;display:flex;flex-direction:column;background:#17181b;border:1px solid #333;border-radius:14px 14px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.6)}' +
    '@media(min-width:700px){#fx-sheet{align-items:center}.fx-box{border-radius:14px}}' +
    '.fx-h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #2a2b30}.fx-h button{background:none;border:0;color:#aaa;font-size:20px;cursor:pointer}' +
    '.fx-b{padding:6px 16px 14px;overflow:auto;-webkit-overflow-scrolling:touch}.fx-b h4{margin:20px 0 2px;color:#ff9a1f;font-size:13px;text-transform:uppercase;letter-spacing:.08em}' +
    '.fx-b label{display:block;margin:12px 0 4px;color:#9a9ea6;font-size:12px;text-transform:uppercase;letter-spacing:.06em}' +
    '.fx-b input,.fx-b textarea,.fx-b select{width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #3a3c42;background:#0d0d0f;color:#fff;font:16px system-ui}.fx-b input[type=color]{height:42px;padding:2px}.fx-b input[type=file]{padding:8px}' +
    '.fx-b small,.fx-b p{display:block;color:#8a8e96;margin:6px 0 0;line-height:1.45;font-size:13px}' +
    '.fx-f{display:flex;gap:8px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid #2a2b30;flex-wrap:wrap}.fx-f button{flex:1;min-width:90px;min-height:42px;border:0;border-radius:8px;background:#2e3035;color:#fff;font:600 14px system-ui;cursor:pointer}.fx-f button.pri{background:#ff5a00}.fx-f button.dng{background:#4a1f1f}' +
    '.fx-pv{height:150px;border-radius:8px;background:#000 center/contain no-repeat;border:1px solid #333;margin-top:6px}' +
    '#fx-toast{position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:100002;background:#000;color:#fff;border:1px solid #ff5a00;padding:10px 16px;border-radius:8px;font:14px system-ui;max-width:90vw;text-align:center;opacity:0;transition:opacity .3s;pointer-events:none}' +
    '@media(max-width:560px){#fx-bar .lb{display:none}}';
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  /* ---------- apply content to page ---------- */
  function bind() {
    $$('[data-bind]').forEach(function (el) { if (CFG[el.dataset.bind]) el.textContent = CFG[el.dataset.bind]; });
    $$('[data-link]').forEach(function (el) {
      var t = el.dataset.link;
      if (t === 'tel') el.href = 'tel:' + CFG.tel;
      if (t === 'wa') el.href = 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent('Hello ' + CFG.company + ', I have a casting enquiry.');
      if (t === 'mail') el.href = 'mailto:' + CFG.email;
      if (t === 'map') el.href = CFG.mapLink;
    });
  }
  function applyLogo() {
    $$('.logo-plate').forEach(function (p) {
      if (D.logo) { p.classList.add('fx-limg'); p.innerHTML = '<img alt="' + esc(CFG.brand || '') + '" src="' + D.logo + '">'; }
      else if (p.classList.contains('fx-limg')) { p.classList.remove('fx-limg'); p.textContent = CFG.brand; }
    });
  }
  function applyTheme() { ['fire', 'fire2', 'ember'].forEach(function (k) { if (D.theme[k]) H.style.setProperty('--' + k, D.theme[k]); else H.style.removeProperty('--' + k); }); }
  function applyHero() {
    var h = $('.hero'); if (!h) return; var v = $('video', h);
    if (D.hero) { h.style.background = '#09090a url("' + D.hero + '") center/cover no-repeat'; if (v) v.style.display = 'none'; }
    else { h.style.background = ''; if (v) v.style.display = ''; }
  }
  function setHide(el, x) {
    if (el.__ht) { el.__ht.classList.remove('fx-hid'); el.__ht = null; }
    if (x) { var t = x == 2 ? (el.closest(BLOCK) || el) : el; t.classList.add('fx-hid'); el.__ht = t; }
  }
  function applyText(el, o) {
    if (!o || (o.o && el.__o && o.o !== el.__o)) return;
    if (o.t != null && !el.dataset.bind && el.dataset.count == null) el.innerHTML = fromText(o.t);
    if (el.dataset.count != null && o.n != null) { el.dataset.count = o.n; el.dataset.suffix = o.s || ''; el.textContent = Number(o.n).toLocaleString('en-IN') + (o.s || ''); }
    if (o.h != null && el.tagName === 'A' && !el.dataset.link) el.setAttribute('href', o.h);
    if (o.c) { el.classList.toggle('steel', o.c.indexOf('steel') > -1); el.classList.toggle('sm', o.c.indexOf('sm') > -1); }
    setHide(el, o.x);
  }
  function applyImg(el, o) {
    if (el.tagName === 'IMG') el.src = (o && o.d) || el.__os;
    else if (o && o.d) { el.style.setProperty('--img', 'url("' + o.d + '")'); el.classList.add('has-img'); }
    else { el.style.setProperty('--img', el.__oi || 'none'); el.classList.remove('has-img'); }
    setHide(el, o && o.x);
  }
  function apply() {
    Object.keys(D.config).forEach(function (k) { CFG[k] = D.config[k]; });
    bind(); applyLogo(); applyTheme(); applyHero();
    var p = D.pages[PAGE] || {};
    texts.forEach(function (el, i) { applyText(el, p['t' + i]); });
    imgs.forEach(function (el, i) { applyImg(el, p['i' + i]); });
  }
  function scan() {
    $$(TXT).forEach(function (el) {
      if (el.closest('#fx-bar,#fx-sheet,svg') || el.classList.contains('burger')) return;
      if (!(el.textContent || '').trim()) return;
      for (var i = 0; i < el.children.length; i++) { var c = el.children[i]; if (!(c.tagName === 'BR' || (c.tagName === 'SPAN' && c.classList.contains('fire-text')))) return; }
      el.__fx = texts.length; texts.push(el); el.classList.add('fx-t');
      el.__o = toText(el).slice(0, 24); el.__ot = toText(el); el.__oht = el.innerHTML; el.__oc = el.className; el.__oh = el.getAttribute('href');
    });
    $$('.photo,img').forEach(function (el) {
      if (el.closest('#fx-bar,#fx-sheet,.logo-plate')) return;
      el.__im = imgs.length; imgs.push(el); el.classList.add('fx-i');
      if (el.tagName === 'IMG') el.__os = el.getAttribute('src'); else el.__oi = el.style.getPropertyValue('--img');
    });
  }

  /* ---------- bottom sheet ---------- */
  function closeSheet() { var s = $('#fx-sheet'); if (s) s.remove(); }
  function sheet(title, html, btns) {
    closeSheet();
    var s = document.createElement('div'); s.id = 'fx-sheet';
    s.innerHTML = '<div class="fx-box"><div class="fx-h"><b>' + title + '</b><button class="fx-x" aria-label="Close">✕</button></div><div class="fx-b">' + html + '</div><div class="fx-f"></div></div>';
    btns.forEach(function (b) { var x = document.createElement('button'); x.textContent = b.t; x.className = b.c || ''; x.onclick = function () { b.fn(s); }; $('.fx-f', s).appendChild(x); });
    $('.fx-x', s).onclick = closeSheet;
    s.addEventListener('mousedown', function (e) { if (e.target === s) closeSheet(); });
    document.body.appendChild(s);
    var i = $('textarea,input[type=text],input[type=password]', s); if (i && matchMedia('(pointer:fine)').matches) i.focus();
    return s;
  }
  var HIDE = '<label>Dikhana / chhupana</label><select id="fx-x"><option value="0">Dikhao</option><option value="1">Sirf ye chhupao</option><option value="2">Poora card / block chhupao</option></select>';
  var PGLIST = '<datalist id="fx-pages">' + PAGES.map(function (p) { return '<option value="' + p[0] + '.html">'; }).join('') + '<option value="contact.html#quote"><option value="https://"></datalist>';

  /* ---------- editors ---------- */
  function editText(el) {
    var i = el.__fx, bk = el.dataset.bind, lk = el.dataset.link, isA = el.tagName === 'A', cn = el.dataset.count != null, isBtn = el.classList.contains('btn');
    var o = P()['t' + i] || {}, cur = bk ? (CFG[bk] || '') : (o.t != null ? o.t : toText(el)), h = PGLIST;
    if (cn) h += fld('Number', 'fx-n', o.n != null ? o.n : el.dataset.count, 'number') + fld('Suffix (jaise kg ya +)', 'fx-s', o.s != null ? o.s : (el.dataset.suffix || ''));
    else h += '<label>Text</label><textarea id="fx-t" rows="' + Math.min(9, Math.max(2, cur.split('\n').length + 1 + Math.floor(cur.length / 40))) + '">' + esc(cur) + '</textarea><small>Orange highlight ke liye *word* likho. Nayi line ke liye Enter.</small>';
    if (isA && !lk) h += fld('Link (page ya URL)', 'fx-h', o.h != null ? o.h : (el.getAttribute('href') || ''), 'text', 'fx-pages');
    if (lk) h += fld(LKL[lk], 'fx-l', CFG[LK[lk]] || '') + '<small>Ye poori site ke sabhi ' + (lk === 'wa' ? 'WhatsApp' : lk === 'tel' ? 'Call' : lk === 'mail' ? 'email' : 'map') + ' buttons ke liye badlega.</small>';
    if (isBtn) {
      var cs = o.c || [el.classList.contains('steel') ? 'steel' : '', el.classList.contains('sm') ? 'sm' : ''];
      h += '<label>Button ka rang</label><select id="fx-cc"><option value="">Orange (fire)</option><option value="steel"' + (cs.indexOf('steel') > -1 ? ' selected' : '') + '>Steel (grey)</option></select>' +
        '<label>Button size</label><select id="fx-cs"><option value="">Normal</option><option value="sm"' + (cs.indexOf('sm') > -1 ? ' selected' : '') + '>Chhota</option></select>';
    }
    h += HIDE;
    var s = sheet(isA || isBtn ? 'Button / link edit' : cn ? 'Number edit' : 'Text edit', h, [
      { t: 'Save', c: 'pri', fn: function () {
        var n = { o: el.__o }, p = P();
        if (cn) { n.n = +g('fx-n') || 0; n.s = g('fx-s'); }
        else { var v = g('fx-t'); if (bk) { D.config[bk] = v; CFG[bk] = v; bind(); applyLogo(); } else if (v !== el.__ot) n.t = v; }
        if (isA && !lk) { var hv = g('fx-h'); if (hv !== el.__oh) n.h = hv; }
        if (lk) { D.config[LK[lk]] = g('fx-l'); CFG[LK[lk]] = g('fx-l'); bind(); }
        if (isBtn) { n.c = [g('fx-cc'), g('fx-cs')].filter(Boolean); }
        n.x = +g('fx-x') || 0;
        if (Object.keys(n).every(function (k) { return k === 'o' || (k === 'x' && !n.x); }) && !isBtn) delete p['t' + i]; else p['t' + i] = n;
        resetText(el, true); applyText(el, n); touch(); closeSheet();
      } },
      { t: 'Original wapas', fn: function () { resetText(el); delete P()['t' + i]; if (bk) { delete D.config[bk]; CFG[bk] = ORIG[bk]; bind(); applyLogo(); } touch(); closeSheet(); } },
      { t: 'Cancel', fn: closeSheet }
    ]);
    $('#fx-x', s).value = String(o.x || 0);
  }
  function resetText(el, keepBind) {
    if (el.dataset.count == null && !el.dataset.bind) el.innerHTML = el.__oht;
    el.className = el.__oc; if (el.__oh != null && !el.dataset.link) el.setAttribute('href', el.__oh);
    setHide(el, 0);
  }
  function editImg(el) {
    var i = el.__im, p = P(), o = p['i' + i] || {}, data = o.d || '';
    var s = sheet('Photo badlo', '<div id="fx-pv" class="fx-pv"></div><label>Nayi photo (gallery / camera se)</label><input type="file" id="fx-f" accept="image/*"><small>Photo apne aap chhoti (max 1600px) ho jaati hai taaki site tez chale.</small>' + fld('Ya photo ka link paste karo', 'fx-u', /^data:/.test(data) ? '' : data) + HIDE, [
      { t: 'Save', c: 'pri', fn: function () {
        var n = {}, u = g('fx-u').trim(); if (u || data) n.d = u || data; n.x = +g('fx-x') || 0;
        if (!n.d && !n.x) delete p['i' + i]; else p['i' + i] = n;
        applyImg(el, n); touch(); closeSheet();
      } },
      { t: 'Original wapas', fn: function () { delete p['i' + i]; applyImg(el, null); touch(); closeSheet(); } },
      { t: 'Cancel', fn: closeSheet }
    ]);
    var pv = $('#fx-pv', s); $('#fx-x', s).value = String(o.x || 0);
    function show() { pv.style.backgroundImage = data ? 'url("' + data + '")' : (el.tagName === 'IMG' ? 'url("' + el.__os + '")' : (el.__oi || 'none')); }
    show();
    $('#fx-f', s).onchange = function (e) { var f = e.target.files[0]; if (!f) return; img2data(f, 1600).then(function (d) { data = d; $('#fx-u', s).value = ''; show(); }).catch(function (er) { toast(er.message); }); };
  }
  function editLogo() {
    var logo = D.logo;
    var s = sheet('Logo edit', fld('Brand text (logo ke andar)', 'fx-b1', CFG.brand) + fld('Button pe hathode ka stamp text', 'fx-b2', CFG.stampText) +
      '<label>Logo photo (PNG/JPG) — text ki jagah dikhegi</label><input type="file" id="fx-f" accept="image/*"><div id="fx-pv" class="fx-pv"></div><small>Transparent PNG sabse acha rahta hai.</small>', [
      { t: 'Save', c: 'pri', fn: function () { D.config.brand = CFG.brand = g('fx-b1'); D.config.stampText = CFG.stampText = g('fx-b2'); D.logo = logo; bind(); applyLogo(); touch(); closeSheet(); } },
      { t: 'Logo photo hatao', fn: function () { logo = ''; D.logo = ''; show(); } },
      { t: 'Cancel', fn: closeSheet }
    ]);
    var pv = $('#fx-pv', s); function show() { pv.style.backgroundImage = logo ? 'url("' + logo + '")' : 'none'; } show();
    $('#fx-f', s).onchange = function (e) { var f = e.target.files[0]; if (!f) return; img2data(f, 500, true).then(function (d) { logo = d; show(); }).catch(function (er) { toast(er.message); }); };
  }
  function editHero(back) {
    var hero = D.hero;
    var s = sheet('Hero (top) background photo', '<p>Photo lagane pe hero ka video band ho jaata hai. Video ke liye <b>hero.mp4</b> file hosting me daalo.</p><label>Hero photo</label><input type="file" id="fx-f" accept="image/*"><div id="fx-pv" class="fx-pv"></div>', [
      { t: 'Save', c: 'pri', fn: function () { D.hero = hero; applyHero(); touch(); closeSheet(); } },
      { t: 'Photo hatao', fn: function () { hero = ''; show(); } },
      { t: 'Cancel', fn: closeSheet }
    ]);
    var pv = $('#fx-pv', s); function show() { pv.style.backgroundImage = hero ? 'url("' + hero + '")' : 'none'; } show();
    $('#fx-f', s).onchange = function (e) { var f = e.target.files[0]; if (!f) return; img2data(f, 1920).then(function (d) { hero = d; show(); }).catch(function (er) { toast(er.message); }); };
  }
  function cssColor(v) { var c = document.createElement('canvas').getContext('2d'); c.fillStyle = '#000'; c.fillStyle = getComputedStyle(H).getPropertyValue('--' + v).trim() || '#ff5a00'; return c.fillStyle; }
  function settings() {
    var F = [['company', 'Company name'], ['phone', 'Phone (site pe jaisa dikhana hai)'], ['tel', 'Call button number (+91…, bina space)'], ['whatsapp', 'WhatsApp number (bina +, country code ke saath)'], ['email', 'Email'], ['address', 'Address', 1], ['hours', 'Working hours'], ['mapLink', 'Google Maps link'], ['web3formsKey', 'Web3Forms key (quote form email ke liye)']];
    var h = '<h4>Business details</h4>' + F.map(function (f) { return f[2] ? '<label>' + f[1] + '</label><textarea id="fx-c-' + f[0] + '" rows="2">' + esc(CFG[f[0]] || '') + '</textarea>' : fld(f[1], 'fx-c-' + f[0], CFG[f[0]]); }).join('') +
      '<h4>Colors</h4>' + fld('Main rang (orange)', 'fx-k1', cssColor('fire'), 'color') + fld('Doosra rang (light orange)', 'fx-k2', cssColor('fire2'), 'color') + fld('Highlight rang', 'fx-k3', cssColor('ember'), 'color') +
      '<h4>Hero photo</h4><p>Top ka bada background.</p>' +
      '<h4>Admin PIN</h4>' + fld('Naya PIN (khali = wahi rahe)', 'fx-pin', '', 'password') + '<small>PIN sirf edit screen lock karta hai. Publish tabhi hota hai jab tumhare paas GitHub token / hosting access ho.</small>';
    var s = sheet('Site settings', h, [
      { t: 'Save', c: 'pri', fn: function () {
        var old = { phone: CFG.phone, tel: CFG.tel, whatsapp: CFG.whatsapp };
        F.forEach(function (f) { var v = g('fx-c-' + f[0]); if (v !== (CFG[f[0]] || '')) { D.config[f[0]] = v; CFG[f[0]] = v; } });
        if (CFG.phone !== old.phone) {
          var d = CFG.phone.replace(/\D/g, ''); if (d.length === 10) d = '91' + d;
          if (CFG.tel === old.tel) D.config.tel = CFG.tel = '+' + d;
          if (CFG.whatsapp === old.whatsapp) D.config.whatsapp = CFG.whatsapp = d;
        }
        [['fire', 'fx-k1'], ['fire2', 'fx-k2'], ['ember', 'fx-k3']].forEach(function (k) { var v = g(k[1]); if (v !== cssColor(k[0])) D.theme[k[0]] = v; });
        var pin = g('fx-pin'); if (pin) { if (pin.length < 4) return toast('PIN kam se kam 4 digit ka rakho'); D.pin = hs('fdmt:' + pin); }
        bind(); applyLogo(); applyTheme(); touch(); closeSheet(); toast('Settings save ho gayi');
      } },
      { t: 'Hero photo', fn: function () { editHero(); } },
      { t: 'Rang reset', fn: function () { D.theme = {}; applyTheme(); touch(); closeSheet(); } },
      { t: 'PIN hatao', c: 'dng', fn: function () { D.pin = ''; touch(); closeSheet(); toast('PIN hata diya'); } },
      { t: 'Cancel', fn: closeSheet }
    ]);
  }

  /* ---------- publish ---------- */
  function build() { D.ts = Date.now(); return JSON.stringify(D); }
  function publish() {
    var gh = {}; try { gh = JSON.parse(localStorage.getItem('fx-gh') || '{}'); } catch (e) { }
    var mb = (JSON.stringify(D).length / 1048576).toFixed(2);
    sheet('Publish — sabko dikhane ke liye',
      '<p>Abhi ke changes sirf is device pe <b>draft</b> hain. Publish karne pe <b>content.json</b> (' + mb + ' MB) update hoti hai, jo sab visitors ko dikhti hai.</p>' +
      '<h4>Option A — GitHub se seedha</h4><p>Site GitHub repo pe hai (GitHub Pages / Netlify / Vercel) to ye ek tap me ho jaata hai. Token: GitHub → Settings → Developer settings → Fine-grained token → sirf isi repo ka <b>Contents: Read & write</b>. Token sirf is device pe rehta hai.</p>' +
      fld('Repo (owner/naam)', 'fx-gr', gh.repo) + fld('Branch', 'fx-gb', gh.branch || 'main') + fld('Token', 'fx-gt', gh.token, 'password') +
      '<h4>Option B — File download</h4><p>content.json download karo aur hosting me purani content.json ki jagah daal do (index.html wale folder me).</p>', [
      { t: 'GitHub pe publish', c: 'pri', fn: function (s) {
        var cfg = { repo: g('fx-gr').trim(), branch: g('fx-gb').trim() || 'main', token: g('fx-gt').trim() };
        if (!cfg.repo || !cfg.token) return toast('Repo aur token daalo');
        localStorage.setItem('fx-gh', JSON.stringify(cfg)); toast('Publish ho raha hai…');
        var json = build(), api = 'https://api.github.com/repos/' + cfg.repo + '/contents/content.json', hd = { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json' };
        fetch(api + '?ref=' + encodeURIComponent(cfg.branch), { headers: hd }).then(function (r) {
          if (r.ok) return r.json().then(function (j) { return j.sha; });
          if (r.status === 404) return undefined; throw new Error('GitHub ' + r.status + ' — repo/token check karo');
        }).then(function (sha) {
          return fetch(api, { method: 'PUT', headers: hd, body: JSON.stringify({ message: 'Website content update (admin panel)', content: btoa(unescape(encodeURIComponent(json))), branch: cfg.branch, sha: sha }) });
        }).then(function (r) { if (!r.ok) throw new Error('Publish fail: ' + r.status); dirty = false; saveDraft(); dot(); closeSheet(); toast('Publish ho gaya ✔  Site pe 1–2 min me dikhega'); })
          .catch(function (er) { toast(er.message); });
      } },
      { t: 'content.json download', fn: function () {
        var b = new Blob([build()], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'content.json'; document.body.appendChild(a); a.click(); a.remove(); saveDraft();
        toast('Download ho gayi — ab hosting me upload karo');
      } },
      { t: 'Band karo', fn: closeSheet }
    ]);
  }

  /* ---------- admin bar + edit mode ---------- */
  function enter() {
    if (editing) return; editing = true; sessionStorage.setItem('fx-on', '1'); sessionStorage.setItem('fx-ok', '1'); localStorage.setItem('fx-adm', '1');
    document.body.classList.add('fx-edit'); closeSheet();
    var b = document.createElement('div'); b.id = 'fx-bar';
    b.innerHTML = '<select id="fx-pg" aria-label="Page">' + PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === PAGE ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>' +
      '<button data-a="pv">👁<span class="lb"> Preview</span></button><button data-a="st">⚙<span class="lb"> Settings</span></button><span class="sp"></span><button data-a="pub" class="pri">⬆<span class="lb"> Publish</span><i id="fx-dot"></i></button><button data-a="x">✕</button>';
    document.body.appendChild(b); dot();
    $('#fx-pg', b).onchange = function (e) { location.href = e.target.value + '.html'; };
    b.addEventListener('click', function (e) {
      var a = e.target.closest('button'); a = a && a.dataset.a; if (!a) return;
      if (a === 'pv') { previewing = !previewing; document.body.classList.toggle('fx-prev', previewing); toast(previewing ? 'Preview: site waisi dikhegi jaisi visitors ko' : 'Edit mode wapas'); }
      if (a === 'st') settings(); if (a === 'pub') publish();
      if (a === 'x') exit();
    });
    toast('Edit mode ON — kisi text, photo, logo ya button pe tap karo');
  }
  function exit() { editing = false; previewing = false; sessionStorage.removeItem('fx-on'); sessionStorage.removeItem('fx-ok'); document.body.classList.remove('fx-edit', 'fx-prev'); var b = $('#fx-bar'); if (b) b.remove(); closeSheet(); if (location.hash === '#admin') history.replaceState(null, '', location.pathname + location.search); }
  function openAdmin() {
    localStorage.setItem('fx-adm', '1');
    if (sessionStorage.getItem('fx-ok') === '1') return enter();
    if (!D.pin) return sheet('Admin panel', '<p>Pehli baar: apna PIN banao (4+ digit). Ye edit screen ko lock rakhega.</p>' + fld('Naya PIN', 'fx-p', '', 'password'), [
      { t: 'PIN set karke kholo', c: 'pri', fn: function () { var v = g('fx-p'); if (v.length < 4) return toast('PIN kam se kam 4 digit ka rakho'); D.pin = hs('fdmt:' + v); touch(); enter(); } },
      { t: 'Bina PIN ke kholo', fn: enter }]);
    sheet('Admin PIN', fld('PIN daalo', 'fx-p', '', 'password'), [{ t: 'Kholo', c: 'pri', fn: function () { if (hs('fdmt:' + g('fx-p')) === D.pin) enter(); else toast('PIN galat hai'); } }, { t: 'Cancel', fn: closeSheet }]);
    var i = $('#fx-p'); if (i) i.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('.fx-f .pri').click(); });
  }

  /* ---------- 5 taps ---------- */
  var tapN = 0, tapT = 0, tapTimer;
  window.addEventListener('click', function (e) {
    if (editing || !e.target.closest) return;
    var el = e.target.closest('.logo,.copy'); if (!el || e.__fxpass) return;
    var now = Date.now(); tapN = (now - tapT < 1200) ? tapN + 1 : 1; tapT = now; clearTimeout(tapTimer);
    if (tapN >= 5) { tapN = 0; e.preventDefault(); e.stopImmediatePropagation(); openAdmin(); return; }
    if (el.matches('.logo')) {                               // logo: thoda ruk ke normal click chalao
      e.preventDefault(); e.stopImmediatePropagation();
      tapTimer = setTimeout(function () { tapN = 0; var ev = new MouseEvent('click', { bubbles: true, cancelable: true }); ev.__fxpass = true; el.dispatchEvent(ev); }, 650);
    }
  }, true);

  /* ---------- edit-mode clicks ---------- */
  window.addEventListener('click', function (e) {
    if (!editing || previewing) return;
    var t = e.target; if (!t.closest || t.closest('#fx-bar,#fx-sheet,.burger')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    for (var n = t; n && n !== document.body; n = n.parentElement) {
      if (n.classList && n.classList.contains('logo-plate')) return editLogo();
      if (n.__fx != null) return editText(n);
      if (n.__im != null) return editImg(n);
    }
    if (t.closest('.hero')) editHero();
  }, true);
  document.addEventListener('submit', function (e) { if (editing && !previewing) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* ---------- boot ---------- */
  var adminDev = localStorage.getItem('fx-adm') === '1';
  Promise.all([
    fetch('content.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    adminDev ? store.get('draft') : null
  ]).then(function (a) {
    var pub = a[0], dr = a[1];
    if (dr && dr.dirty && dr.data) { D = dr.data; dirty = true; } else if (pub && typeof pub === 'object') D = pub;
    D.config = D.config || {}; D.theme = D.theme || {}; D.pages = D.pages || {}; D.logo = D.logo || ''; D.hero = D.hero || ''; D.pin = D.pin || '';
    scan(); apply(); H.classList.remove('fx-wait');
    if (sessionStorage.getItem('fx-on') === '1') enter(); else if (location.hash === '#admin') openAdmin();
  }).catch(function () { H.classList.remove('fx-wait'); });
  window.addEventListener('hashchange', function () { if (location.hash === '#admin' && !editing) openAdmin(); });
})();
