/* Opti's podcast shelf: episodes from /podcast/episodes.json.
   Each episode plays inside the page from its YouTube video (so every play counts on YouTube),
   with a second tab that opens the Spotify player for the same episode (counts on Spotify).
   Watching 90% of an episode on this page = the full-episode stars (kids_episode_done with "pod:<slug>").
   Position is remembered per episode. An episode with no youtube_id falls back to the Spotify player. */
(function () {
  'use strict';
  var shelf = document.getElementById('podShelf'); if (!shelf) return;
  var HE = (document.documentElement.lang || 'he').indexOf('he') === 0, LANG = HE ? 'he' : 'en';
  var D = {}; try { D = JSON.parse(document.getElementById('kidsData').textContent); } catch (e) {}
  var T = D.pod || {}, POD = window.KIDS_POD || '/podcast/', SPRB = window.KIDS_IMG || '/img-opti/hd/';
  T.watch = T.watch || (HE ? 'צפייה' : 'Watch'); T.listen = T.listen || (HE ? 'האזנה בספוטיפיי' : 'Listen on Spotify');
  T.follow = T.follow || (HE ? 'עקבו בספוטיפיי' : 'Follow on Spotify'); T.sub = T.sub || (HE ? 'הירשמו ביוטיוב' : 'Subscribe on YouTube');
  var KEY = 'optimal_kids_pod';
  var YTID = /^[A-Za-z0-9_-]{11}$/, SPID = /^[A-Za-z0-9]{22}$/;
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function ic(name) { var i = el('i', 'ph-fill ph-' + name); i.setAttribute('aria-hidden', 'true'); return i; }
  function url(u) { if (!u) return ''; if (/^https?:/.test(u)) return u; return u.indexOf('/podcast/') === 0 ? POD + u.slice(9) : u; }
  function okSlug(s) { return /^[a-z0-9-]{1,40}$/.test(s || ''); }
  function ga(n, p) { try { gtag('event', n, p); } catch (e) {} }

  fetch(POD + 'episodes.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
    var eps = ((m && m.episodes) || []).filter(function (x) { return x && okSlug(x.slug) && x.title && (YTID.test(x.youtube_id || '') || SPID.test(x.spotify_id || '')) && (!x.lang || x.lang === LANG); });
    if (eps.length) build(eps, m || {});
  }).catch(function () {});   // no manifest or empty: the "first episode soon" card stays

  var ytWait = [];
  function withYT(cb) {
    if (window.YT && window.YT.Player) { cb(true); return; }
    ytWait.push(cb); if (ytWait.length > 1) return;
    var done = function (ok) { var w = ytWait; ytWait = []; w.forEach(function (f) { f(ok); }); };
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) {} done(true); };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = function () { done(false); }; document.head.appendChild(sc);
    }
    setTimeout(function () { if (ytWait.length) done(!!(window.YT && window.YT.Player)); }, 8000);
  }

  function build(eps, man) {
    var st = lsGet(KEY, {}), cur = null, mode = 'yt', yp = null, tick = null, lastT = null, saveAt = 0;
    var soon = shelf.querySelector('.pod-soon-card'); if (soon) soon.remove();

    var pl = el('div', 'pod-player pod-embed');
    var tabs = el('div', 'pp-tabs'); tabs.setAttribute('role', 'tablist');
    function tab(m, label, icon) { var b = el('button', 'pp-tab'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.m = m; b.appendChild(ic(icon)); b.appendChild(el('span', null, label)); b.addEventListener('click', function () { setMode(m, true); }); tabs.appendChild(b); return b; }
    var tYt = tab('yt', T.watch, 'play-circle'), tSp = tab('sp', T.listen, 'spotify-logo');
    var stage = el('div', 'pp-stage'), ytBox = el('div', 'pp-yt'), ytSlot = el('div'); ytBox.appendChild(ytSlot);
    var spBox = el('div', 'pp-spf'); stage.appendChild(ytBox); stage.appendChild(spBox);
    var info = el('div', 'pp-info'), title = el('b', 'pp-title'), desc = el('p', 'pp-desc'), note = el('p', 'pp-note');
    note.setAttribute('role', 'status'); info.appendChild(title); info.appendChild(desc); info.appendChild(note);
    var links = el('div', 'pp-links');
    var follow = el('a', 'pp-sp', T.follow), subs = el('a', 'pp-yt-link', T.sub);
    [follow, subs].forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
    if (man.spotify_show) { follow.href = man.spotify_show; links.appendChild(follow); }
    if (man.youtube_playlist) { subs.href = man.youtube_playlist; links.appendChild(subs); }
    info.appendChild(links);
    pl.appendChild(tabs); pl.appendChild(stage); pl.appendChild(info); shelf.appendChild(pl);
    var list = null;
    if (eps.length > 1) { list = el('div', 'pod-list'); list.setAttribute('role', 'list'); list.setAttribute('aria-label', T.list); shelf.appendChild(list); }

    function rec(slug) { return st[slug] || (st[slug] = { pos: 0, heard: 0 }); }
    function save() { lsSet(KEY, st); }
    function hasYt(ep) { return YTID.test(ep.youtube_id || ''); }
    function hasSp(ep) { return SPID.test(ep.spotify_id || ''); }
    function paintList() {
      if (!list) return; list.innerHTML = '';
      eps.forEach(function (ep, i) {
        var b = el('button', 'pod-ep' + (cur && cur.slug === ep.slug ? ' on' : '') + (rec(ep.slug).done ? ' done' : '')); b.type = 'button'; b.setAttribute('role', 'listitem');
        var im = el('img'); im.src = url(ep.cover) || (hasYt(ep) ? 'https://i.ytimg.com/vi/' + ep.youtube_id + '/mqdefault.jpg' : SPRB + 'opti-meditate.webp'); im.alt = ''; im.loading = 'lazy'; b.appendChild(im);
        var tx = el('span', 'pe-t'); tx.appendChild(el('small', 'pe-n', (HE ? 'פרק ' : 'Episode ') + (ep.number || i + 1))); tx.appendChild(el('b', null, ep.title));
        if (ep.duration) tx.appendChild(el('small', null, Math.round(ep.duration / 60) + ' ' + T.min)); b.appendChild(tx);
        if (rec(ep.slug).done) { var d = el('em', 'pe-done'); d.appendChild(ic('star')); d.setAttribute('aria-label', T.done); b.appendChild(d); }
        b.addEventListener('click', function () { load(ep, true); pl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
        list.appendChild(b);
      });
    }

    function stopTick() { clearInterval(tick); tick = null; }
    function poll() {
      if (!yp || !cur || !yp.getCurrentTime) return;
      var t = yp.getCurrentTime() || 0, d = yp.getDuration ? yp.getDuration() || 0 : 0, r = rec(cur.slug);
      if (lastT != null) { var dt = t - lastT; if (dt > 0 && dt < 2.5) r.heard = (r.heard || 0) + dt; }
      lastT = t; r.pos = t;
      if (Date.now() - saveAt > 4000) { saveAt = Date.now(); save(); }
      if (d && r.heard >= .9 * d && !r.done) finish(d);
    }
    function finish(d) {
      var r = rec(cur.slug); r.done = 1; save(); paintList();
      if (window.kidsProgress) window.kidsProgress.episodeDone('pod:' + cur.slug, { watched: Math.round(r.heard || 0), duration: Math.round(d) });
    }
    function ytLoad(ep, autoplay) {
      var start = rec(ep.slug).pos || 0; if (start < 5) start = 0;
      withYT(function (ok) {
        if (!ok) { if (hasSp(ep)) setMode('sp', false); return; }
        if (cur !== ep) return;
        if (yp && yp.loadVideoById) {
          if (autoplay) yp.loadVideoById({ videoId: ep.youtube_id, startSeconds: start }); else yp.cueVideoById({ videoId: ep.youtube_id, startSeconds: start });
          return;
        }
        yp = new YT.Player(ytSlot, { videoId: ep.youtube_id, width: '100%', height: '100%',
          playerVars: { rel: 0, modestbranding: 1, playsinline: 1, start: Math.floor(start), autoplay: autoplay ? 1 : 0, hl: LANG },
          events: { onStateChange: function (e) {
            if (e.data === YT.PlayerState.PLAYING) { lastT = null; stopTick(); tick = setInterval(poll, 1000); window.KIDS_PODCAST_ON = true; ga('kids_podcast_play', { slug: cur && cur.slug, where: 'youtube' }); }
            if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) { poll(); stopTick(); save(); window.KIDS_PODCAST_ON = false; }
            if (e.data === YT.PlayerState.ENDED && cur) { rec(cur.slug).pos = 0; save(); }
          } } });
        ytSlot = null;
      });
      if (start) note.textContent = T.resume; else note.textContent = '';
    }
    function spLoad(ep) {
      spBox.innerHTML = '';
      if (!hasSp(ep)) return;
      var f = el('iframe'); f.src = 'https://open.spotify.com/embed/episode/' + ep.spotify_id + '?utm_source=optimal_kids&theme=0';
      f.width = '100%'; f.height = '232'; f.loading = 'lazy'; f.title = T.listen; f.setAttribute('frameborder', '0');
      f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      spBox.appendChild(f);
    }
    function setMode(m, user) {
      if (m === 'yt' && !hasYt(cur)) m = 'sp'; if (m === 'sp' && !hasSp(cur)) m = 'yt';
      mode = m; pl.classList.toggle('m-sp', m === 'sp'); pl.classList.toggle('m-yt', m === 'yt');
      tYt.setAttribute('aria-selected', m === 'yt'); tSp.setAttribute('aria-selected', m === 'sp');
      tYt.hidden = !hasYt(cur); tSp.hidden = !hasSp(cur);
      if (m === 'sp') { if (yp && yp.pauseVideo) try { yp.pauseVideo(); } catch (e) {} if (!spBox.firstChild) spLoad(cur); if (user) ga('kids_podcast_play', { slug: cur.slug, where: 'spotify' }); }
    }
    function load(ep, autoplay) {
      if (cur && cur.slug === ep.slug) { if (autoplay && mode === 'yt' && yp && yp.playVideo) yp.playVideo(); return; }
      if (cur) save();
      cur = ep; lastT = null; stopTick();
      title.textContent = ep.title; desc.textContent = ep.description || ''; desc.hidden = !ep.description;
      spBox.innerHTML = '';
      setMode(hasYt(ep) ? (mode === 'sp' && hasSp(ep) ? 'sp' : 'yt') : 'sp', false);
      if (hasYt(ep)) ytLoad(ep, autoplay && mode === 'yt');
      if (mode === 'sp') spLoad(ep);
      paintList();
    }
    window.addEventListener('pagehide', function () { if (cur) { poll(); save(); } });

    // start on the episode the child was in the middle of, else the first one
    var resume = eps.filter(function (x) { var r = st[x.slug]; return r && r.pos > 5 && !r.done; })[0];
    load(resume || eps[0], false);
    window.kidsPodcast = { load: function (slug) { var ep = eps.filter(function (x) { return x.slug === slug; })[0]; if (ep) load(ep, false); } };
  }
})();
