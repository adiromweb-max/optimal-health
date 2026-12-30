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
      // each place opens its own game in the arcade (heart = Opti's Bus Race, liver = Sorting Line, kidneys = Filter, the rest = Opti Catch)
      var gm = document.createElement('a'); gm.className = 'kbtn teal'; gm.href = '#game'; gm.textContent = D.t.toGame + ': ' + (D.games[p.game] || '');
      gm.addEventListener('click', function () { close(); if (p.stage != null) window.__kidsStage = p.stage; if (window.kidsArcade) window.kidsArcade.select(p.game); });
      acts.appendChild(gm);
      if (p.slug) { var ls = document.createElement('a'); ls.className = 'kbtn sun'; ls.href = '#cinema'; ls.textContent = D.t.listen || D.t.soon;
        ls.addEventListener('click', function () { close(); if (window.kidsPodcast) window.kidsPodcast.load(p.slug); }); acts.appendChild(ls); }
      else { var s = document.createElement('span'); s.className = 'soon brewing'; var si = document.createElement('img'); si.src = SPRB + 'opti-meditate.webp'; si.alt = ''; s.appendChild(si); s.appendChild(document.createTextNode(D.t.soonFun || D.t.soon)); acts.appendChild(s); }
      card.style.setProperty('--pc', p.c || '#3EC9B8'); card.classList.toggle('has-ep', !!p.slug);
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
    var b = $('.progress .barx i'); if (b) b.style.width = Math.min(100, n / 8 * 100) + '%'; document.querySelectorAll('[data-starbar]').forEach(function (e) { e.style.width = Math.min(100, n / 8 * 100) + '%'; });
    var got = lsGet(KEY, {}); document.querySelectorAll('.place').forEach(function (p) { p.classList.toggle('done', p.dataset.i === '1' && !!got['1']); });
    document.querySelectorAll('[data-cert]').forEach(function (b) { b.hidden = n < 8; });
    if (window.kidsPaintPlayer) window.kidsPaintPlayer();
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
    var cb = rv.querySelector('.rv-cert'); if (cb) cb.remove();
    if (n >= 8) { cb = document.createElement('button'); cb.type = 'button'; cb.className = 'kbtn teal rv-cert'; cb.textContent = D.cert.open; cb.addEventListener('click', function () { hideReveal(); openCert(); }); rv.querySelector('.in').appendChild(cb); }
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
  document.querySelectorAll('[data-game]').forEach(function (b) { b.addEventListener('click', function () { if (window.kidsArcade) window.kidsArcade.select(b.dataset.game); snd('pop'); var g = $('#gameBox'); if (g) g.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); });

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
      var lbl = sb.textContent; sb.disabled = true; sb.textContent = M.sending;
      signup({ p_email: em, p_first_name: f.first.value.trim(), p_nickname: nick, p_consent: true, p_lang: HE ? 'he' : 'en', p_src: 'kids_updates' })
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
  /* ---------- parent signup RPC. Every signup carries its source (kids_updates / kids_raffle) in p_src.
     p_child / p_token exist only after sql/2026-12-28-kids-signup-source.sql; before that we retry without them. ---------- */
  var SBK = 'sb_publishable_kzXi2Qrr3WZY2_f1b-KkQg_F8z-3WPE', SBU = 'https://uxgdffvovqtntwjywlsk.supabase.co/rest/v1/rpc/kids_signup';
  function signup(body) {
    function call(b) { return fetch(SBU, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK }, body: JSON.stringify(b) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }); }
    return call(body).then(function (r) {
      if (r.ok) return r.j;
      if ('p_child' in body || 'p_token' in body) { var b2 = {}; for (var k in body) if (k !== 'p_child' && k !== 'p_token') b2[k] = body[k]; return call(b2).then(function (r2) { if (r2.ok) return r2.j; throw new Error('rpc'); }); }
      throw new Error('rpc');
    });
  }
  window.kidsSignup = signup;   // the save-your-code card in game.js (source kids_code)

  /* ---------- raffle: a parent must sign up first ---------- */
  var rOv = $('#raffleOv'), rf = $('#rfForm');
  function openRaffle() { if (!rOv) return; rOv.hidden = false; snd('pop'); setTimeout(function () { try { rf.first.focus(); } catch (e) {} }, 80); try { gtag('event', 'kids_raffle_open'); } catch (e) {} }
  function closeRaffle() { if (rOv) rOv.hidden = true; }
  window.kidsRaffle = openRaffle;
  document.querySelectorAll('[data-raffle]').forEach(function (c) { c.addEventListener('click', function (e) { if (e.target.closest('a')) return; openRaffle(); }); });
  if (rOv) {
    rOv.addEventListener('click', function (e) { if (e.target === rOv) closeRaffle(); });
    rOv.querySelector('.x').addEventListener('click', closeRaffle);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeRaffle(); });
    var rmsg = rf.querySelector('.sumsg'), rbtn = rf.querySelector('button[type=submit]');
    rf.addEventListener('submit', function (ev) {
      ev.preventDefault(); rmsg.className = 'sumsg';
      var first = rf.first.value.trim(), em = rf.email.value.trim(), child = rf.child.value.trim();
      function bad(t, el) { rmsg.textContent = t; rmsg.classList.add('err'); if (el) el.focus(); }
      if (first.length < 2) return bad(D.raf.first, rf.first);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return bad(M.email, rf.email);
      if (child && !/^[A-Za-z\u05D0-\u05EA]{2,12}$/.test(child)) return bad(D.raf.child, rf.child);
      if (!rf.consent.checked) return bad(M.consent);
      var lbl = rbtn.textContent; rbtn.disabled = true; rbtn.textContent = M.sending;
      signup({ p_email: em, p_first_name: first, p_nickname: '', p_consent: true, p_lang: HE ? 'he' : 'en', p_src: 'kids_raffle', p_child: child })
        .then(function (d) {
          rbtn.disabled = false; rbtn.textContent = lbl;
          if (d && d.ok) { rmsg.textContent = D.raf.ok; rmsg.classList.add('ok'); lsSet('optimal_kids_raffle', { at: Date.now(), child: child }); rf.reset(); try { gtag('event', 'kids_raffle_signup'); } catch (e) {} return; }
          bad((d && M[d.err]) || M.net);
        })
        .catch(function () { rbtn.disabled = false; rbtn.textContent = lbl; bad(M.net); });
    });
  }

  /* ---------- certificate: opens when all 8 stickers are collected ---------- */
  var cOv = $('#certOv'), C = D.cert;
  function certName() { var r = lsGet('optimal_kids_raffle', null), p = lsGet('optimal_kids_player', null); return lsGet('optimal_kids_certname', '') || (p && p.nick) || (r && r.child) || ''; }
  function loadImg(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
  function drawCert(name) {
    var cw = 1600, chh = 1130, c = document.createElement('canvas'); c.width = cw; c.height = chh; var x = c.getContext('2d');
    var srcs = [SPRB + 'opti-cheer.webp'].concat(D.stickers.map(function (s) { return SPRB + s.img + '.webp'; }), [BASE + 'assets/icons/star.webp']);
    var fontReady = document.fonts && document.fonts.load ? document.fonts.load("700 80px Fredoka") : Promise.resolve();
    return Promise.all([Promise.all(srcs.map(loadImg)), fontReady.catch(function () {})]).then(function (r) {
      var im = r[0], F = "'Fredoka','Rubik',sans-serif", F2 = "'Rubik','Fredoka',sans-serif";
      x.direction = HE ? 'rtl' : 'ltr';
      var g = x.createLinearGradient(0, 0, cw, chh); g.addColorStop(0, '#FFE2DC'); g.addColorStop(1, '#D9F6F2'); x.fillStyle = g; x.fillRect(0, 0, cw, chh);
      function rr(a, b, w, h, rad) { x.beginPath(); x.moveTo(a + rad, b); x.arcTo(a + w, b, a + w, b + h, rad); x.arcTo(a + w, b + h, a, b + h, rad); x.arcTo(a, b + h, a, b, rad); x.arcTo(a, b, a + w, b, rad); x.closePath(); }
      x.fillStyle = '#FFFDF7'; rr(48, 48, cw - 96, chh - 96, 56); x.fill();
      // soft confetti dots in the corners
      var cols = ['#FF6B5B', '#FFC83D', '#19B5A5', '#8E7CFF', '#4CC45A'];
      for (var i = 0; i < 46; i++) { var a = i * 2.39996, rad = 70 + (i * 37) % 160, cx = (i % 2 ? cw - 120 : 120) + Math.cos(a) * rad * .6, cy = (i % 4 < 2 ? 130 : chh - 130) + Math.sin(a) * rad * .45; x.globalAlpha = .55; x.fillStyle = cols[i % 5]; x.beginPath(); x.arc(cx, cy, 6 + (i % 3) * 3, 0, 6.283); x.fill(); }
      x.globalAlpha = 1; x.textAlign = 'center';
      if (im[0]) x.drawImage(im[0], cw / 2 - 105, 70, 210, 210 * im[0].naturalHeight / im[0].naturalWidth);
      x.fillStyle = '#FF6B5B'; x.font = '700 84px ' + F; x.fillText(C.h, cw / 2, 380);
      x.fillStyle = '#23305A'; var fs = 120; x.font = '700 ' + fs + 'px ' + F; while (x.measureText(name).width > cw - 360 && fs > 60) { fs -= 6; x.font = '700 ' + fs + 'px ' + F; }
      x.fillStyle = '#FFF1C9'; var nw = Math.max(420, x.measureText(name || ' ').width + 120); rr(cw / 2 - nw / 2, 420, nw, fs + 56, (fs + 56) / 2); x.fill();
      x.fillStyle = '#23305A'; x.fillText(name, cw / 2, 420 + fs + 12);
      x.fillStyle = '#4A5680'; x.font = '500 50px ' + F2; x.fillText(C.line, cw / 2, 680);
      var n = D.stickers.length, sz = 128, gap = 26, tw = n * sz + (n - 1) * gap, sx = cw / 2 - tw / 2;
      for (i = 0; i < n; i++) { var s = im[i + 1], px = sx + i * (sz + gap); x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(px + sz / 2, 820, sz / 2 + 10, 0, 6.283); x.fill(); if (s) { var k = sz / Math.max(s.naturalWidth, s.naturalHeight); x.drawImage(s, px + sz / 2 - s.naturalWidth * k / 2, 820 - s.naturalHeight * k / 2, s.naturalWidth * k, s.naturalHeight * k); } }
      var d = new Date(), ds = d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
      x.font = '600 34px ' + F; x.fillStyle = '#0E8F83'; x.fillText(C.brand, cw / 2, 990); x.fillStyle = '#7A86A8'; x.font = '500 30px ' + F2; x.fillText(C.date + ': ' + ds, cw / 2, 1036);
      return c;
    });
  }
  function openCert() {
    if (!cOv) return; var card = cOv.querySelector('.certcard'); card.innerHTML = '';
    var xb = document.createElement('button'); xb.type = 'button'; xb.className = 'x'; xb.setAttribute('aria-label', HE ? 'סגירה' : 'Close'); xb.textContent = '\u00d7'; xb.addEventListener('click', closeCert); card.appendChild(xb);
    var h = document.createElement('h3'); h.textContent = C.h; card.appendChild(h);
    var prev = document.createElement('img'); prev.className = 'cert-prev'; prev.alt = C.h; card.appendChild(prev);
    var lab = document.createElement('label'); lab.className = 'cert-name'; lab.textContent = C.name; var inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 20; inp.value = certName(); inp.className = 'g-in'; lab.appendChild(inp); card.appendChild(lab);
    var acts = document.createElement('div'); acts.className = 'acts';
    function mk(txt, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'kbtn ' + cls; b.textContent = txt; b.addEventListener('click', fn); acts.appendChild(b); return b; }
    var canvas = null, t = 0;
    function render() { lsSet('optimal_kids_certname', inp.value.trim()); return drawCert(inp.value.trim()).then(function (cv) { canvas = cv; prev.src = cv.toDataURL('image/png'); return cv; }); }
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 250); });
    function blob() { return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }); }
    var fname = C.file + '.png';
    mk(C.dl, 'hi sm', function () { var a = document.createElement('a'); a.href = prev.src; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); try { gtag('event', 'kids_cert', { act: 'download' }); } catch (e) {} });
    mk(C.print, 'soft sm', function () { var pi = document.getElementById('certPrint') || document.body.appendChild(Object.assign(document.createElement('img'), { id: 'certPrint', alt: '' })); pi.src = prev.src; setTimeout(function () { window.print(); }, 150); });
    if (navigator.canShare) mk(C.share, 'teal sm', function () { blob().then(function (b) { var f = new File([b], fname, { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: C.h }).catch(function () {}); }); });
    card.appendChild(acts);
    var how = document.createElement('div'); how.className = 'cert-how';
    var hp = document.createElement('p'); hp.textContent = C.how; how.appendChild(hp);
    var links = document.createElement('div'); links.className = 'acts';
    var ml = document.createElement('a'); ml.className = 'kbtn soft sm'; ml.textContent = C.mail; ml.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(C.subj) + '&body=' + encodeURIComponent(C.body + ' ' + (inp.value.trim() || '')); links.appendChild(ml);
    inp.addEventListener('input', function () { ml.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(C.subj) + '&body=' + encodeURIComponent(C.body + ' ' + inp.value.trim()); });
    if (C.waNum) { var wa = document.createElement('a'); wa.className = 'kbtn wa sm'; wa.textContent = C.wa; wa.href = 'https://wa.me/' + C.waNum + '?text=' + encodeURIComponent(C.subj); wa.target = '_blank'; wa.rel = 'noopener'; links.appendChild(wa); }
    how.appendChild(links);
    var em = document.createElement('p'); em.className = 'cert-mail'; em.dir = 'ltr'; em.textContent = C.email; how.appendChild(em);
    if (!lsGet('optimal_kids_raffle', null)) { var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'linkbtn'; rb.textContent = C.needRaffle; rb.addEventListener('click', function () { closeCert(); openRaffle(); }); how.appendChild(rb); }
    card.appendChild(how);
    cOv.hidden = false; render(); try { gtag('event', 'kids_cert', { act: 'open' }); } catch (e) {}
  }
  function closeCert() { if (cOv) cOv.hidden = true; }
  window.kidsCert = openCert;
  if (cOv) { cOv.addEventListener('click', function (e) { if (e.target === cOv) closeCert(); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCert(); }); }
  document.querySelectorAll('[data-cert]').forEach(function (b) { b.addEventListener('click', openCert); });

  paint();
})();
