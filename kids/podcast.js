/* Opti's podcast shelf: episodes from /podcast/episodes.json, played by our own <audio> player.
   Big play/pause, scrubber, -15/+15 s, speed. Position is remembered per episode. Media Session for the lock screen.
   Listening to 90% of an episode on this page = the full-episode stars (kids_episode_done with "pod:<slug>"). */
(function () {
  'use strict';
  var shelf = document.getElementById('podShelf'); if (!shelf) return;
  var HE = (document.documentElement.lang || 'he').indexOf('he') === 0, LANG = HE ? 'he' : 'en';
  var D = {}; try { D = JSON.parse(document.getElementById('kidsData').textContent); } catch (e) {}
  var T = D.pod || {}, POD = window.KIDS_POD || '/podcast/', SPRB = window.KIDS_IMG || '/img-opti/hd/';
  var KEY = 'optimal_kids_pod', SPEEDS = [1, 1.25, 1.5, 0.75];
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function ic(name) { var i = el('i', 'ph-fill ph-' + name); i.setAttribute('aria-hidden', 'true'); return i; }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = ('0' + (s % 60)).slice(-2); return h ? h + ':' + ('0' + m).slice(-2) + ':' + x : m + ':' + x; }
  function url(u) { if (!u) return ''; if (/^https?:/.test(u)) return u; return u.indexOf('/podcast/') === 0 ? POD + u.slice(9) : u; }
  function okSlug(s) { return /^[a-z0-9-]{1,40}$/.test(s || ''); }

  fetch(POD + 'episodes.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
    var eps = ((m && m.episodes) || []).filter(function (x) { return x && okSlug(x.slug) && x.title && (!x.lang || x.lang === LANG); });
    if (eps.length) build(eps);
  }).catch(function () {});   // no manifest or empty: the "first episode soon" card stays

  function build(eps) {
    var st = lsGet(KEY, {}), cur = null, heard = 0, lastT = null, saveAt = 0, speedI = 0;
    var soon = shelf.querySelector('.pod-soon-card'); if (soon) soon.remove();
    var audio = el('audio'); audio.preload = 'metadata';
    var pl = el('div', 'pod-player'), cover = el('img', 'pp-cover'); cover.alt = ''; pl.appendChild(cover);
    var main = el('div', 'pp-main'), title = el('b', 'pp-title'), desc = el('p', 'pp-desc'); main.appendChild(title); main.appendChild(desc);
    var ctl = el('div', 'pp-ctl'); ctl.dir = 'ltr';
    function cbtn(cls, label, kids) { var b = el('button', 'pp-b ' + cls); b.type = 'button'; b.setAttribute('aria-label', label); kids.forEach(function (k) { b.appendChild(k); }); ctl.appendChild(b); return b; }
    var back = cbtn('pp-skip', T.back, [ic('arrow-counter-clockwise'), el('span', null, '15')]);
    var play = cbtn('pp-play', T.play, [ic('play')]);
    var fwd = cbtn('pp-skip', T.fwd, [ic('arrow-clockwise'), el('span', null, '15')]);
    var speed = cbtn('pp-speed', T.speed, [el('span', null, '1×')]);
    main.appendChild(ctl);
    var bar = el('div', 'pp-bar'); bar.dir = 'ltr';
    var scrub = el('input', 'pp-scrub'); scrub.type = 'range'; scrub.min = 0; scrub.max = 1000; scrub.value = 0; scrub.step = 1; scrub.setAttribute('aria-label', T.seek);
    var time = el('span', 'pp-time', '0:00'); bar.appendChild(scrub); bar.appendChild(time); main.appendChild(bar);
    var links = el('div', 'pp-links'), sp = el('a', 'pp-sp', T.spotify), yt = el('a', 'pp-yt', T.youtube);
    [sp, yt].forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; links.appendChild(a); });
    main.appendChild(links); var note = el('p', 'pp-note'); note.setAttribute('role', 'status'); main.appendChild(note);
    pl.appendChild(main); shelf.appendChild(pl); shelf.appendChild(audio);
    var list = null;
    if (eps.length > 1) { list = el('div', 'pod-list'); list.setAttribute('role', 'list'); list.setAttribute('aria-label', T.list); shelf.appendChild(list); }

    function rec(slug) { return st[slug] || (st[slug] = { pos: 0, heard: 0 }); }
    function save() { lsSet(KEY, st); }
    function paintList() {
      if (!list) return; list.innerHTML = '';
      eps.forEach(function (ep) {
        var b = el('button', 'pod-ep' + (cur && cur.slug === ep.slug ? ' on' : '') + (rec(ep.slug).done ? ' done' : '')); b.type = 'button'; b.setAttribute('role', 'listitem');
        var im = el('img'); im.src = url(ep.cover) || SPRB + 'opti-meditate.webp'; im.alt = ''; im.loading = 'lazy'; b.appendChild(im);
        var tx = el('span', 'pe-t'); tx.appendChild(el('b', null, ep.title)); if (ep.duration) tx.appendChild(el('small', null, Math.round(ep.duration / 60) + ' ' + T.min)); b.appendChild(tx);
        if (rec(ep.slug).done) { var d = el('em', 'pe-done'); d.appendChild(ic('star')); d.setAttribute('aria-label', T.done); b.appendChild(d); }
        b.addEventListener('click', function () { load(ep, true); });
        list.appendChild(b);
      });
    }
    function setPlayIcon() {
      var on = !audio.paused; play.innerHTML = ''; play.appendChild(ic(on ? 'pause' : 'play')); play.setAttribute('aria-label', on ? T.pause : T.play);
      pl.classList.toggle('playing', on);
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
    }
    function paintTime() {
      var d = audio.duration || (cur && cur.duration) || 0, t = audio.currentTime || 0;
      if (!scrub.matches(':active')) scrub.value = d ? Math.round(t / d * 1000) : 0;
      scrub.style.setProperty('--p', (d ? t / d * 100 : 0) + '%');
      time.textContent = fmt(t) + ' / ' + fmt(d);
      if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && d && isFinite(d)) {
        try { navigator.mediaSession.setPositionState({ duration: d, playbackRate: audio.playbackRate, position: Math.min(t, d) }); } catch (e) {}
      }
    }
    function load(ep, autoplay) {
      if (cur && cur.slug === ep.slug) { if (autoplay) audio.play().catch(function () {}); return; }
      if (cur) { rec(cur.slug).pos = audio.currentTime || rec(cur.slug).pos; save(); }
      cur = ep; heard = rec(ep.slug).heard || 0; lastT = null; note.textContent = '';
      cover.src = url(ep.cover) || SPRB + 'opti-meditate.webp'; title.textContent = ep.title; desc.textContent = ep.description || ''; desc.hidden = !ep.description;
      sp.hidden = !ep.spotify_url; if (ep.spotify_url) sp.href = ep.spotify_url;
      yt.hidden = !/^[A-Za-z0-9_-]{11}$/.test(ep.youtube_id || ''); if (!yt.hidden) yt.href = 'https://www.youtube.com/watch?v=' + ep.youtube_id;
      audio.src = POD + 'audio/' + ep.slug + '.mp3'; audio.playbackRate = SPEEDS[speedI];
      var pos = rec(ep.slug).pos || 0;
      audio.addEventListener('loadedmetadata', function once() {
        audio.removeEventListener('loadedmetadata', once);
        if (pos > 5 && pos < (audio.duration || Infinity) - 10) { audio.currentTime = pos; note.textContent = T.resume; }
        paintTime();
      });
      if ('mediaSession' in navigator && window.MediaMetadata) {
        var art = url(ep.cover) || SPRB + 'opti-meditate.webp';
        navigator.mediaSession.metadata = new MediaMetadata({ title: ep.title, artist: T.artist, album: shelf.querySelector('h3').textContent,
          artwork: [{ src: new URL(art, location.href).href, sizes: '512x512' }] });
      }
      paintList(); paintTime(); setPlayIcon();
      if (autoplay) audio.play().catch(function () {});
    }
    function skip(s) { if (!cur) return; audio.currentTime = Math.max(0, Math.min((audio.duration || 0) - .5, (audio.currentTime || 0) + s)); lastT = null; paintTime(); }

    play.addEventListener('click', function () { if (audio.paused) audio.play().catch(function () {}); else audio.pause(); });
    back.addEventListener('click', function () { skip(-15); });
    fwd.addEventListener('click', function () { skip(15); });
    speed.addEventListener('click', function () { speedI = (speedI + 1) % SPEEDS.length; audio.playbackRate = SPEEDS[speedI]; speed.firstChild.textContent = SPEEDS[speedI] + '×'; });
    scrub.addEventListener('input', function () { var d = audio.duration; if (d) { audio.currentTime = scrub.value / 1000 * d; lastT = null; paintTime(); } });
    ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, setPlayIcon); });
    audio.addEventListener('play', function () { if (window.KIDS_PLAYING) return; lastT = audio.currentTime; try { gtag('event', 'kids_podcast_play', { slug: cur && cur.slug }); } catch (e) {} });
    // listened time counts only real playback (jumps from skip/scrub are left out), saved per episode
    audio.addEventListener('timeupdate', function () {
      if (!cur) return; var t = audio.currentTime, d = audio.duration || 0, r = rec(cur.slug);
      if (lastT != null && !audio.paused) { var dt = t - lastT; if (dt > 0 && dt < 2.5) heard += dt; }
      lastT = t; r.heard = heard; r.pos = t;
      if (Date.now() - saveAt > 4000) { saveAt = Date.now(); save(); }
      if (d && heard >= .9 * d && !r.done) finish(d);
      paintTime();
    });
    audio.addEventListener('ended', function () { if (!cur) return; var r = rec(cur.slug); r.pos = 0; save(); });
    audio.addEventListener('seeking', function () { lastT = null; });
    function finish(d) {
      var r = rec(cur.slug); r.done = 1; save(); paintList();
      if (window.kidsProgress) window.kidsProgress.episodeDone('pod:' + cur.slug, { watched: Math.round(heard), duration: Math.round(d) });
    }
    window.addEventListener('pagehide', function () { if (cur) { rec(cur.slug).pos = audio.currentTime || 0; save(); } });

    if ('mediaSession' in navigator) {
      var ms = navigator.mediaSession, h = function (a, f) { try { ms.setActionHandler(a, f); } catch (e) {} };
      h('play', function () { audio.play().catch(function () {}); });
      h('pause', function () { audio.pause(); });
      h('seekbackward', function (e) { skip(-((e && e.seekOffset) || 15)); });
      h('seekforward', function (e) { skip((e && e.seekOffset) || 15); });
      h('seekto', function (e) { if (e && e.seekTime != null) { audio.currentTime = e.seekTime; lastT = null; paintTime(); } });
      if (eps.length > 1) {
        var step = function (k) { var i = eps.indexOf(cur); load(eps[(i + k + eps.length) % eps.length], true); };
        h('previoustrack', function () { step(-1); }); h('nexttrack', function () { step(1); });
      }
    }
    // start on the episode the child was in the middle of, else the first one
    var resume = eps.filter(function (x) { var r = st[x.slug]; return r && r.pos > 5 && !r.done; })[0];
    load(resume || eps[0], false);
    window.kidsPodcast = { audio: audio, load: function (slug) { var ep = eps.filter(function (x) { return x.slug === slug; })[0]; if (ep) load(ep, false); }, heard: function () { return heard; } };
  }
})();
