/* Optimal Kids page: Body Land map, Opti greeting, place cards, riddle, stars, sticker album, confetti, parents signup. */
(function () {
  'use strict';
  var HE = (document.documentElement.lang || 'he').indexOf('he') === 0;
  var D = JSON.parse(document.getElementById('kidsData').textContent);
  var BASE = window.KIDS_BASE || '/kids/', SPRB = window.KIDS_IMG || '/img-opti/hd/';
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function snd(n) { if (window.kidsSound) window.kidsSound.sfx(n); }

  /* ---------- Opti greeting by time of day ---------- */
  var h = new Date().getHours(), g = D.greet;
  var greet = h >= 5 && h < 11 ? g.morning : h < 16 ? g.noon : h < 20 ? g.evening : g.night;
  var bubble = $('#optiBubble'); if (bubble) bubble.textContent = greet;

  /* ---------- map: places, Opti walks, card ---------- */
  var opti = $('#optiOnMap'), ov = $('#placeOv'), card = $('#placeCard');
  function moveOpti(p) {
    opti.style.left = p.x + '%'; opti.style.top = (p.y + 1) + '%';
    opti.classList.remove('fly'); void opti.offsetWidth; opti.classList.add('fly');
  }
  function openCard(i) {
    var p = D.places[i]; snd('pop'); moveOpti(p);
    if (bubble) { bubble.textContent = p.hi; bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = ''; }
    setTimeout(function () {
      card.querySelector('.big').src = SPRB + p.img + '.webp';
      card.querySelector('.ep').textContent = p.ep; card.querySelector('h3').textContent = p.name; card.querySelector('p').textContent = p.line;
      var acts = card.querySelector('.acts'); acts.innerHTML = '';
      if (p.riddle) { var a = document.createElement('a'); a.className = 'kbtn hi'; a.href = '#riddle'; a.textContent = D.t.toRiddle; a.addEventListener('click', close); acts.appendChild(a); }
      var gm = document.createElement('a'); gm.className = 'kbtn teal'; gm.href = '#game'; gm.textContent = D.t.toGame; gm.addEventListener('click', function () { close(); if (p.stage != null) window.__kidsStage = p.stage; });
      acts.appendChild(gm);
      var s = document.createElement('span'); s.className = 'soon'; s.textContent = D.t.soon; acts.appendChild(s);
      ov.hidden = false; card.querySelector('.x').focus();
    }, 650);
  }
  function close() { ov.hidden = true; }
  document.querySelectorAll('.place').forEach(function (b) { b.addEventListener('click', function () { openCard(+b.dataset.i); }); });
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  card.querySelector('.x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); hideReveal(); } });

  /* parallax on desktop, gentle drag-to-pan on mobile */
  var mapEl = $('.map'), layers = document.querySelectorAll('.map .layer');
  if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    mapEl.addEventListener('pointermove', function (e) {
      var r = mapEl.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      layers.forEach(function (l) { var k = +l.dataset.depth; l.style.transform = 'translate(' + (-dx * k) + 'px,' + (-dy * k) + 'px)'; });
    });
  }
  var mw = $('.mapwrap');
  function centerMap() { if (mw.scrollWidth > mw.clientWidth) { var max = mw.scrollWidth - mw.clientWidth, target = Math.max(0, Math.min(max, mw.scrollWidth * .7 - mw.clientWidth * .55)); mw.scrollLeft = HE ? -(max - target) : target; } }
  requestAnimationFrame(centerMap);
  var drag = null;
  mw.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || mw.scrollWidth <= mw.clientWidth) return; drag = { x: e.clientX, s: mw.scrollLeft }; });
  window.addEventListener('pointermove', function (e) { if (drag) mw.scrollLeft = drag.s - (e.clientX - drag.x); });
  window.addEventListener('pointerup', function () { drag = null; });
  mw.addEventListener('scroll', function () { var hint = $('.maphint'); if (hint) hint.style.opacity = '0'; }, { passive: true });

  /* ---------- stars, stickers, reveal ---------- */
  var KEY = 'optimal_kids_stars', shown = lsGet('optimal_kids_stickers_seen', 0), pending = false;
  function stars() { return Object.keys(lsGet(KEY, {})).length; }
  function paint() {
    var n = stars();
    document.querySelectorAll('[data-stars]').forEach(function (e) { e.textContent = n > 8 ? n : n + ' / 8'; });
    document.querySelectorAll('.slot').forEach(function (s, i) { s.classList.toggle('got', i < n); });
    var b = $('.progress .barx i'); if (b) b.style.width = Math.min(100, n / 8 * 100) + '%';
    var got = lsGet(KEY, {}); document.querySelectorAll('.place').forEach(function (p) { p.classList.toggle('done', p.dataset.i === '1' && !!got['1']); });
    if (n > shown) { if (window.KIDS_PLAYING) { pending = true; } else reveal(n); }
  }
  window.kidsPaintStars = paint;
  setInterval(function () { if (pending && !window.KIDS_PLAYING) { pending = false; paint(); } }, 700);
  var rv = $('#reveal');
  function reveal(n) {
    var i = Math.min(n, 8) - 1, s = D.stickers[i]; shown = n; lsSet('optimal_kids_stickers_seen', n);
    if (!s) return;
    rv.querySelector('.stk img').src = SPRB + s.img + '.webp'; rv.querySelector('h3').textContent = s.name;
    rv.querySelector('.lbl').textContent = n >= 8 ? D.t.allStickers : D.t.newSticker;
    rv.hidden = false; confetti(); snd('star'); rv.querySelector('.kbtn').focus();
    if (window.kidsProgress) window.kidsProgress.sync();   // every sticker unlock goes to the server
  }
  function hideReveal() { if (rv) rv.hidden = true; }
  rv.querySelector('.kbtn').addEventListener('click', hideReveal);
  rv.addEventListener('click', function (e) { if (e.target === rv) hideReveal(); });

  window.kidsConfetti = function () { confetti(); };
  /* confetti: canvas, short and light */
  function confetti() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var c = document.getElementById('confetti'), x = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
    var cols = ['#FF6B5B', '#FFC83D', '#19B5A5', '#8E7CFF', '#4CC45A', '#FF8FC0'], P = [];
    for (var i = 0; i < 140; i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .42, vx: (Math.random() - .5) * 13, vy: -Math.random() * 15 - 4, r: 5 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[i % cols.length], sq: Math.random() < .5 });
    var t0 = performance.now();
    (function f(t) {
      var k = (t - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(function (p) { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
        if (p.sq) x.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); else { x.beginPath(); x.arc(0, 0, p.r / 2, 0, 6.283); x.fill(); } x.restore(); });
      if (k < 2.6) requestAnimationFrame(f); else x.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }


  /* ---------- cinema: tap a ticket, watch the clip; finishing it gives a bonus heart ---------- */
  var cinema = $('#cinemaPlayer'), tickets = document.querySelectorAll('.ticket');
  function paintSeen() { var w = lsGet('optimal_kids_watched', {}); tickets.forEach(function (t) { t.classList.toggle('seen', !!w[t.dataset.v]); }); }
  function showClip(id, autoplayCover) {
    if (!window.kidsVideo || !cinema) return;
    tickets.forEach(function (t) { t.classList.toggle('on', t.dataset.v === id); });
    var wide = !!(window.kidsVideo.isLong && window.kidsVideo.isLong(id)); cinema.classList.toggle('wide', wide); cinema.parentNode.classList.toggle('wide', wide);
    window.kidsVideo.play(cinema, id, function (info) {
      window.kidsVideo.markWatched(id); lsSet('optimal_kids_bonus', 1); paintSeen(); snd('power');
      if (window.kidsProgress) window.kidsProgress.episodeDone(id, info);
      try { gtag('event', 'kids_video_watched', { id: id, where: 'cinema' }); } catch (e) {}
    }, function () {});
  }
  tickets.forEach(function (t) { t.addEventListener('click', function () { snd('pop'); showClip(t.dataset.v); cinema.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); });
  if (cinema && window.kidsVideo) { var io0 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { showClip(window.kidsVideo.pick()); io0.disconnect(); } }, { rootMargin: '300px' }); io0.observe(cinema); }
  paintSeen();
  // full episode watched on YouTube: when the child comes back, a star (only if the button was used)
  document.addEventListener('visibilitychange', function () {
    var ep = lsGet('optimal_kids_fullep_pending', ''); if (document.visibilityState !== 'visible' || !ep) return;
    lsSet('optimal_kids_fullep_pending', ''); fullEpStar(ep);
  });
  // the external YouTube link gives one star; it shares its id with the in-page reward ("ep:<id>:1"), so one video never pays twice
  function fullEpStar(ep) { var st = lsGet(KEY, {}); if (!st['ep:' + ep + ':1']) { st['ep:' + ep + ':1'] = 1; lsSet(KEY, st); paint(); if (window.kidsProgress) window.kidsProgress.sync(); } }

  /* ---------- travel buddy: Opti follows the journey and talks at each stop ---------- */
  var buddy = $('#buddy'), bb = buddy && buddy.querySelector('.buddy-b'), lastStop = null, hideT = 0;
  var stops = document.querySelectorAll('[data-say]');
  if (buddy && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting || x.target === lastStop) return; lastStop = x.target;
        if (x.target.id === 'game' && innerWidth < 900) { buddy.classList.remove('on'); return; }
        buddy.classList.add('on'); bb.textContent = x.target.dataset.say; bb.classList.add('show');
        clearTimeout(hideT); hideT = setTimeout(function () { bb.classList.remove('show'); }, innerWidth < 700 ? 2600 : 4200);
      });
    }, { threshold: .35 });
    stops.forEach(function (st) { io.observe(st); });
    var mapIo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { buddy.classList.remove('on'); lastStop = null; } }, { threshold: .5 });
    mapIo.observe($('#map'));
  }
  /* ---------- riddle ---------- */
  var fb = $('#fb');
  document.querySelectorAll('.opt').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('ok', 'no'); });
      if (b.dataset.ok === '1') { b.classList.add('ok'); fb.textContent = D.t.ridOk; var s = lsGet(KEY, {}); s['1'] = 1; lsSet(KEY, s); paint(); if (window.kidsProgress) window.kidsProgress.sync(); try { gtag('event', 'kids_riddle_solved', { episode: 1 }); } catch (e) {} }
      else { b.classList.add('no'); fb.textContent = D.t.ridNo; snd('hurt'); }
    });
  });

  /* ---------- WhatsApp placeholder ---------- */
  document.querySelectorAll('a[href^="#TODO"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var t = $('.todo'); if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); });

  /* ---------- parents' email signup (parent data only; the nickname is made up) ---------- */
  var f = $('#suForm'), msg = $('#suMsg'), sb = $('#suBtn'), M = D.su;
  if (f) {
    f.querySelectorAll('.sugg').forEach(function (b) { b.addEventListener('click', function () { f.nick.value = b.textContent; f.nick.focus(); }); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg.className = 'sumsg';
      var em = f.email.value.trim(), nick = f.nick.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = M.email; msg.classList.add('err'); f.email.focus(); return; }
      if (nick && !/^[a-zA-Z0-9\u05D0-\u05EA _-]{2,16}$/.test(nick)) { msg.textContent = M.nick; msg.classList.add('err'); f.nick.focus(); return; }
      if (!f.consent.checked) { msg.textContent = M.consent; msg.classList.add('err'); return; }
      var K = 'sb_publishable_kzXi2Qrr3WZY2_f1b-KkQg_F8z-3WPE', lbl = sb.textContent; sb.disabled = true; sb.textContent = M.sending;
      fetch('https://uxgdffvovqtntwjywlsk.supabase.co/rest/v1/rpc/kids_signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K, Authorization: 'Bearer ' + K },
        body: JSON.stringify({ p_email: em, p_first_name: f.first.value.trim(), p_nickname: nick, p_consent: true, p_lang: HE ? 'he' : 'en', p_src: 'kids-page' }) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          sb.disabled = false; sb.textContent = lbl;
          if (d && d.ok) {
            if (d.token) lsSet('optimal_kids_player', { token: d.token, nick: d.nickname });
            msg.textContent = d.token ? M.okNick.replace('{n}', d.nickname) : M.ok; msg.classList.add('ok'); f.reset();
            try { gtag('event', 'kids_parent_signup', { nick: !!d.token }); } catch (e) {}
            if (window.kidsLoadLb) window.kidsLoadLb(); return;
          }
          msg.textContent = (d && M[d.err]) || M.net; msg.classList.add('err');
        })
        .catch(function () { sb.disabled = false; sb.textContent = lbl; msg.textContent = M.net; msg.classList.add('err'); });
    });
  }
  paint();
})();
