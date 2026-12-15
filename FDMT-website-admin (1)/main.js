/* FDMT Foundry — interactions */
(function () {
  'use strict';
  var C = window.CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- config binding ---------- */
  $$('[data-bind]').forEach(function (el) { if (C[el.dataset.bind]) el.textContent = C[el.dataset.bind]; });
  $$('[data-link]').forEach(function (el) {
    var t = el.dataset.link;
    if (t === 'tel') el.href = 'tel:' + C.tel;
    if (t === 'wa') el.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Hello ' + C.company + ', I have a casting enquiry.');
    if (t === 'mail') el.href = 'mailto:' + C.email;
    if (t === 'map') el.href = C.mapLink;
  });

  /* ---------- mobile nav ---------- */
  var burger = $('.burger'), nav = $('nav.main');
  if (burger) burger.addEventListener('click', function () {
    nav.classList.toggle('open');
    burger.textContent = nav.classList.contains('open') ? '✕' : '☰';
  });

  /* ---------- reveal on scroll ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  $$('.rv,.step').forEach(function (el) { io.observe(el); });

  /* ---------- counters ---------- */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', t0 = null;
      (function tick(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1800, 1), v = Math.floor(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString('en-IN') + (p === 1 ? suf : '');
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
      cio.unobserve(el);
    });
  }, { threshold: .5 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  /* ---------- timeline progress ---------- */
  var tl = $('.timeline');
  if (tl) {
    var upd = function () {
      var r = tl.getBoundingClientRect(), h = window.innerHeight;
      var p = (h * .6 - r.top) / r.height;
      tl.style.setProperty('--p', Math.max(0, Math.min(1, p)));
    };
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- hero video (falls back to sparks if file missing) ---------- */
  var hv = $('.hero video');
  if (hv) {
    hv.addEventListener('error', function () { hv.style.display = 'none'; }, true);
    var srcEl = hv.querySelector('source');
    if (srcEl) srcEl.addEventListener('error', function () { hv.style.display = 'none'; });
  }

  /* ---------- hero sparks (canvas) ---------- */
  var cv = $('.hero canvas');
  if (cv && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var cx = cv.getContext('2d'), W, H, P = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener('resize', size);
    var emit = function () {
      var fromPour = Math.random() < .55;
      var x = fromPour ? W * (.72 + Math.random() * .06) : Math.random() * W;
      var y = fromPour ? H * .62 : H + 10;
      var a = fromPour ? (-Math.PI / 2) + (Math.random() - .5) * 2.4 : (-Math.PI / 2) + (Math.random() - .5) * .6;
      var s = fromPour ? 2 + Math.random() * 6 : .6 + Math.random() * 1.6;
      P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, d: .004 + Math.random() * .012, r: .6 + Math.random() * 1.8, g: fromPour ? .09 : -.004 });
    };
    (function loop() {
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 3; i++) emit();
      for (var j = P.length - 1; j >= 0; j--) {
        var p = P[j]; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .995; p.life -= p.d;
        if (p.life <= 0 || p.y > H + 20) { P.splice(j, 1); continue; }
        var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, 'rgba(255,230,150,' + p.life + ')');
        g.addColorStop(.35, 'rgba(255,120,20,' + p.life * .8 + ')');
        g.addColorStop(1, 'rgba(255,40,0,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r * 5, 0, 6.283); cx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ============================================================
     HAMMER STRIKE — kisi bhi button pe tap karo: hathoda padta hai,
     spark udte hain, button pe "FDMT" stamp hota hai, phir action chalta hai.
     ============================================================ */
  var HAMMER_SVG =
    '<svg viewBox="0 0 200 80" width="200" height="80" xmlns="http://www.w3.org/2000/svg">' +
    '<defs>' +
    '<linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98450"/><stop offset=".5" stop-color="#7a4a22"/><stop offset="1" stop-color="#4a2a10"/></linearGradient>' +
    '<linearGradient id="hs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecef"/><stop offset=".35" stop-color="#8d9299"/><stop offset=".7" stop-color="#4a4e55"/><stop offset="1" stop-color="#25272b"/></linearGradient>' +
    '</defs>' +
    '<rect x="64" y="34" width="132" height="12" rx="5" fill="url(#hw)" stroke="#2a1608" stroke-width="1"/>' +
    '<path d="M70 38h120M70 42h120" stroke="rgba(0,0,0,.25)" stroke-width="1"/>' +
    '<rect x="6" y="8" width="66" height="64" rx="7" fill="url(#hs)" stroke="#0c0c0d" stroke-width="2"/>' +
    '<rect x="6" y="8" width="14" height="64" rx="5" fill="#2b2d31"/>' +
    '<rect x="58" y="8" width="14" height="64" rx="4" fill="#3b3e44"/>' +
    '<path d="M24 14h30" stroke="rgba(255,255,255,.65)" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>';

  var audioCtx;
  function clang() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var a = audioCtx, t = a.currentTime;
      var thud = a.createOscillator(), tg = a.createGain();
      thud.type = 'sine'; thud.frequency.setValueAtTime(170, t); thud.frequency.exponentialRampToValueAtTime(45, t + .18);
      tg.gain.setValueAtTime(.9, t); tg.gain.exponentialRampToValueAtTime(.001, t + .22);
      thud.connect(tg).connect(a.destination); thud.start(t); thud.stop(t + .25);
      [1180, 1760, 2640, 3420].forEach(function (f, i) {
        var o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; o.frequency.value = f * (1 + Math.random() * .01);
        g.gain.setValueAtTime(.16 / (i + 1), t); g.gain.exponentialRampToValueAtTime(.001, t + .5 + i * .12);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + .9);
      });
      var n = a.createBufferSource(), buf = a.createBuffer(1, a.sampleRate * .06, a.sampleRate), d = buf.getChannelData(0);
      for (var k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length);
      n.buffer = buf; var ng = a.createGain(); ng.gain.value = .5; n.connect(ng).connect(a.destination); n.start(t);
    } catch (e) { }
  }

  function sparks(x, y) {
    for (var i = 0; i < 18; i++) {
      var s = document.createElement('div'); s.className = 'spark';
      s.style.left = x + 'px'; s.style.top = y + 'px';
      document.body.appendChild(s);
      var ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 90;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 20;
      s.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + (dy + 50) + 'px) scale(.2)', opacity: 0 }
      ], { duration: 450 + Math.random() * 450, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
    }
  }

  var busy = false;
  function strike(el, done) {
    if (busy) return; busy = true;
    document.body.classList.add('striking');
    var r = el.getBoundingClientRect(), cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2;

    var h = document.createElement('div'); h.className = 'hammer'; h.innerHTML = HAMMER_SVG;
    h.style.left = (cx0 - 36) + 'px'; h.style.top = (cy0 - 40) + 'px'; h.style.opacity = 0;
    document.body.appendChild(h);

    var DUR = 800;
    h.animate([
      { transform: 'rotate(68deg)', opacity: 0, offset: 0 },
      { transform: 'rotate(68deg)', opacity: 1, offset: .12 },
      { transform: 'rotate(0deg)', opacity: 1, offset: .46, easing: 'cubic-bezier(.6,0,1,.6)' },
      { transform: 'rotate(-5deg)', opacity: 1, offset: .54 },
      { transform: 'rotate(0deg)', opacity: 1, offset: .62 },
      { transform: 'rotate(0deg)', opacity: 1, offset: .76 },
      { transform: 'rotate(50deg)', opacity: 0, offset: 1 }
    ], { duration: DUR, fill: 'forwards' });

    setTimeout(function () {                      /* IMPACT */
      clang();
      sparks(cx0, cy0);
      var w = Math.max(r.width, 96), ht = Math.max(r.height, 44);
      var st = document.createElement('div'); st.className = 'stamp'; st.textContent = C.stampText || 'FDMT';
      st.style.cssText += ';left:' + (cx0 - w / 2) + 'px;top:' + (cy0 - ht / 2) + 'px;width:' + w + 'px;height:' + ht + 'px;font-size:' + Math.max(15, Math.min(ht * .46, 26)) + 'px';
      document.body.appendChild(st);
      st.animate([
        { transform: 'scale(1.55)', opacity: 0, filter: 'brightness(3)' },
        { transform: 'scale(.94)', opacity: 1, filter: 'brightness(1.6)', offset: .35 },
        { transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' }
      ], { duration: 260, fill: 'forwards', easing: 'ease-out' });
      el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(5px) scale(.97)' }, { transform: 'translateY(0)' }], { duration: 220 });
      setTimeout(function () { st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); }, 480);
      setTimeout(function () { st.remove(); }, 720);
    }, DUR * .46);

    setTimeout(function () {
      h.remove(); busy = false; document.body.classList.remove('striking');
      done();
    }, DUR + 330);
  }

  /* intercept every button-like element */
  var SEL = '.btn,.dock a,nav.main a,.logo,.strike,button[type=submit]';
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest(SEL);
    if (!el || e.defaultPrevented) return;
    if (el.closest('form') && el.type === 'submit') return;       // forms handled below
    if (el.classList.contains('burger') || el.tagName === 'SUMMARY') return;
    if (el.matches('.dd>a') && matchMedia('(max-width:1020px)').matches === false) { /* parent menu link still goes to page */ }
    var href = el.getAttribute('href');
    if (!href || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    strike(el, function () {
      if (href.charAt(0) === '#') { var t = $(href); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
      else window.location.href = el.href;
    });
  });

  /* ---------- quote / career form ---------- */
  $$('form.quote').forEach(function (form) {
    var msg = $('.form-msg', form), btn = $('button[type=submit]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if ($('.hp', form) && $('.hp', form).value) return;           // spam trap
      strike(btn, function () {
        msg.textContent = 'Bhej raha hu…';
        var data = new FormData(form);
        data.append('access_key', C.web3formsKey);
        data.append('from_name', C.company + ' website');
        if (!C.web3formsKey || C.web3formsKey.indexOf('YOUR_') === 0) {
          var body = []; data.forEach(function (v, k) { if (k !== 'access_key' && k !== 'botcheck') body.push(k + ': ' + v); });
          window.location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(form.dataset.subject || 'Enquiry') + '&body=' + encodeURIComponent(body.join('\n'));
          msg.textContent = 'Email app khul raha hai — send daba do.';
          return;
        }
        fetch('https://api.web3forms.com/submit', { method: 'POST', body: data })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j.success) { msg.textContent = '✔ Mil gaya! Hum jald hi aapse contact karenge.'; form.reset(); }
            else msg.textContent = 'Kuch gadbad hui — WhatsApp ya call kar do.';
          })
          .catch(function () { msg.textContent = 'Network error — WhatsApp ya call kar do.'; });
      });
    });
  });

  /* year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
