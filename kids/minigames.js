/* Body Land mini-games: more games for the arcade, one per organ place on the map.
   Loaded BEFORE game.js. Each game only describes itself; game.js runs the loop, lives, score,
   leaderboard, stars, sound and the intro card (see "mini-game host" in game.js).
   Contract: { id, friend, goal, name{he,en}, rule{he,en}, tint, init(S,A), update(S,dt,A), draw(c,S,A), down/move/up(S,p,A), key(S,k,A) } */
(function () {
  'use strict';
  var HE = (document.documentElement.lang || 'he').indexOf('he') === 0;
  var Q = window.KIDS_GAMES = window.KIDS_GAMES || [];
  function T(he, en) { return HE ? he : en; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* =====================================================================
     1. Heart park: OPTI'S BUS RACE. Opti drives a bus up the body's roads (blood vessels).
        Switch lanes, pick up passengers (oxygen) and good food, dodge junk. Every stage ends at a
        bus stop where the bus upgrades: mini bus, city bus, double-decker, turbo bus, golden super bus.
     ===================================================================== */
  var BUS_ST = [
    { he: 'שכונת הנימים', en: 'Capillary Lane', len: 20, v0: 270, gap: 330, dens: .55,
      bg: ['#FFE3E6', '#FFF0EC'], wall: '#F07C8E', road: ['#FFA3AE', '#FFC9CF'],
      bus: { he: 'מיני באס', en: 'Mini bus', body: '#19B5A5', dark: '#0E8F83', roof: '#7FE0D5', k: 1.75 } },
    { he: 'שדרות העורקים', en: 'Artery Avenue', len: 22, v0: 330, gap: 300, dens: .65,
      bg: ['#FFD9DF', '#FFE9E4'], wall: '#E04A63', road: ['#FF8E9C', '#FFB7BF'],
      bus: { he: 'אוטובוס עירוני', en: 'City bus', body: '#FF6B5B', dark: '#D94B3C', roof: '#FFB3A8', k: 2.05 } },
    { he: 'הכביש המהיר של הלב', en: 'Heart Expressway', len: 24, v0: 390, gap: 275, dens: .74,
      bg: ['#FFD0D8', '#FFE2DE'], wall: '#C93A55', road: ['#F77C8E', '#FFA9B3'],
      bus: { he: 'דאבל דקר', en: 'Double-decker', body: '#FFC83D', dark: '#D99A0B', roof: '#FFE7A1', k: 2.15, deck: 1 } },
    { he: 'מנהרת הריאות', en: 'Lung Tunnel', len: 26, v0: 450, gap: 255, dens: .8,
      bg: ['#E6E2FF', '#F3EEFF'], wall: '#7C6BE6', road: ['#B7ABFF', '#D6CEFF'],
      bus: { he: 'טורבו באס', en: 'Turbo bus', body: '#8E7CFF', dark: '#6552D6', roof: '#CBC2FF', k: 2.2, deck: 1, spoiler: 1 } },
    { he: 'מסלול האלופים', en: 'Champions Loop', len: 999, v0: 510, gap: 235, dens: .86,
      bg: ['#FFF3CF', '#FFF9E8'], wall: '#E0A21A', road: ['#FFD877', '#FFEAB0'],
      bus: { he: 'סופר באס זהב', en: 'Golden super bus', body: '#FFB81C', dark: '#C98700', roof: '#FFF0B3', k: 2.3, deck: 1, spoiler: 1, gold: 1 } }
  ];
  var GOOD = ['apple', 'carrot', 'broccoli', 'orange', 'strawberry', 'banana'];
  var BUS = {
    id: 'bus', friend: 'friend-heart', goal: 400, tint: '#FF8A9A',
    name: { he: 'המרוץ של אוטובוס אופטי', en: "Opti's Bus Race" }, short: { he: 'אוטובוס אופטי', en: 'Opti Bus' },
    rule: { he: 'מחליפים נתיב, אוספים נוסעים ואוכל טוב, עוקפים זבל ומשדרגים את האוטובוס', en: 'Switch lanes, pick up passengers and good food, dodge junk and upgrade your bus' },
    legend: [['apple', { he: 'נוסעים ואוכל טוב: אוספים', en: 'Passengers and good food: pick up' }, 'ok'], ['donut', { he: 'זבל ושומן: עוקפים', en: 'Junk and fat: go around' }, 'no'], ['goldcarrot', { he: 'גזר זהב = טורבו', en: 'Golden carrot = turbo' }, 'warn']],
    geo: function (A) {
      var W = A.W(), H = A.H(), p = A.portrait(), rw = p ? W * .84 : Math.min(500, W * .54);
      return { W: W, H: H, cx: W / 2, rw: rw, lw: rw / 3, py: H - (p ? 190 : 150) };
    },
    st: function (S) { return BUS_ST[Math.min(S.si, BUS_ST.length - 1)]; },
    init: function (S, A) {
      var g = this.geo(A);
      S.si = 0; S.st = 0; S.lane = 1; S.px = g.cx; S.tilt = 0; S.speed = BUS_ST[0].v0; S.objs = []; S.nextRow = 300; S.road = 0; S.inv = 0; S.tickT = 0;
      S.free = [0, 1, 2]; S.sw = null; S.bg = []; S.pax = 0; S.combo = 0; S.comboT = 0; S.turbo = 0; S.upg = 0; S.stop = null; S.puffs = []; S.busK = BUS_ST[0].bus.k;
      S.hudTitle = T('שלב 1 · ', 'Stage 1 · ') + BUS_ST[0][HE ? 'he' : 'en'];
      for (var i = 0; i < 18; i++) S.bg.push({ x: A.R(), y: A.R() * g.H, r: 10 + A.R() * 18, s: .22 + A.R() * .32 });
    },
    laneX: function (g, i) { return g.cx + (i - 1) * g.lw; },
    row: function (S, A) {
      var lanes = [0, 1, 2], st = this.st(S), t = S.st, nObs;
      if (S.si === 0 && t < 3) nObs = 0; else nObs = A.R() < st.dens ? (A.R() < Math.min(.6, .12 + S.si * .1 + t / 160) ? 2 : 1) : 0;
      // always leave a lane the bus can reach from the last free lane
      var reach = lanes.filter(function (l) { return S.free.some(function (f) { return Math.abs(f - l) <= 1; }); });
      var keep = reach[Math.floor(A.R() * reach.length)], cand = lanes.filter(function (l) { return l !== keep; }), obs = [];
      while (obs.length < nObs && cand.length) obs.push(cand.splice(Math.floor(A.R() * cand.length), 1)[0]);
      S.free = lanes.filter(function (l) { return obs.indexOf(l) < 0; });
      var g = this.geo(A), self = this;
      obs.forEach(function (l) {
        var r = A.R(), k = r < .55 ? 'fat' : r < .72 ? 'donut' : r < .88 ? 'soda' : 'sugar', o = { k: k, lane: l, x: self.laneX(g, l), y: -70, r: g.lw * .34, bad: 1, ph: A.R() * 6 };
        if (k === 'fat') { o.lumps = []; for (var j = 0; j < 6; j++) { var a = j / 6 * 6.283 + A.R() * .5; o.lumps.push([Math.cos(a) * o.r * .55, Math.sin(a) * o.r * .45, o.r * (.42 + A.R() * .2)]); } }
        S.objs.push(o);
      });
      S.free.forEach(function (l) {
        var r = A.R(), k = null;
        if (r < .46) k = 'o2'; else if (r < .7) k = GOOD[Math.floor(A.R() * GOOD.length)]; else if (r < .74 && S.t > 7) k = A.R() < .62 ? 'goldcarrot' : 'stetho';
        if (k) S.objs.push({ k: k, lane: l, x: self.laneX(g, l), y: -70, r: k === 'o2' ? 22 : 26, ph: A.R() * 6 });
      });
    },
    move1: function (S, d, A) { var n = clamp(S.lane + d, 0, 2); if (n !== S.lane) { S.lane = n; A.sfx('slice', .18); } },
    upgrade: function (S, A, g) {
      S.si++; S.st = 0; var st = this.st(S);
      S.upg = 1.4; S.inv = Math.max(S.inv, 2.2); S.hudTitle = T('שלב ', 'Stage ') + (S.si + 1) + ' · ' + st[HE ? 'he' : 'en'];
      var bonus = A.add(40 + S.si * 20);
      A.banner(T('שדרוג! ', 'Upgrade! ') + st.bus[HE ? 'he' : 'en']); A.sfx('best', .9);
      A.pop(S.px, g.py - 90, '+' + bonus, '#FF6B5B', 1);
      ['#FFC83D', '#19B5A5', '#FF6B5B', '#8E7CFF', '#FFFFFF'].forEach(function (c) { A.burst(S.px, g.py, c, 12, 1.5); });
      S.objs = S.objs.filter(function (o) { return !o.bad; });   // a clean road right after the stop
    },
    update: function (S, dt, A) {
      var g = this.geo(A), st = this.st(S);
      S.st += dt;
      S.speed = st.v0 + Math.min(110, S.st * 4) + (S.si >= BUS_ST.length - 1 ? Math.min(220, S.t * .9) : 0);
      var v = S.speed * (S.turbo > 0 ? 1.45 : 1), dy = v * dt;
      S.road += dy; S.inv = Math.max(0, S.inv - dt); S.turbo = Math.max(0, S.turbo - dt); S.upg = Math.max(0, S.upg - dt);
      S.comboT = Math.max(0, S.comboT - dt); if (S.comboT === 0) S.combo = 0;
      S.busK += (st.bus.k - S.busK) * Math.min(1, dt * 4);   // the bus grows smoothly when it upgrades
      var tx = this.laneX(g, S.lane); S.px += (tx - S.px) * Math.min(1, dt * 14); S.tilt = clamp((tx - S.px) / g.lw, -1, 1) * .38;
      // bus stop at the end of each stage, then the upgrade
      if (S.si < BUS_ST.length - 1 && S.st >= st.len && !S.stop) S.stop = { y: -120 };
      if (S.stop) { S.stop.y += dy; if (S.stop.y >= g.py - 10) { S.stop = null; this.upgrade(S, A, g); } }
      else { S.nextRow -= dy; if (S.nextRow <= 0) { this.row(S, A); S.nextRow = Math.max(st.gap - 40, st.gap - S.st * 1.6); } }
      S.tickT += dt; while (S.tickT >= .25) { S.tickT -= .25; A.add(1); }
      // exhaust puffs
      if (S.tick % 4 === 0) S.puffs.push({ x: S.px + (A.R() - .5) * 10, y: g.py + this.blen(g, S) / 2, r: 4 + A.R() * 3, life: 1 });
      for (var i = S.puffs.length - 1; i >= 0; i--) { var pf = S.puffs[i]; pf.y += dy * .35 + 30 * dt; pf.r += 14 * dt; pf.life -= dt * 1.6; if (pf.life <= 0) S.puffs.splice(i, 1); }
      for (i = 0; i < S.bg.length; i++) { var b = S.bg[i]; b.y += dy * b.s; if (b.y > g.H + 30) { b.y = -30; b.x = A.R(); } }
      var half = this.blen(g, S) / 2;
      for (i = S.objs.length - 1; i >= 0; i--) {
        var o = S.objs[i]; o.y += dy;
        if (o.y > g.H + 90) { S.objs.splice(i, 1); continue; }
        if (Math.abs(o.x - S.px) < g.lw * .5 && Math.abs(o.y - g.py) < half + o.r * .6) {
          S.objs.splice(i, 1);
          if (o.bad) {
            if (S.turbo > 0) { A.burst(o.x, o.y, '#FFD54A', 18, 1.2); var sp = A.add(5); A.pop(o.x, o.y - 26, '+' + sp, '#B07A00'); A.sfx('splat', .5); continue; }
            if (S.inv > 0) continue;
            A.burst(o.x, o.y, o.k === 'fat' ? '#FFD54A' : o.k === 'soda' ? '#B5352E' : '#FF8FC0', 22, 1.1);
            A.hurt(1, o.k === 'fat' ? T('אוי, שומן!', 'Oops, fat!') : T('אוי, זבל!', 'Oops, junk!'), o.x, o.y - 30); S.inv = 1.4; S.combo = 0;
          } else if (o.k === 'goldcarrot') { S.turbo = 4.5; A.gold(4.5); A.banner(T('טורבו!', 'Turbo!')); A.burst(o.x, o.y, '#FFD34D', 24, 1.3); }
          else if (o.k === 'stetho') { A.slow(4); A.burst(o.x, o.y, '#3EC9B8', 20); }
          else {
            var base = o.k === 'o2' ? 10 : 15; S.combo++; S.comboT = 1.6; if (o.k === 'o2') { S.pax++; A.count('o2'); }
            var p = A.add(base + Math.min(10, Math.floor(S.combo / 3) * 2));
            A.pop(o.x, o.y - 26, '+' + p, o.k === 'o2' ? '#1576A8' : '#19A974');
            A.burst(o.x, o.y, o.k === 'o2' ? '#9FE6FF' : '#7CD36B', 12, .8); A.sfx('pop', .45);
            if (S.combo > 0 && S.combo % 6 === 0) { var cb = A.add(25); A.pop(S.px, g.py - half - 40, T('רצף ', 'Streak ') + S.combo + '! +' + cb, '#FF6B5B', 1); A.sfx('combo', .7); }
          }
        }
      }
    },
    blen: function (g, S) { return Math.min(g.lw * .58, 60) * (S.busK || 1.75); },
    draw: function (c, S, A) {
      var g = this.geo(A), W = g.W, H = g.H, t = S.t || 0, road = S.road || 0, st = this.st(S), self = this;
      var bgG = c.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, st.bg[0]); bgG.addColorStop(1, st.bg[1]); c.fillStyle = bgG; c.fillRect(-20, -20, W + 40, H + 40);
      (S.bg || []).forEach(function (b) { c.globalAlpha = .24; c.fillStyle = st.wall; c.beginPath(); c.arc(b.x * W, b.y, b.r, 0, 6.283); c.fill(); c.globalAlpha = .18; c.beginPath(); c.arc(b.x * W, b.y, b.r * .45, 0, 6.283); c.fill(); });
      c.globalAlpha = 1;
      var L0 = g.cx - g.rw / 2, R0 = g.cx + g.rw / 2;
      function wall(x0, side) {
        c.beginPath(); c.moveTo(x0, -10);
        for (var y = -10; y <= H + 10; y += 20) c.lineTo(x0 + side * (18 + Math.sin((y - road) * .018) * 7), y);
        for (y = H + 10; y >= -10; y -= 20) c.lineTo(x0 - side * (10 + Math.sin((y - road) * .018 + 1) * 3), y);
        c.closePath(); c.fill();
      }
      c.fillStyle = st.wall; wall(L0, -1); wall(R0, 1);
      var rg = c.createLinearGradient(L0, 0, R0, 0); rg.addColorStop(0, st.road[0]); rg.addColorStop(.5, st.road[1]); rg.addColorStop(1, st.road[0]);
      c.fillStyle = rg; c.fillRect(L0, -10, g.rw, H + 20);
      c.fillStyle = 'rgba(255,255,255,.62)';
      for (var s = 1; s <= 2; s++) { var lx = L0 + g.lw * s; for (var y = (road % 70) - 70; y < H + 40; y += 70) { A.rr(lx - 5, y, 10, 30, 5); c.fill(); } }
      // speed streaks when fast or in turbo
      var fast = (S.speed > 420 ? .5 : 0) + (S.turbo > 0 ? 1 : 0);
      if (fast) { c.fillStyle = 'rgba(255,255,255,' + (.18 * fast) + ')'; for (var k = 0; k < 9; k++) { var sx = L0 + 10 + ((k * 97) % (g.rw - 20)), sy = ((road * 1.6 + k * 131) % (H + 200)) - 100; A.rr(sx, sy, 3, 60, 2); c.fill(); } }
      // bus stop sign rolling in at the end of a stage
      if (S.stop) this.stopSign(c, S, g, A);
      (S.objs || []).forEach(function (o) {
        var by = o.y + Math.sin(t * 6 + o.ph) * 3;
        c.fillStyle = 'rgba(90,20,40,.15)'; c.beginPath(); c.ellipse(o.x, o.y + o.r * .85, o.r * .9, o.r * .28, 0, 0, 6.283); c.fill();
        if (o.k === 'fat') self.fat(c, o, t);
        else if (o.k === 'o2') self.pax(c, o.x, by, o.r, t + o.ph, A);
        else {
          if (o.k === 'goldcarrot' || o.k === 'stetho') { c.globalAlpha = .5 + .3 * Math.sin(t * 8); c.fillStyle = o.k === 'stetho' ? '#9FF0E6' : '#FFE27A'; c.beginPath(); c.arc(o.x, by, o.r * 1.4, 0, 6.283); c.fill(); c.globalAlpha = 1; }
          A.img(o.k, o.x, by, o.bad ? o.r * 2.3 : o.r * 2.2, o.bad ? 0 : Math.sin(t * 3 + o.ph) * .15);
        }
      });
      (S.puffs || []).forEach(function (pf) { c.globalAlpha = pf.life * .45; c.fillStyle = '#fff'; c.beginPath(); c.arc(pf.x, pf.y, pf.r, 0, 6.283); c.fill(); });
      c.globalAlpha = 1;
      this.bus(c, S, g, A, t);
      if (!S.preview) this.route(c, S, g, A);
      if (S.upg > 0) { c.globalAlpha = Math.min(.5, S.upg * .5); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    },
    // a passenger: a little red blood cell carrying an oxygen bubble, waving
    pax: function (c, x, y, r, ph, A) {
      var gr = c.createRadialGradient(x - 5, y - 6, 2, x, y, r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.4, '#D9F7FF'); gr.addColorStop(1, '#6ACDF5');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
      c.fillStyle = '#E2455B'; c.beginPath(); c.arc(x, y + 2, r * .55, 0, 6.283); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .2, y - r * .02, r * .13, 0, 6.283); c.arc(x + r * .2, y - r * .02, r * .13, 0, 6.283); c.fill();
      c.fillStyle = '#23305A'; c.beginPath(); c.arc(x - r * .2, y, r * .065, 0, 6.283); c.arc(x + r * .2, y, r * .065, 0, 6.283); c.fill();
      c.strokeStyle = '#7A1026'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + r * .18, r * .17, .2 * Math.PI, .8 * Math.PI); c.stroke();
      c.fillStyle = '#E2455B'; c.beginPath(); c.arc(x + r * .62, y - r * .1 + Math.sin(ph * 7) * 2, r * .14, 0, 6.283); c.fill();   // little waving hand
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - r * .45, y - r * .55, r * .22, r * .1, -.6, 0, 6.283); c.fill();
    },
    stopSign: function (c, S, g, A) {
      var y = S.stop.y, x = HE ? g.cx + g.rw / 2 + 34 : g.cx - g.rw / 2 - 34; x = clamp(x, 40, g.W - 40);
      c.fillStyle = 'rgba(35,48,90,.18)'; c.beginPath(); c.ellipse(x, y + 42, 22, 7, 0, 0, 6.283); c.fill();
      c.fillStyle = '#4A5680'; A.rr(x - 3, y - 6, 6, 48, 3); c.fill();
      c.fillStyle = '#19B5A5'; c.beginPath(); c.arc(x, y - 18, 24, 0, 6.283); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 18, 17, 0, 6.283); c.fill();
      c.fillStyle = '#19B5A5'; A.rr(x - 10, y - 27, 20, 14, 4); c.fill(); c.fillStyle = '#fff'; A.rr(x - 7, y - 25, 14, 5, 2); c.fill();
      c.fillStyle = '#23305A'; c.beginPath(); c.arc(x - 6, y - 11, 2.6, 0, 6.283); c.arc(x + 6, y - 11, 2.6, 0, 6.283); c.fill();
      // finish band across the road
      var bandY = y + 30; for (var i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#23305A'; c.fillRect(g.cx - g.rw / 2 + i * g.rw / 12, bandY, g.rw / 12, 14); }
    },
    bus: function (c, S, g, A, t) {
      var st = this.st(S), sk = st.bus, w = Math.min(g.lw * .58, 60), len = this.blen(g, S), px = S.px || g.cx, py = g.py;
      if (S.inv > 0 && S.upg === 0 && Math.floor(S.inv * 10) % 2) c.globalAlpha = .5;
      var pulse = S.upg > 0 ? 1 + Math.sin(S.upg * 18) * .06 : 1;
      c.fillStyle = 'rgba(70,20,40,.22)'; c.beginPath(); c.ellipse(px + 4, py + 6, w * .62, len * .54, 0, 0, 6.283); c.fill();
      c.save(); c.translate(px, py); c.rotate(S.tilt || 0); c.scale(pulse, pulse);
      // headlight beams
      var hb = c.createLinearGradient(0, -len / 2, 0, -len / 2 - 90); hb.addColorStop(0, 'rgba(255,244,190,.55)'); hb.addColorStop(1, 'rgba(255,244,190,0)');
      c.fillStyle = hb; c.beginPath(); c.moveTo(-w * .42, -len / 2); c.lineTo(-w * .75, -len / 2 - 90); c.lineTo(w * .75, -len / 2 - 90); c.lineTo(w * .42, -len / 2); c.closePath(); c.fill();
      // turbo flames
      if (S.turbo > 0 || sk.spoiler) {
        var fl = (S.turbo > 0 ? 34 : 12) * (0.8 + Math.random() * .4);
        [-1, 1].forEach(function (sd) {
          var fg = c.createLinearGradient(0, len / 2, 0, len / 2 + fl); fg.addColorStop(0, '#FFF3B0'); fg.addColorStop(.4, '#FFB938'); fg.addColorStop(1, 'rgba(255,90,60,0)');
          c.fillStyle = fg; c.beginPath(); c.moveTo(sd * w * .28 - 7, len / 2 - 2); c.lineTo(sd * w * .28, len / 2 + fl); c.lineTo(sd * w * .28 + 7, len / 2 - 2); c.closePath(); c.fill();
        });
      }
      // wheels
      c.fillStyle = '#2A2F45';
      [-.32, .3].forEach(function (f) { [-1, 1].forEach(function (sd) { A.rr(sd * w / 2 - (sd > 0 ? 3 : 7), len * f - 10, 10, 20, 4); c.fill(); }); });
      // body
      var bg = c.createLinearGradient(-w / 2, 0, w / 2, 0);
      if (sk.gold) { var sh = (t * .6) % 1; bg.addColorStop(0, '#C98700'); bg.addColorStop(Math.max(0, sh - .15), '#FFC83D'); bg.addColorStop(sh, '#FFF6C9'); bg.addColorStop(Math.min(1, sh + .15), '#FFC83D'); bg.addColorStop(1, '#C98700'); }
      else { bg.addColorStop(0, sk.dark); bg.addColorStop(.25, sk.body); bg.addColorStop(.75, sk.body); bg.addColorStop(1, sk.dark); }
      c.fillStyle = sk.dark; A.rr(-w / 2, -len / 2 + 3, w, len, w * .32); c.fill();
      c.fillStyle = bg; A.rr(-w / 2, -len / 2, w, len - 2, w * .32); c.fill();
      // roof
      c.fillStyle = sk.roof; A.rr(-w * .34, -len / 2 + w * .5, w * .68, len - w * .78, w * .18); c.fill();
      if (sk.deck) { c.fillStyle = 'rgba(255,255,255,.35)'; A.rr(-w * .26, -len / 2 + w * .66, w * .52, len - w * 1.2, w * .14); c.fill(); }
      // windscreen with Opti driving
      c.fillStyle = '#2B3A66'; A.rr(-w * .38, -len / 2 + w * .1, w * .76, w * .34, w * .14); c.fill();
      c.save(); A.rr(-w * .38, -len / 2 + w * .1, w * .76, w * .34, w * .14); c.clip(); A.img('opti-cheer', 0, -len / 2 + w * .34, w * .62); c.restore();
      c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-w * .3, -len / 2 + w * .12); c.lineTo(-w * .12, -len / 2 + w * .12); c.lineTo(-w * .26, -len / 2 + w * .42); c.lineTo(-w * .36, -len / 2 + w * .42); c.closePath(); c.fill();
      // destination sign above the windscreen
      c.fillStyle = '#23305A'; A.rr(-w * .3, -len / 2 + 2, w * .6, w * .1, 3); c.fill();
      c.fillStyle = '#FFD66B'; c.font = '700 ' + Math.round(w * .085) + 'px ' + A.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OPTI ' + (S.si + 1), 0, -len / 2 + 2 + w * .05); c.textBaseline = 'alphabetic';
      // roof AC unit and hatch
      c.fillStyle = 'rgba(35,48,90,.16)'; A.rr(-w * .2, -len / 2 + w * .66, w * .4, w * .26, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; A.rr(-w * .16, len / 2 - w * .62, w * .32, w * .22, 4); c.fill();
      // side windows with the passengers who boarded, and a door on the curb side
      var top = -len / 2 + w * .52, bot = len / 2 - w * .28, nWin = Math.max(3, Math.floor((bot - top) / 15)), wh = (bot - top) / nWin, seated = S.pax || 0, cols = ['#E2455B', '#FF8FC0', '#FFC83D', '#7CD36B', '#6ACDF5'];
      var doorSide = HE ? -1 : 1;
      for (var i = 0; i < nWin; i++) {
        var wy = top + i * wh;
        [-1, 1].forEach(function (sd, j) {
          var wx = sd * (w / 2 - 5);
          if (sd === doorSide && i === 1) { c.fillStyle = 'rgba(35,48,90,.55)'; A.rr(wx - 4, wy + 1, 8, wh * 1.6, 3); c.fill(); return; }
          if (sd === doorSide && i === 2) return;
          c.fillStyle = '#2B3A66'; A.rr(wx - 4, wy + 1, 8, wh - 3, 3); c.fill(); c.fillStyle = '#BFEFFF'; A.rr(wx - 3, wy + 2, 6, wh - 5, 2.5); c.fill();
          var idx = i * 2 + j; if (idx < seated) { c.fillStyle = cols[idx % cols.length]; c.beginPath(); c.arc(wx, wy + wh / 2, 3.3, 0, 6.283); c.fill(); }
        });
      }
      // spoiler and lights
      if (sk.spoiler) { c.fillStyle = sk.dark; A.rr(-w * .55, len / 2 - 10, w * 1.1, 8, 4); c.fill(); c.fillStyle = '#fff'; A.rr(-w * .5, len / 2 - 9, w, 2.5, 1.2); c.fill(); }
      c.fillStyle = '#FFF4BE'; c.beginPath(); c.arc(-w * .3, -len / 2 + 4, 4, 0, 6.283); c.arc(w * .3, -len / 2 + 4, 4, 0, 6.283); c.fill();
      c.fillStyle = '#FF5A4F'; A.rr(-w * .42, len / 2 - 6, 9, 4, 2); c.fill(); A.rr(w * .42 - 9, len / 2 - 6, 9, 4, 2); c.fill();
      if (sk.gold) { for (var q = 0; q < 3; q++) { var a = t * 3 + q * 2.1, sx = Math.cos(a) * w * .7, sy = Math.sin(a * 1.3) * len * .45; c.globalAlpha = .6 + .4 * Math.sin(t * 9 + q); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(sx, sy, 2.6, 0, 6.283); c.fill(); } }
      c.restore(); c.globalAlpha = 1;
    },
    // route to the next stop: rounded pill at the bottom with a little bus moving along it
    route: function (c, S, g, A) {
      var st = this.st(S), last = S.si >= BUS_ST.length - 1, k = last ? 1 : clamp(S.st / st.len, 0, 1);
      var bw = Math.min(300, g.W * .62), bx = g.cx - bw / 2, by = g.H - 28;
      c.fillStyle = 'rgba(255,255,255,.82)'; A.rr(bx - 8, by - 14, bw + 16, 28, 14); c.fill();
      c.fillStyle = 'rgba(35,48,90,.12)'; A.rr(bx, by - 4, bw, 8, 4); c.fill();
      var fx = HE ? bx + bw * (1 - k) : bx, fw = bw * k; c.fillStyle = st.bus.body; A.rr(fx, by - 4, Math.max(8, fw), 8, 4); c.fill();
      var mx = HE ? bx + bw * (1 - k) : bx + bw * k; c.fillStyle = st.bus.dark; A.rr(mx - 9, by - 8, 18, 16, 5); c.fill(); c.fillStyle = '#BFEFFF'; A.rr(mx - 6, by - 5, 12, 5, 2); c.fill();
      c.font = '700 13px ' + A.FONT; c.textAlign = HE ? 'left' : 'right'; c.fillStyle = '#23305A';
      var tx = last ? '\u2605' : (S.si + 2) + '';
      c.fillText(tx, HE ? bx - 24 : bx + bw + 24, by + 5);
      c.textAlign = HE ? 'right' : 'left'; c.fillStyle = '#1576A8'; c.font = '700 13px ' + A.FONT;
      c.fillText(T('נוסעים ', 'Riders ') + (S.pax || 0), HE ? bx + bw + 4 : bx - 4, by - 20);
    },
    fat: function (c, o, t) {
      var wob = Math.sin(t * 5 + o.ph) * .05;
      c.save(); c.translate(o.x, o.y); c.scale(1 + wob, 1 - wob);
      c.fillStyle = '#E9B22E'; o.lumps.forEach(function (l) { c.beginPath(); c.arc(l[0], l[1] + 3, l[2], 0, 6.283); c.fill(); });
      c.fillStyle = '#FFD54A'; o.lumps.forEach(function (l) { c.beginPath(); c.arc(l[0], l[1], l[2], 0, 6.283); c.fill(); });
      c.beginPath(); c.arc(0, 0, o.r * .6, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-o.r * .3, -o.r * .35, o.r * .2, o.r * .1, -.5, 0, 6.283); c.fill();
      c.fillStyle = '#6B4500'; c.beginPath(); c.arc(-o.r * .2, -o.r * .05, o.r * .08, 0, 6.283); c.arc(o.r * .2, -o.r * .05, o.r * .08, 0, 6.283); c.fill();
      c.beginPath(); c.arc(0, o.r * .25, o.r * .16, 1.15 * Math.PI, 1.85 * Math.PI); c.lineWidth = 3; c.strokeStyle = '#6B4500'; c.stroke();
      c.restore();
    },
    down: function (S, p) { S.sw = { x: p.x, y: p.y, moved: 0, used: false }; },
    move: function (S, p, A) {
      if (!S.sw) return; var dx = p.x - S.sw.x; S.sw.moved = Math.max(S.sw.moved, Math.abs(dx));
      if (!S.sw.used && Math.abs(dx) > 30) { this.move1(S, dx > 0 ? 1 : -1, A); S.sw.used = true; }
    },
    up: function (S, p, A) {
      if (S.sw && !S.sw.used && S.sw.moved < 14) { if (p.x < S.px - 12) this.move1(S, -1, A); else if (p.x > S.px + 12) this.move1(S, 1, A); }
      S.sw = null;
    },
    key: function (S, k, A) { if (k === 'ArrowLeft' || k === 'a') this.move1(S, -1, A); else if (k === 'ArrowRight' || k === 'd') this.move1(S, 1, A); }
  };

  /* =====================================================================
     2. Liver factory: SORTING LINE. Items ride a conveyor belt.
        Drag (or tap, then tap a bin) each one into the right bin before the belt ends.
     ===================================================================== */
  var CATS = [
    { id: 'now', col: '#4CC45A', dark: '#2E9A3C', icon: 'banana', he: 'אנרגיה עכשיו', en: 'Energy now' },
    { id: 'store', col: '#FFB938', dark: '#D98E0B', icon: 'sugar', he: 'למחסן', en: 'Store it' },
    { id: 'out', col: '#8E7CFF', dark: '#6552D6', icon: 'soda', he: 'החוצה', en: 'Throw out' }
  ];
  var KIND = { apple: 'now', banana: 'now', orange: 'now', strawberry: 'now', grapes: 'now', carrot: 'now', broccoli: 'now', melon: 'now', sugar: 'store', soda: 'out', donut: 'out', bomb: 'out' };
  var GOODS = ['apple', 'banana', 'orange', 'strawberry', 'grapes', 'carrot', 'broccoli', 'melon'], JUNK = ['soda', 'donut', 'bomb'];
  var SORT = {
    id: 'sorter', friend: 'friend-liver', goal: 300, tint: '#FFC27A',
    name: { he: 'פס המיון של הכבד', en: 'Liver Sorting Line' }, short: { he: 'פס המיון', en: 'Sorting Line' },
    rule: { he: 'גוררים כל דבר לסל הנכון לפני שהפס נגמר', en: 'Drag each item into the right bin before the belt ends' },
    legend: [['banana', { he: 'אוכל טוב: אנרגיה עכשיו', en: 'Good food: energy now' }, 'ok'], ['sugar', { he: 'סוכר: למחסן של הכבד', en: "Sugar: into the liver's store" }, 'warn'], ['soda', { he: 'ג\'אנק: החוצה', en: 'Junk: throw it out' }, 'no']],
    geo: function (A) {
      var W = A.W(), H = A.H(), p = A.portrait(), gap = p ? 10 : 22, bw = (W - gap * 4) / 3, bh = p ? 150 : 140;
      var by = p ? H * .44 : H * .4, binY = H - bh - (p ? 26 : 22), dir = HE ? -1 : 1, bins = [];
      for (var i = 0; i < 3; i++) { var slot = HE ? 2 - i : i; bins.push({ x: gap + slot * (bw + gap), y: binY, w: bw, h: bh, cat: CATS[i] }); }
      return { W: W, H: H, p: p, by: by, bh: 86, dir: dir, bins: bins, endX: dir > 0 ? W - 14 : 14, startX: dir > 0 ? -40 : W + 40 };
    },
    init: function (S) { S.items = []; S.spawnT = .4; S.bo = 0; S.streak = 0; S.drag = null; S.sel = null; S.hover = -1; S.pulse = [0, 0, 0]; S.bub = []; S.firstHint = 6; },
    speed: function (S) { return Math.min(235, 72 + S.t * 1.7); },
    spawn: function (S, A, g) {
      var last = S.items.filter(function (i) { return i.st === 'belt'; }).sort(function (a, b) { return g.dir > 0 ? a.x - b.x : b.x - a.x; })[0];
      if (last && Math.abs(last.x - g.startX) < 88) { S.spawnT = .15; return; }
      var r = A.R(), k = r < .5 ? GOODS[Math.floor(A.R() * GOODS.length)] : r < .74 ? 'sugar' : JUNK[Math.floor(A.R() * JUNK.length)];
      S.items.push({ k: k, cat: KIND[k], x: g.startX, y: g.by - 8, r: g.p ? 32 : 34, st: 'belt', rot: 0, vx: 0, vy: 0, sc: 1, ph: A.R() * 6 });
    },
    binAt: function (g, x, y) {
      for (var i = 0; i < 3; i++) { var b = g.bins[i]; if (x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 70 && y < b.y + b.h + 10) return i; }
      return -1;
    },
    resolve: function (S, A, g, it, bi) {
      var b = g.bins[bi]; it.st = 'gone';
      if (b.cat.id === it.cat) {
        S.streak++; var p = A.add(10 + Math.min(20, Math.floor(S.streak / 4) * 5)); S.pulse[bi] = 1;
        A.pop(b.x + b.w / 2, b.y - 16, '+' + p, b.cat.dark); A.burst(b.x + b.w / 2, b.y + 10, b.cat.col, 16, .9); A.sfx('pop', .6); A.count('sorted');
        if (S.streak % 8 === 0) { A.banner(T('רצף ', 'Streak ') + S.streak + '!'); A.sfx('combo'); }
      } else {
        S.streak = 0; A.burst(b.x + b.w / 2, b.y + 10, '#9AA3BF', 14, .8);
        var right = CATS.filter(function (c) { return c.id === it.cat; })[0];
        A.hurt(1, T('זה ל', 'That goes to ') + '"' + right[HE ? 'he' : 'en'] + '"', b.x + b.w / 2, b.y - 20);
      }
      if (S.sel === it) S.sel = null;
    },
    update: function (S, dt, A) {
      var g = this.geo(A), v = this.speed(S); S.bo += v * dt; S.firstHint = Math.max(0, S.firstHint - dt);
      S.spawnT -= dt; if (S.spawnT <= 0) { this.spawn(S, A, g); if (S.spawnT <= 0) S.spawnT = Math.max(.78, 1.95 - S.t * .02) * (.85 + A.R() * .3); }
      for (var k = 0; k < 3; k++) S.pulse[k] = Math.max(0, S.pulse[k] - dt * 3);
      if (S.bub.length < 10 && A.R() < dt * 4) S.bub.push({ x: A.R() * g.W, y: g.H + 10, r: 4 + A.R() * 9, v: 30 + A.R() * 40 });
      for (k = S.bub.length - 1; k >= 0; k--) { S.bub[k].y -= S.bub[k].v * dt; if (S.bub[k].y < -20) S.bub.splice(k, 1); }
      for (var i = S.items.length - 1; i >= 0; i--) {
        var it = S.items[i];
        if (it.st === 'belt') {
          it.x += g.dir * v * dt; it.y = g.by - 8 + Math.sin(S.t * 9 + it.ph) * 1.2; it.sc += (1 - it.sc) * Math.min(1, dt * 12);
          if ((g.dir > 0 && it.x > g.endX) || (g.dir < 0 && it.x < g.endX)) { it.st = 'fall'; it.vy = -60; it.vx = g.dir * v * .6; A.hurt(1, T('פספסת!', 'Missed!'), clamp(it.x, 60, g.W - 60), g.by + 70); if (S.sel === it) S.sel = null; S.streak = 0; }
        } else if (it.st === 'fall') {
          it.vy += 1500 * dt; it.y += it.vy * dt; it.x += it.vx * dt; it.rot += dt * 6 * g.dir; if (it.y > g.H + 60) it.st = 'gone';
        } else if (it.st === 'fly') {
          var b = g.bins[it.to], tx = b.x + b.w / 2, ty = b.y + 26; it.ft += dt * 3.6; var e = Math.min(1, it.ft);
          it.x = it.fx + (tx - it.fx) * e; it.y = it.fy + (ty - it.fy) * e - Math.sin(e * Math.PI) * 70; it.sc = 1.1 - .35 * e;
          if (e >= 1) this.resolve(S, A, g, it, it.to);
        } else if (it.st === 'ret') {
          it.y += (g.by - 8 - it.y) * Math.min(1, dt * 14); it.sc += (1 - it.sc) * Math.min(1, dt * 12); if (Math.abs(it.y - (g.by - 8)) < 2) it.st = 'belt';
        }
        if (it.st === 'gone') S.items.splice(i, 1);
      }
    },
    hit: function (S, p) {
      var best = null, bd = 1e9;
      S.items.forEach(function (it) { if (it.st !== 'belt') return; var d = Math.hypot(it.x - p.x, it.y - p.y); if (d < it.r * 1.35 && d < bd) { bd = d; best = it; } });
      return best;
    },
    send: function (S, it, bi) { it.st = 'fly'; it.to = bi; it.ft = 0; it.fx = it.x; it.fy = it.y; },
    down: function (S, p, A) {
      var g = this.geo(A), it = this.hit(S, p);
      if (it) { S.drag = { it: it, ox: p.x - it.x, oy: p.y - it.y, sx: p.x, sy: p.y, t: performance.now(), moved: 0 }; it.st = 'drag'; it.sc = 1.18; A.sfx('pop', .3); return; }
      var bi = this.binAt(g, p.x, p.y);
      if (bi >= 0 && S.sel && S.items.indexOf(S.sel) >= 0 && S.sel.st === 'belt') { this.send(S, S.sel, bi); S.sel = null; }
    },
    move: function (S, p, A) {
      var g = this.geo(A);
      if (!S.drag) { S.hover = -1; return; }
      var d = S.drag, it = d.it; d.moved = Math.max(d.moved, Math.hypot(p.x - d.sx, p.y - d.sy));
      it.x = p.x - d.ox; it.y = p.y - d.oy; S.hover = this.binAt(g, it.x, it.y + it.r * .5);
    },
    up: function (S, p, A) {
      var g = this.geo(A), d = S.drag; if (!d) return; S.drag = null; S.hover = -1;
      var it = d.it;
      if (d.moved < 12) { it.st = 'ret'; S.sel = it; A.sfx('pop', .4); return; }   // a tap selects; the next tap on a bin sends it
      var bi = this.binAt(g, it.x, it.y + it.r * .5);
      if (bi >= 0) this.send(S, it, bi); else it.st = 'ret';
    },
    draw: function (c, S, A) {
      var g = this.geo(A), W = g.W, H = g.H, t = S.t || 0, self = this;
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#FFE2BD'); bg.addColorStop(1, '#FFF5E6'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      // factory windows (soft tinted cards) and rising liver bubbles
      // bubble tanks of the liver factory, between the HUD and the belt
      var tw = g.p ? W * .2 : Math.min(130, W * .12), th = Math.max(90, Math.min(170, g.by - 150)), ty = g.by - g.bh / 2 + 6 - th, n = g.p ? 3 : 4;
      for (var w = 0; w < n; w++) {
        var tx = (g.dir > 0 ? W * .3 : W * .06) + w * (g.p ? W * .23 : W * .16); if (g.dir > 0 && tx + tw > W - 10) continue;
        c.fillStyle = 'rgba(255,255,255,.55)'; A.rr(tx, ty, tw, th, 24); c.fill();
        var lv = ty + th * (.38 + .08 * Math.sin(t * 1.3 + w)), lg = c.createLinearGradient(0, lv, 0, ty + th); lg.addColorStop(0, '#FFC46B'); lg.addColorStop(1, '#F59A3B');
        c.save(); A.rr(tx + 6, ty + 6, tw - 12, th - 12, 18); c.clip(); c.fillStyle = lg;
        c.beginPath(); c.moveTo(tx, ty + th); for (var xx = tx; xx <= tx + tw; xx += 8) c.lineTo(xx, lv + Math.sin(xx * .12 + t * 3 + w) * 3); c.lineTo(tx + tw, ty + th); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; for (var bb = 0; bb < 4; bb++) { var bph = (t * .6 + bb * .27 + w * .13) % 1; c.beginPath(); c.arc(tx + tw * (.25 + .17 * bb), ty + th - 12 - bph * (ty + th - 12 - lv), 3 + (bb % 2) * 2, 0, 6.283); c.fill(); }
        c.restore();
        c.fillStyle = '#C97A2B'; A.rr(tx + tw * .3, ty - 10, tw * .4, 14, 7); c.fill();
      }
      (S.bub || []).forEach(function (b) { c.globalAlpha = .4; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fill(); c.globalAlpha = 1; });
      // the liver friend runs the machine, standing at the start of the belt
      var fx = g.dir > 0 ? 70 : W - 70; A.img('friend-liver', fx, g.by - 96 + Math.sin(t * 2.5) * 4, g.p ? 104 : 124);
      // belt
      var top = g.by - g.bh / 2 + 18;
      c.fillStyle = '#2B3A6B'; A.rr(-30, top, W + 60, g.bh - 10, 22); c.fill();
      c.fillStyle = '#4A5B92'; A.rr(-30, top, W + 60, g.bh - 30, 18); c.fill();
      c.fillStyle = 'rgba(255,255,255,.09)'; var off = (S.bo || 0) % 44 * (g.dir > 0 ? 1 : -1);
      for (var x = -44 + off; x < W + 44; x += 44) { A.rr(x, top + 6, 22, g.bh - 42, 6); c.fill(); }
      c.fillStyle = '#9AA6C9'; for (x = 26; x < W; x += 58) { c.beginPath(); c.arc(x, top + g.bh - 18, 7, 0, 6.283); c.fill(); }
      // end of the belt: the drop
      var ex = g.dir > 0 ? W - 34 : 0; c.fillStyle = 'rgba(229,72,77,.18)'; A.rr(ex, top - 6, 34, g.bh, 14); c.fill();
      c.fillStyle = '#E5484D'; c.font = '700 20px ' + A.FONT; c.textAlign = 'center'; c.fillText('!', ex + 17, top + 30);
      // bins
      g.bins.forEach(function (b, i) { self.bin(c, A, b, i, S, t); });
      // items (dragged and flying last)
      var items = (S.items || []).slice().sort(function (a, b) { return (a.st === 'drag' || a.st === 'fly' ? 1 : 0) - (b.st === 'drag' || b.st === 'fly' ? 1 : 0); });
      items.forEach(function (it) {
        var lift = it.st === 'drag' ? 14 : 0;
        if (it.st === 'belt' || it.st === 'ret' || it.st === 'drag') { c.fillStyle = 'rgba(20,30,60,.22)'; c.beginPath(); c.ellipse(it.x, it.st === 'drag' ? it.y + it.r + lift : g.by + 14, it.r * .8, it.r * .22, 0, 0, 6.283); c.fill(); }
        if (it === S.sel) { c.globalAlpha = .45 + .25 * Math.sin(t * 10); c.fillStyle = '#FF6B5B'; c.beginPath(); c.arc(it.x, it.y, it.r * 1.32, 0, 6.283); c.fill(); c.globalAlpha = 1; }
        A.img(it.k, it.x, it.y - lift * .3, it.r * 2.15 * (it.sc || 1), it.rot || 0);
      });
      if (S.firstHint > 0 && S.items && S.items.length) {
        c.globalAlpha = Math.min(1, S.firstHint); c.font = '700 ' + (g.p ? 17 : 19) + 'px ' + A.FONT; c.textAlign = 'center';
        var msg = T('גוררים לסל הנכון', 'Drag into the right bin'), tw = c.measureText(msg).width + 28;
        c.fillStyle = '#fff'; A.rr(W / 2 - tw / 2, g.by + 62, tw, 36, 18); c.fill(); c.fillStyle = '#23305A'; c.fillText(msg, W / 2, g.by + 86); c.globalAlpha = 1;
      }
    },
    bin: function (c, A, b, i, S, t) {
      var hov = S.hover === i, pl = S.pulse ? S.pulse[i] : 0, cat = b.cat;
      var sc = 1 + pl * .08 + (hov ? .05 : 0), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      c.save(); c.translate(cx, cy); c.scale(sc, sc); c.translate(-cx, -cy);
      if (S.sel) { c.globalAlpha = .35 + .2 * Math.sin(t * 8); c.fillStyle = '#fff'; A.rr(b.x - 6, b.y - 6, b.w + 12, b.h + 12, 26); c.fill(); c.globalAlpha = 1; }
      c.fillStyle = cat.dark; A.rr(b.x, b.y + 8, b.w, b.h - 8, 22); c.fill();
      var gg = c.createLinearGradient(0, b.y, 0, b.y + b.h); gg.addColorStop(0, cat.col); gg.addColorStop(1, cat.dark);
      c.fillStyle = gg; A.rr(b.x, b.y, b.w, b.h - 10, 22); c.fill();
      c.fillStyle = 'rgba(0,0,0,.22)'; A.rr(b.x + 10, b.y + 8, b.w - 20, 22, 11); c.fill();
      A.img(cat.icon, cx, b.y + b.h * .47, Math.min(62, b.w * .5));
      c.fillStyle = '#fff'; c.font = '700 ' + (b.w < 125 ? 15 : 18) + 'px ' + A.FONT; c.textAlign = 'center'; c.fillText(cat[HE ? 'he' : 'en'], cx, b.y + b.h - 22);
      c.restore();
    }
  };

  /* =====================================================================
     3. Kidney water park: THE FILTER. Water and gunk drip from the pipes.
        Tap the gunk to pop it, let the clean drops reach the pool.
     ===================================================================== */
  var FIL = {
    id: 'filter', friend: 'friend-kidneys', goal: 300, tint: '#7FD8FF',
    name: { he: 'המסנן של הכליות', en: 'Kidney Filter' }, short: { he: 'המסנן', en: 'The Filter' },
    rule: { he: 'מפוצצים את הלכלוך, נותנים למים הנקיים לעבור', en: 'Pop the gunk, let the clean water through' },
    legend: [['water', { he: 'טיפת מים: לא נוגעים', en: "Water drop: don't touch" }, 'ok'], ['sugar', { he: 'לכלוך, סוכר ושתייה מתוקה: מפוצצים', en: 'Gunk, sugar and soda: pop them' }, 'no']],
    geo: function (A) {
      var W = A.W(), H = A.H(), p = A.portrait(), n = p ? 3 : 4, pipes = [];
      for (var i = 0; i < n; i++) pipes.push(W * (i + .5) / n);
      return { W: W, H: H, p: p, pipes: pipes, pool: H - (p ? 118 : 96), top: 84 };
    },
    init: function (S) { S.drops = []; S.spawnT = .6; S.murk = 0; S.combo = 0; S.comboT = 0; S.level = .35; S.lastPipe = -1; },
    update: function (S, dt, A) {
      var g = this.geo(A), fall = Math.min(300, 105 + S.t * 2.3);
      S.murk = Math.max(0, S.murk - dt * .03); S.comboT = Math.max(0, S.comboT - dt); if (!S.comboT) S.combo = 0;
      S.spawnT -= dt;
      if (S.spawnT <= 0) {
        var pi = Math.floor(A.R() * g.pipes.length); if (pi === S.lastPipe) pi = (pi + 1) % g.pipes.length; S.lastPipe = pi;
        var r = A.R(), bad = Math.min(.55, .4 + S.t / 400), k = r < bad ? (A.R() < .62 ? 'gunk' : A.R() < .5 ? 'sugar' : 'soda') : r < bad + .03 && S.t > 10 ? 'stetho' : 'water';
        var d = { k: k, bad: k === 'gunk' || k === 'sugar' || k === 'soda', x: g.pipes[pi], x0: g.pipes[pi], y: g.top + 40, vy: fall * (.85 + A.R() * .3), r: k === 'water' ? 25 : 28, ph: A.R() * 6, sw: 10 + A.R() * 16, spikes: [] };
        for (var j = 0; j < 9; j++) d.spikes.push(.8 + A.R() * .35);
        S.drops.push(d); S.spawnT = Math.max(.4, 1.08 - S.t * .012) * (.8 + A.R() * .4);
      }
      for (var i = S.drops.length - 1; i >= 0; i--) {
        var o = S.drops[i]; o.y += o.vy * dt; o.x = o.x0 + Math.sin(S.t * 2.2 + o.ph) * o.sw;
        if (o.y > g.pool + 4) {
          S.drops.splice(i, 1);
          if (o.bad) { S.murk = Math.min(1, S.murk + .25); A.burst(o.x, g.pool, '#8A6F9E', 14, .7); A.hurt(1, T('לכלוך בבריכה!', 'Gunk in the pool!'), clamp(o.x, 80, g.W - 80), g.pool - 30); }
          else if (o.k === 'water') { var p = A.add(3); S.level = Math.min(1, S.level + .02); A.burst(o.x, g.pool, '#9FE6FF', 8, .6); A.pop(o.x, g.pool - 22, '+' + p, '#1576A8'); A.count('clean'); }
        }
      }
    },
    down: function (S, p, A) {
      var best = null, bd = 1e9;
      S.drops.forEach(function (o) { var d = Math.hypot(o.x - p.x, o.y - p.y); if (d < o.r * 1.5 && d < bd) { bd = d; best = o; } });
      if (!best) return;
      S.drops.splice(S.drops.indexOf(best), 1);
      if (best.k === 'stetho') { A.slow(4); A.burst(best.x, best.y, '#3EC9B8', 18); return; }
      if (best.bad) {
        S.combo++; S.comboT = 1.4; var pts = A.add(10 + Math.min(15, (S.combo - 1) * 3));
        A.pop(best.x, best.y - 26, '+' + pts, '#6552D6', S.combo >= 4 ? 1 : 0); A.burst(best.x, best.y, best.k === 'soda' ? '#B5352E' : best.k === 'sugar' ? '#FFFFFF' : '#9C7BC9', 20, 1.1);
        A.sfx('splat', .5); A.sfx('pop', .4); A.count('popped');
        if (S.combo > 0 && S.combo % 6 === 0) { A.banner(T('מסנן על!', 'Super filter!')); A.sfx('combo'); }
      } else {
        S.combo = 0; A.burst(best.x, best.y, '#7FD8FF', 16, .9); A.hurt(1, T('אלה מים נקיים!', 'That was clean water!'), best.x, best.y - 30);
      }
    },
    draw: function (c, S, A) {
      var g = this.geo(A), W = g.W, H = g.H, t = S.t || 0;
      var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#C9F2FF'); bg.addColorStop(1, '#F0FCFF'); c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
      // water park tiles: soft tinted squares
      c.fillStyle = 'rgba(255,255,255,.32)'; var ts = g.p ? 84 : 96;
      for (var y = g.top + 70; y < g.pool - 20; y += ts) for (var x = (Math.floor(y / ts) % 2) * ts / 2 - ts / 2; x < W; x += ts) { A.rr(x + 6, y + 6, ts - 12, ts - 12, 14); c.fill(); }
      // pipes
      // the filter: a teal water channel under the HUD with a pipe per stream
      c.fillStyle = '#9DE3EE'; A.rr(-20, g.top - 12, W + 40, 34, 17); c.fill();
      g.pipes.forEach(function (px) {
        c.fillStyle = '#0E8F83'; A.rr(px - 26, g.top - 6, 52, 40, 14); c.fill();
        c.fillStyle = '#19B5A5'; A.rr(px - 22, g.top - 6, 44, 32, 12); c.fill();
        c.fillStyle = '#0B6F66'; A.rr(px - 32, g.top + 22, 64, 18, 9); c.fill();
      });
      // drops
      var self = this;
      (S.drops || []).forEach(function (o) {
        if (o.k === 'gunk') self.gunk(c, o, t);
        else if (o.k === 'stetho') { c.globalAlpha = .5 + .3 * Math.sin(t * 8); c.fillStyle = '#9FF0E6'; c.beginPath(); c.arc(o.x, o.y, o.r * 1.35, 0, 6.283); c.fill(); c.globalAlpha = 1; A.img('stetho', o.x, o.y, o.r * 2.2); }
        else A.img(o.k, o.x, o.y, o.r * 2.3, o.k === 'water' ? 0 : Math.sin(t * 3 + o.ph) * .3);
      });
      // pool with a moving surface; gunk makes it murky
      var m = S.murk || 0, cA = mix('#5ED2F5', '#9C8A5E', m), cB = mix('#1F9BD1', '#6E5E3A', m);
      var pg = c.createLinearGradient(0, g.pool, 0, H); pg.addColorStop(0, cA); pg.addColorStop(1, cB); c.fillStyle = pg;
      c.beginPath(); c.moveTo(-10, H + 10);
      for (x = -10; x <= W + 10; x += 14) c.lineTo(x, g.pool + Math.sin(x * .03 + t * 2.4) * 5 + Math.sin(x * .011 - t) * 3);
      c.lineTo(W + 10, H + 10); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; for (var k = 0; k < 5; k++) { var hx = (k * 97 + t * 30) % (W + 60) - 30; c.beginPath(); c.ellipse(hx, g.pool + 26 + (k % 2) * 22, 22, 5, 0, 0, 6.283); c.fill(); }
      // the kidney friends watch the pool
      A.img('friend-kidneys', HE ? 64 : W - 64, g.pool + 4 + Math.sin(t * 2) * 4, g.p ? 96 : 110);
    },
    gunk: function (c, o, t) {
      var r = o.r, rot = t * 1.5 + o.ph;
      c.save(); c.translate(o.x, o.y);
      c.fillStyle = 'rgba(60,30,80,.18)'; c.beginPath(); c.arc(2, 4, r, 0, 6.283); c.fill();
      c.fillStyle = '#7A5AA8'; c.beginPath();
      for (var i = 0; i < 18; i++) { var a = rot + i / 18 * 6.283, rr = i % 2 ? r * .78 : r * o.spikes[i >> 1]; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath(); c.fill();
      c.fillStyle = '#9C7BC9'; c.beginPath(); c.arc(0, 0, r * .66, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * .25, -r * .3, r * .2, r * .1, -.5, 0, 6.283); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .22, -r * .02, r * .17, 0, 6.283); c.arc(r * .22, -r * .02, r * .17, 0, 6.283); c.fill();
      c.fillStyle = '#2A1840'; c.beginPath(); c.arc(-r * .2, r * .02, r * .08, 0, 6.283); c.arc(r * .2, r * .02, r * .08, 0, 6.283); c.fill();
      c.fillStyle = '#2A1840'; c.fillRect(-r * .4, -r * .3, r * .3, r * .07); c.fillRect(r * .1, -r * .3, r * .3, r * .07);
      c.restore();
    }
  };
  function mix(a, b, k) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), r = (pa >> 16) + (((pb >> 16) - (pa >> 16)) * k), g = ((pa >> 8) & 255) + ((((pb >> 8) & 255) - ((pa >> 8) & 255)) * k), bl = (pa & 255) + (((pb & 255) - (pa & 255)) * k);
    return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(bl) + ')';
  }

  Q.push(BUS, SORT, FIL);
})();
