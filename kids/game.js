/* "Opti Catch" mini game for /kids/ and /en/kids/. No ads, no tracking beyond the page's own analytics consent.
   Local data only (localStorage): best score, rounds today, riddle/game stars, optional player token from the parent signup. */
(function () {
  'use strict';
  var HE = (document.documentElement.lang || 'he').indexOf('he') === 0;
  var SB = 'https://uxgdffvovqtntwjywlsk.supabase.co/rest/v1/rpc/';
  var SK = 'sb_publishable_kzXi2Qrr3WZY2_f1b-KkQg_F8z-3WPE';
  var ROUND = 60, STEP = 1 / 60, DAILY = 5, MAXSCORE = 2500, STAR_AT = 300;
  var IMG = (window.KIDS_IMG || '/img-opti/hd/');
  var TX = HE ? {
    play: 'משחק רגיל', weekly: 'אתגר השבוע', friend: 'אתגר מ', again: 'עוד סיבוב', share: 'לאתגר חבר',
    score: 'נקודות', best: 'השיא שלי', time: 'זמן', cap: 'כל הכבוד! שיחקת היום 5 סיבובים. נתראה מחר.',
    left: function (n) { return n === 1 ? 'נשאר עוד סיבוב אחד היום' : 'נשארו עוד ' + n + ' סיבובים היום'; },
    over: 'הסיבוב נגמר!', newbest: 'שיא חדש!', star: 'הרווחת כוכב!', starDone: 'כוכב המשחק של היום כבר אצלך',
    starNeed: 'עוד קצת: ב־' + STAR_AT + ' נקודות מקבלים כוכב (פעם ביום)',
    you: 'את/ה', vs: 'נגד', win: 'ניצחת באתגר!', tie: 'תיקו! אותו ניקוד בדיוק', lose: 'כמעט! נסו שוב באותו שלב',
    copied: 'הקישור הועתק. שלחו אותו לחבר', shareTxt: 'אתגר אותך ב"אופטי תופס"! הניקוד שלי: ',
    cheer: ['יש!', 'כל הכבוד!', 'שלוק!', 'עוד!', 'אלופים!'], oops: ['אופס, סוכר!', 'אוי!'],
    lbEmpty: 'עוד אין תוצאות השבוע. אולי את/ה הראשון/ה?', lbOff: 'טבלת השבוע תיפתח בקרוב.',
    myRank: function (r, s) { return 'המקום שלך השבוע: ' + r + ' (' + s + ' נקודות)'; },
    noNick: 'כדי להופיע בטבלה, ההורה צריך להירשם למטה ולבחור לך כינוי.', sendErr: 'הניקוד נשמר רק כאן במכשיר.',
    hint: 'גוררים את אופטי ימינה ושמאלה (או חצים במקלדת). תופסים מים ואוכל טוב, ובורחים מפצצות סוכר!',
    sndOn: 'צליל פועל', sndOff: 'צליל כבוי', go: 'יוצאים!'
  } : {
    play: 'Free play', weekly: "This week's challenge", friend: 'Challenge from ', again: 'Play again', share: 'Challenge a friend',
    score: 'points', best: 'My best', time: 'Time', cap: 'Great job! You played 5 rounds today. See you tomorrow.',
    left: function (n) { return n === 1 ? '1 round left today' : n + ' rounds left today'; },
    over: 'Round over!', newbest: 'New best!', star: 'You earned a star!', starDone: "You already have today's game star",
    starNeed: 'Almost: ' + STAR_AT + ' points earns a star (once a day)',
    you: 'You', vs: 'vs', win: 'You won the challenge!', tie: 'A tie! Exactly the same score', lose: 'So close! Try the same level again',
    copied: 'Link copied. Send it to a friend', shareTxt: 'I challenge you to Opti Catch! My score: ',
    cheer: ['Yes!', 'Nice!', 'Gulp!', 'More!', 'Champ!'], oops: ['Oops, sugar!', 'Oh no!'],
    lbEmpty: 'No scores yet this week. Maybe you will be first?', lbOff: "This week's table opens soon.",
    myRank: function (r, s) { return 'Your place this week: ' + r + ' (' + s + ' points)'; },
    noNick: 'To appear in the table, a parent signs up below and picks a nickname for you.', sendErr: 'Your score is saved on this device only.',
    hint: 'Drag Opti left and right (or use the arrow keys). Catch water and good food, dodge the sugar bombs!',
    sndOn: 'Sound on', sndOff: 'Sound off', go: "Let's go!"
  };

  /* ---------- storage ---------- */
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function weekKey() { // Sunday 00:00 Israel time starts the week (matches kids_week_key in the DB)
    var now = new Date(), il;
    try { il = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jerusalem' })); } catch (e) { il = now; }
    il.setDate(il.getDate() - il.getDay());
    return il.getFullYear() + '-' + ('0' + (il.getMonth() + 1)).slice(-2) + '-' + ('0' + il.getDate()).slice(-2);
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var G = lsGet('optimal_kids_game', {});
  if (G.day !== today()) { G.day = today(); G.rounds = 0; }
  G.best = G.best || 0;
  function saveG() { lsSet('optimal_kids_game', G); }
  function player() { return lsGet('optimal_kids_player', null); }

  /* ---------- DOM ---------- */
  var box = document.getElementById('gameBox'); if (!box) return;
  var cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  var ov = document.getElementById('gameOv'), hud = { s: document.getElementById('gScore'), t: document.getElementById('gTime'), c: document.getElementById('gCombo') };
  var sndBtn = document.getElementById('gSnd');
  var sound = false;

  /* ---------- sprites ---------- */
  var SPR = {}, names = ['opti-cheer', 'opti-wave', 'friend-heart', 'friend-kidneys', 'friend-liver', 'friend-sun'];
  names.forEach(function (n) { var im = new Image(); im.decoding = 'async'; im.src = IMG + n + '.webp'; SPR[n] = im; });

  /* ---------- layout ---------- */
  var W = 800, H = 500, scale = 1, portrait = false;
  function layout() {
    var cw = box.clientWidth; portrait = cw < 600;
    W = portrait ? 420 : 800; H = portrait ? 560 : 500;
    scale = cw / W;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.style.width = cw + 'px'; cv.style.height = (H * scale) + 'px';
    cv.width = Math.round(cw * dpr); cv.height = Math.round(H * scale * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (!S || !S.running) draw();
  }

  /* ---------- sound (off by default) ---------- */
  var ac = null;
  function beep(f, d, type, vol) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + d);
      g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
  function paintSnd() { sndBtn.innerHTML = '<i class="ph-duotone ' + (sound ? 'ph-speaker-high' : 'ph-speaker-slash') + '" aria-hidden="true"></i>'; sndBtn.setAttribute('aria-label', sound ? TX.sndOn : TX.sndOff); sndBtn.setAttribute('aria-pressed', sound ? 'true' : 'false'); }
  sndBtn.addEventListener('click', function () { sound = !sound; paintSnd(); if (sound) beep(660, .12); });
  paintSnd();

  /* ---------- game state ---------- */
  var TYPES = {
    water: { pts: 10, col: '#5BD6E0' }, apple: { pts: 15, col: '#FF6B6B' }, carrot: { pts: 15, col: '#FF9F43' },
    leaf: { pts: 15, col: '#2EC49A' }, berry: { pts: 15, col: '#7C8CFF' }, star: { pts: 50, col: '#FFC94A' }, bomb: { pts: -25, col: '#FF5FA2' }
  };
  var S = null, keys = {}, target = null;
  function newState(seed, mode) {
    return { seed: seed, mode: mode, R: rng(seed), t: 0, tick: 0, next: .6, items: [], parts: [], floats: [], score: 0, combo: 0, caught: 0,
      x: .5, vx: 0, squash: 0, dizzy: 0, shake: 0, cheer: [{ y: 0, v: 0, msg: '', mt: 0 }, { y: 0, v: 0, msg: '', mt: 0 }], running: true };
  }
  function mult() { return 1 + Math.min(Math.floor(S.combo / 5), 3) * .25; }
  function optiW() { return portrait ? W * .27 : W * .15; }
  function spawn() {
    var r = S.R, p = S.t / ROUND, roll = r(), type;
    if (roll < .17 + .1 * p) type = 'bomb';
    else if (roll < .2 + .1 * p) type = 'star';
    else if (roll < .55) type = 'water';
    else type = ['apple', 'carrot', 'leaf', 'berry'][Math.floor(r() * 4)];
    S.items.push({ type: type, x: .07 + r() * .86, y: -30, v: (.3 + .32 * p + r() * .08) * H, rot: r() * 6.28, vr: (r() - .5) * 3, size: type === 'star' ? 26 : 22 });
    S.next = S.t + Math.max(.42, .85 - .43 * p) * (.75 + r() * .5);
  }
  function burst(x, y, col, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, sp = 60 + Math.random() * 160; S.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: .6 + Math.random() * .4, col: col, r: 2 + Math.random() * 3 }); } }
  function update(dt) {
    S.t += dt; S.tick++;
    if (S.t >= S.next && S.t < ROUND - .8) spawn();
    // movement
    var maxV = 1.5 * (S.dizzy > 0 ? .45 : 1), dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
    if (dir) { S.vx = dir * maxV; target = null; }
    else if (target != null) { var d = target - S.x; S.vx = Math.max(-maxV, Math.min(maxV, d * 12)); }
    else S.vx *= .8;
    var hw = optiW() / 2 / W; S.x = Math.max(hw, Math.min(1 - hw, S.x + S.vx * dt));
    S.squash *= .86; S.dizzy = Math.max(0, S.dizzy - dt); S.shake *= .88;
    // items
    var oy = H - (portrait ? 92 : 88), ox = S.x * W, ow = optiW();
    for (var i = S.items.length - 1; i >= 0; i--) {
      var it = S.items[i]; it.y += it.v * dt; it.rot += it.vr * dt;
      var ix = it.x * W;
      if (it.y > oy - 10 && it.y < oy + 30 && Math.abs(ix - ox) < ow * .48) {
        var ty = TYPES[it.type];
        if (it.type === 'bomb') { S.score = Math.max(0, S.score - 25); S.combo = 0; S.dizzy = .6; S.shake = 10; burst(ix, it.y, ty.col, 18); S.floats.push({ x: ix, y: it.y, txt: '-25', col: ty.col, life: 1 }); say(TX.oops); beep(140, .25, 'square', .06); }
        else { S.combo++; var p = Math.round(ty.pts * mult()); S.score = Math.min(MAXSCORE, S.score + p); S.caught++; S.squash = 1; burst(ix, it.y, ty.col, it.type === 'star' ? 22 : 10); S.floats.push({ x: ix, y: it.y - 10, txt: '+' + p, col: ty.col, life: 1 }); if (S.combo % 5 === 0 || it.type === 'star') say(TX.cheer); beep(it.type === 'star' ? 880 : 520 + Math.min(S.combo, 15) * 20, .1); }
        S.items.splice(i, 1); continue;
      }
      if (it.y > H + 40) { if (it.type !== 'bomb') S.combo = 0; S.items.splice(i, 1); }
    }
    for (i = S.parts.length - 1; i >= 0; i--) { var q = S.parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 380 * dt; q.life -= dt; if (q.life <= 0) S.parts.splice(i, 1); }
    for (i = S.floats.length - 1; i >= 0; i--) { var f = S.floats[i]; f.y -= 50 * dt; f.life -= dt * 1.1; if (f.life <= 0) S.floats.splice(i, 1); }
    S.cheer.forEach(function (c) { c.v += 1400 * dt; c.y = Math.min(0, c.y + c.v * dt); if (c.y === 0) c.v = 0; c.mt = Math.max(0, c.mt - dt); });
    if (S.t >= ROUND) end();
  }
  function say(list) { var c = S.cheer[S.tick % 2]; c.v = -420; c.msg = list[S.tick % list.length]; c.mt = 1.1; }

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function sprite(im, cx, by, h, sx, sy) { if (!im.complete || !im.naturalWidth) return; var w = h * im.naturalWidth / im.naturalHeight; ctx.save(); ctx.translate(cx, by); ctx.scale(sx || 1, sy || 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); }
  function drawItem(it) {
    var s = it.size, c = TYPES[it.type].col, g;
    ctx.save(); ctx.translate(it.x * W, it.y);
    ctx.shadowColor = c; ctx.shadowBlur = 14;
    if (it.type === 'water') {
      g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#BFF4EE'); g.addColorStop(1, '#2BA8C8');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -s * 1.1); ctx.bezierCurveTo(s * .9, -s * .1, s * .8, s * .85, 0, s * .85); ctx.bezierCurveTo(-s * .8, s * .85, -s * .9, -s * .1, 0, -s * 1.1); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-s * .28, s * .15, s * .12, s * .22, -.4, 0, 6.28); ctx.fill();
    } else if (it.type === 'apple') {
      ctx.rotate(it.rot * .15); g = ctx.createRadialGradient(-s * .3, -s * .3, 2, 0, 0, s); g.addColorStop(0, '#FF9A8A'); g.addColorStop(1, '#D93A3A');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-s * .32, 0, s * .62, 0, 6.28); ctx.arc(s * .32, 0, s * .62, 0, 6.28); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#2EC49A'; ctx.beginPath(); ctx.ellipse(s * .25, -s * .72, s * .3, s * .14, -.5, 0, 6.28); ctx.fill();
      ctx.strokeStyle = '#7A4A2A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -s * .45); ctx.lineTo(0, -s * .85); ctx.stroke();
    } else if (it.type === 'carrot') {
      ctx.rotate(it.rot * .3 + .6); g = ctx.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, '#FFB86B'); g.addColorStop(1, '#F07A1E');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * .4, -s * .7); ctx.quadraticCurveTo(0, -s * .9, s * .4, -s * .7); ctx.lineTo(0, s * 1.1); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#2EC49A'; for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(k * s * .2, -s * 1.0, s * .1, s * .32, k * .4, 0, 6.28); ctx.fill(); }
    } else if (it.type === 'leaf') {
      ctx.rotate(it.rot * .3); g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#7BEA9E'); g.addColorStop(1, '#1C8A72');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s * .55, s * 1.0, 0, 0, 6.28); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -s * .8); ctx.lineTo(0, s * .8); ctx.stroke();
    } else if (it.type === 'berry') {
      ctx.rotate(it.rot * .2); [[-.35, .1], [.35, .1], [0, -.38], [0, .5]].forEach(function (p) { var gg = ctx.createRadialGradient(p[0] * s - 3, p[1] * s - 3, 1, p[0] * s, p[1] * s, s * .42); gg.addColorStop(0, '#B8C2FF'); gg.addColorStop(1, '#4B55C9'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, s * .4, 0, 6.28); ctx.fill(); });
    } else if (it.type === 'star') {
      ctx.rotate(it.rot); g = ctx.createRadialGradient(0, 0, 2, 0, 0, s); g.addColorStop(0, '#FFF1B8'); g.addColorStop(1, '#FFB21E');
      ctx.fillStyle = g; ctx.beginPath(); for (var j = 0; j < 10; j++) { var a = j * Math.PI / 5 - Math.PI / 2, rad = j % 2 ? s * .45 : s; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill();
    } else { // sugar bomb
      g = ctx.createRadialGradient(-s * .3, -s * .3, 2, 0, 0, s); g.addColorStop(0, '#FFB3D6'); g.addColorStop(1, '#C2186B');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * .85, 0, 6.28); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.85)'; for (var m = 0; m < 6; m++) { ctx.beginPath(); ctx.arc(Math.cos(m + it.rot) * s * .45, Math.sin(m * 1.7 + it.rot) * s * .4, 2.2, 0, 6.28); ctx.fill(); }
      ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s * .4, -s * .7); ctx.quadraticCurveTo(s * .7, -s * 1.15, s * .3, -s * 1.3); ctx.stroke();
      var fl = (Math.sin(it.y * .2) + 1) / 2; ctx.fillStyle = 'rgba(255,201,74,' + (.6 + fl * .4) + ')'; ctx.beginPath(); ctx.arc(s * .3, -s * 1.32, 4 + fl * 3, 0, 6.28); ctx.fill();
    }
    ctx.restore();
  }
  var bubbles = []; for (var b = 0; b < 18; b++) bubbles.push({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 10, v: .02 + Math.random() * .05 });
  function draw() {
    ctx.save();
    if (S && S.shake > .3) ctx.translate((Math.random() - .5) * S.shake, (Math.random() - .5) * S.shake);
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#13284A'); g.addColorStop(1, '#0A111E'); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    var a = ctx.createRadialGradient(W * .5, H * .35, 10, W * .5, H * .35, W * .6); a.addColorStop(0, 'rgba(91,214,224,.16)'); a.addColorStop(1, 'rgba(91,214,224,0)'); ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    bubbles.forEach(function (q) { q.y -= q.v / 60; if (q.y < -.05) { q.y = 1.05; q.x = Math.random(); } ctx.fillStyle = 'rgba(191,244,238,.07)'; ctx.beginPath(); ctx.arc(q.x * W, q.y * H, q.r, 0, 6.28); ctx.fill(); });
    // floor glow
    var fg = ctx.createRadialGradient(W / 2, H + 30, 10, W / 2, H + 30, W * .55); fg.addColorStop(0, 'rgba(46,196,154,.28)'); fg.addColorStop(1, 'rgba(46,196,154,0)'); ctx.fillStyle = fg; ctx.fillRect(0, H * .6, W, H * .4);
    var st = S || { x: .5, squash: 0, dizzy: 0, items: [], parts: [], floats: [], cheer: [{ y: 0, msg: '', mt: 0 }, { y: 0, msg: '', mt: 0 }], t: 0 };
    // cheering friends in the corners
    var fh = portrait ? 64 : 84, side = [['friend-heart', W * (portrait ? .1 : .07)], ['friend-kidneys', W * (portrait ? .9 : .93)]];
    side.forEach(function (sd, i) {
      var c = st.cheer[i], bob = Math.sin((st.t || performance.now() / 1000) * 3 + i * 2) * 3;
      sprite(SPR[sd[0]], sd[1], H - 6 + c.y + bob, fh);
      if (c.mt > 0) {
        ctx.font = '700 ' + (portrait ? 15 : 17) + 'px Heebo, sans-serif'; ctx.textAlign = 'center';
        var tw = ctx.measureText(c.msg).width + 22, bx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, sd[1])), by = H - fh - 26 + c.y;
        ctx.globalAlpha = Math.min(1, c.mt * 3); ctx.fillStyle = '#F7F4EC'; rr(bx - tw / 2, by - 20, tw, 30, 15); ctx.fill();
        ctx.fillStyle = '#0A2620'; ctx.fillText(c.msg, bx, by); ctx.globalAlpha = 1;
      }
    });
    st.items.forEach(drawItem);
    // Opti
    var oh = portrait ? 104 : 116, sq = st.squash, wob = st.dizzy > 0 ? Math.sin(st.dizzy * 40) * .08 : 0;
    ctx.save(); ctx.translate(st.x * W, H - 14); ctx.rotate(wob);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 4, optiW() * .36, 8, 0, 0, 6.28); ctx.fill();
    sprite(SPR['opti-cheer'], 0, 0, oh, 1 + sq * .12, 1 - sq * .12);
    ctx.restore();
    st.parts.forEach(function (q) { ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.28); ctx.fill(); });
    ctx.globalAlpha = 1; ctx.textAlign = 'center';
    st.floats.forEach(function (f) { ctx.globalAlpha = Math.max(0, f.life); ctx.font = '800 22px Heebo, sans-serif'; ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y); });
    ctx.globalAlpha = 1; ctx.restore();
  }
  function hudPaint() {
    if (!S) return;
    hud.s.textContent = S.score;
    var left = Math.max(0, Math.ceil(ROUND - S.t)); hud.t.textContent = '0:' + ('0' + left).slice(-2);
    hud.t.parentNode.classList.toggle('warn', left <= 10);
    var m = mult(); hud.c.textContent = m > 1 ? 'x' + m : ''; hud.c.parentNode.style.visibility = m > 1 ? 'visible' : 'hidden';
  }

  /* ---------- loop ---------- */
  var acc = 0, last = 0, raf = 0;
  function frame(ts) {
    if (!S || !S.running) return;
    var d = Math.min(.1, (ts - (last || ts)) / 1000); last = ts; acc += d;
    while (acc >= STEP && S.running) { update(STEP); acc -= STEP; }
    draw(); hudPaint();
    if (S.running) raf = requestAnimationFrame(frame);
  }
  function idle() { if (S && S.running) return; draw(); setTimeout(function () { requestAnimationFrame(idle); }, 50); }

  /* ---------- input ---------- */
  function px(e) { var r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width; }
  cv.addEventListener('pointerdown', function (e) { if (S && S.running) { target = px(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
  cv.addEventListener('pointermove', function (e) { if (S && S.running && (e.pointerType === 'mouse' || e.buttons)) target = px(e); });
  window.addEventListener('keydown', function (e) {
    if (!S || !S.running) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.l = 1; e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.r = 1; e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = 0; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = 0; });

  /* ---------- modes, overlay ---------- */
  var q = new URLSearchParams(location.search), CH = null;
  if (q.get('ch')) CH = { seed: parseInt(q.get('ch'), 10) >>> 0, s: Math.max(0, Math.min(MAXSCORE, parseInt(q.get('s'), 10) || 0)), n: (q.get('n') || '').replace(/[^\u0590-\u05FFa-zA-Z0-9 _-]/g, '').slice(0, 16) || (HE ? 'חבר' : 'a friend') };
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function btn(txt, cls, fn, icon) { var b = el('button', 'btn ' + cls); b.type = 'button'; if (icon) { var i = el('i', 'ph-duotone ' + icon); i.setAttribute('aria-hidden', 'true'); b.appendChild(i); } b.appendChild(document.createTextNode(txt)); b.addEventListener('click', fn); return b; }
  function menu(extra) {
    ov.innerHTML = ''; ov.hidden = false;
    if (extra) ov.appendChild(extra);
    if (G.rounds >= DAILY) { var cap = el('div', 'g-cap'); cap.appendChild(el('b', null, TX.cap)); ov.appendChild(cap); return; }
    if (!extra) ov.appendChild(el('p', 'g-hint', TX.hint));
    var row = el('div', 'g-row');
    if (CH) row.appendChild(btn(TX.friend + CH.n, 'btn-hi', function () { start(CH.seed, 'friend'); }, 'ph-sword'));
    row.appendChild(btn(extra ? TX.again : TX.play, CH ? 'btn-ghost' : 'btn-hi', function () { start((Math.random() * 4294967295) >>> 0, 'free'); }, 'ph-play'));
    row.appendChild(btn(TX.weekly, 'btn-ghost', function () { start(hash('week:' + weekKey()), 'weekly'); }, 'ph-calendar-star'));
    ov.appendChild(row);
    ov.appendChild(el('p', 'g-meta', TX.best + ': ' + G.best + ' · ' + TX.left(DAILY - G.rounds)));
  }
  function start(seed, mode) {
    if (G.rounds >= DAILY) { menu(); return; }
    ov.hidden = true; S = newState(seed, mode); keys = {}; target = null; acc = 0; last = 0;
    beep(440, .15); hudPaint(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    try { gtag('event', 'kids_game_start', { mode: mode }); } catch (e) {}
  }
  function end() {
    S.running = false; G.rounds++;
    var sc = S.score, card = el('div', 'g-card');
    card.appendChild(el('div', 'g-over', TX.over));
    var big = el('div', 'g-big'); big.appendChild(el('b', null, String(sc))); big.appendChild(el('span', null, TX.score)); card.appendChild(big);
    if (sc > G.best) { G.best = sc; card.appendChild(el('div', 'g-badge', TX.newbest)); }
    // star: once a day, into the shared stars counter
    var stars = lsGet('optimal_kids_stars', {}), sk = 'g' + today();
    if (sc >= STAR_AT && !stars[sk]) { stars[sk] = 1; lsSet('optimal_kids_stars', stars); card.appendChild(el('div', 'g-star', TX.star)); if (window.kidsPaintStars) window.kidsPaintStars(); beep(990, .3); }
    else card.appendChild(el('p', 'g-meta', stars[sk] ? TX.starDone : TX.starNeed));
    if (S.mode === 'friend' && CH) {
      var vs = el('div', 'g-vs');
      var a = el('div', null); a.appendChild(el('span', null, TX.you)); a.appendChild(el('b', null, String(sc)));
      var b2 = el('div', null); b2.appendChild(el('span', null, CH.n)); b2.appendChild(el('b', null, String(CH.s)));
      vs.appendChild(a); vs.appendChild(el('i', null, TX.vs)); vs.appendChild(b2); card.appendChild(vs);
      card.appendChild(el('p', 'g-res', sc > CH.s ? TX.win : sc === CH.s ? TX.tie : TX.lose));
    }
    var seed = S.seed;
    var sh = btn(TX.share, 'btn-ghost btn-sm', function () { shareLink(seed, sc); }, 'ph-share-network');
    card.appendChild(sh);
    saveG(); submit(sc); menu(card);
    try { gtag('event', 'kids_game_end', { mode: S.mode, score: sc }); } catch (e) {}
  }
  function shareLink(seed, sc) {
    var pl = player(), u = new URL(location.href.split('#')[0]);
    u.search = ''; u.searchParams.set('ch', seed); u.searchParams.set('s', sc); if (pl && pl.nick) u.searchParams.set('n', pl.nick); u.hash = 'game';
    var txt = TX.shareTxt + sc;
    if (navigator.share) { navigator.share({ title: 'Opti', text: txt, url: u.toString() }).catch(function () {}); return; }
    var done = function () { var m = el('p', 'g-meta', TX.copied); ov.querySelector('.g-card').appendChild(m); };
    try { navigator.clipboard.writeText(txt + ' ' + u.toString()).then(done, function () { prompt('', u.toString()); }); } catch (e) { prompt('', u.toString()); }
  }

  /* ---------- weekly table (nicknames and scores only) ---------- */
  function rpc(name, body) {
    return fetch(SB + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SK, Authorization: 'Bearer ' + SK }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  var lb = document.getElementById('lbList'), lbMe = document.getElementById('lbMe');
  function paintLb(d) {
    lb.innerHTML = '';
    if (!d || !d.top) { lb.appendChild(el('li', 'lb-empty', TX.lbOff)); return; }
    if (!d.top.length) lb.appendChild(el('li', 'lb-empty', TX.lbEmpty));
    var pl = player();
    d.top.forEach(function (r, i) {
      var li = el('li', pl && pl.nick && r.n.toLowerCase() === pl.nick.toLowerCase() ? 'me' : '');
      li.appendChild(el('span', 'rk', String(i + 1))); li.appendChild(el('span', 'nk', r.n)); li.appendChild(el('b', null, String(r.s)));
      lb.appendChild(li);
    });
    lbMe.textContent = d.me && d.me.rank ? TX.myRank(d.me.rank, d.me.s) : (pl ? '' : TX.noNick);
  }
  function loadLb() { var pl = player(); rpc('kids_leaderboard', { p_token: pl ? pl.token : null }).then(paintLb, function () { paintLb(null); lbMe.textContent = ''; }); }
  function submit(sc) {
    var pl = player(); if (!pl || !pl.token) return;
    rpc('kids_submit_score', { p_token: pl.token, p_score: sc }).then(function (d) { if (d && d.ok) loadLb(); }, function () { lbMe.textContent = TX.sendErr; });
  }
  window.kidsLoadLb = loadLb;

  /* test hook for QA (no side effects beyond this page) */
  window.OptiGame = { start: start, state: function () { return S; }, step: function (n) { for (var i = 0; i < n && S && S.running; i++) update(STEP); draw(); hudPaint(); }, setX: function (x) { target = x; }, W: function () { return W; } };

  window.addEventListener('resize', layout);
  layout(); menu(); idle(); loadLb();
  if (CH && location.hash !== '#game') { /* friend link opens on the game */ setTimeout(function () { box.scrollIntoView({ block: 'center' }); }, 300); }
})();
