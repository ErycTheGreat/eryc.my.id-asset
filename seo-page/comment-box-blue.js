/* comment-box-blue.js: spider crawler animation for the SEO page balloon (Digital Marketing Pitfalls). */
(function () {
  /* Phrases the spider shoots. Edit here if the balloon copy changes. */
  var BAD  = [['magic','tricks'],['fancy','reports'],['big','words'],['zero','results'],['hacks'],['200','backlinks']];
  var GOOD = ['does','your','page','answer','the','question'];
  var C = { red:'#e73c5d', mint:'#00f5d4', white:'#f1f5f9', teal:'#e73c5d', blue:'#ff6a00', cyan:'#eab308',
            ink:'#0b0616', deep:'#04122d', mag:'#e73c5d' };

  var right = document.querySelector('.right-side');
  var p = right.querySelector('p');
  var cvs = right.querySelector('canvas.crawler');
  document.body.appendChild(cvs); /* lives on the whole embed, not inside the clipped bubble */
  var ctx = cvs.getContext('2d');
  var statusEl = document.querySelector('.crawl-status');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var topMode = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;
  var pb = null;

  /* ---- wrap every word of the existing text in a span ---- */
  (function wrap(node) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
          else { var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = t; frag.appendChild(sp); }
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) wrap(n);
    });
  })(p);

  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ''); }
  var words = [].slice.call(p.querySelectorAll('.w')).map(function (el) {
    return { el: el, n: norm(el.textContent), bad: -1, good: false, seen: false, tag: false, sc: false, x: 0, y: 0, w: 0 };
  });
  BAD.forEach(function (g, gi) {
    for (var i = 0; i + g.length <= words.length; i++) {
      var ok = true;
      for (var k = 0; k < g.length; k++) if (words[i + k].n !== g[k]) { ok = false; break; }
      if (ok) for (var j = 0; j < g.length; j++) words[i + j].bad = gi;
    }
  });
  for (var gi2 = words.length - GOOD.length; gi2 >= 0; gi2--) {
    var okg = true;
    for (var kg = 0; kg < GOOD.length; kg++) if (words[gi2 + kg].n !== GOOD[kg]) { okg = false; break; }
    if (okg) { for (var jg = 0; jg < GOOD.length; jg++) words[gi2 + jg].good = true; break; }
  }
  function isKey(w) { return w.bad >= 0 || w.good; }

  /* ---- state ---- */
  var SPEED = 13, boostT = 0, pauseT = 0, replay = true, paused = false;
  var W = 0, H = 0, dpr = 1, fs = 12, lh = 18;
  var sp = { x: 0, y: 0, a: 0 }, legs = [], phase = 'crawl', phaseT = 0, next = 0, tg = 0, lockDur = .16, fired = false;
  var lastFire = -9, retEnd = 0, retWord = null, retCol = C.red;
  var trips = [], lastLnN = 0, patrolT = 0, decoys = [], decoyQ = [], skipD = 0, skipT = 0, roamClock = 0, nextRoam = 2.5;
  var act = 0, wps = [], lineSeen = 0, box = { x0: 0, x1: 0, y0: 0, y1: 0 };
  var sparks = [], rings = [], marks = [], markedG = {}, lastVoid = -99;
  var tAbs = 0, running = true, raf = 0, last = 0, lastStatus = '';
  var LEG_ANG = [0.62, 1.2, 1.95, 2.7];

  function measure() {
    var minH = 1e9, i, x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
    for (i = 0; i < words.length; i++) {
      var r = words[i].el.getBoundingClientRect();
      words[i].x = r.left; words[i].w = r.width; words[i].y = r.top + r.height / 2;
      if (r.height < minH) minH = r.height;
      if (r.left < x0) x0 = r.left; if (r.right > x1) x1 = r.right;
      if (r.top < y0) y0 = r.top; if (r.bottom > y1) y1 = r.bottom;
    }
    box = { x0: x0, x1: x1, y0: y0, y1: y1 };
    decoys = [];
    var av = document.querySelector('.avatar');
    [[av, 'IMG \u2715 SKIPPED'], [statusEl, 'JS \u2715 SKIPPED']].forEach(function (p2) {
      if (!p2[0]) return;
      var r2;
      if (p2[0] === statusEl) { var rg = document.createRange(); rg.selectNodeContents(statusEl); r2 = rg.getBoundingClientRect(); }
      else r2 = p2[0].getBoundingClientRect();
      if (r2.width > 4 && r2.height > 4 && r2.top < H) decoys.push({ el: p2[0], label: p2[1], x: r2.left, y: r2.top, w: r2.width, h: r2.height, dim: false });
    });
    fs = Math.max(8, Math.min(26, minH / 1.32));
    lh = minH * 1.15;
    for (i = 1; i < words.length; i++) if (words[i].y - words[0].y > 2) { lh = words[i].y - words[0].y; break; }
  }
  function nearest(d, x, y) {
    return { x: Math.max(d.x, Math.min(d.x + d.w, x)), y: Math.max(d.y, Math.min(d.y + d.h, y)) };
  }
  function distToRect(d, x, y) {
    var c = nearest(d, x, y); return Math.sqrt(Math.pow(c.x - x, 2) + Math.pow(c.y - y, 2));
  }
  function addRoam() {
    var n = Math.random() < 0.25 ? 2 : 1;
    for (var q2 = 0; q2 < n; q2++) {
      var r0 = Math.random();
      if (decoyQ.length && r0 < 0.3) {
        var di = decoyQ.shift(), d = decoys[di];
        if (d) { wps.push({ x: d.x + d.w / 2, y: d.y + d.h / 2, decoy: di, t: 0 }); continue; }
      }
      if (r0 < 0.55 && tAbs - lastVoid > 10) { var vp = voidPoint(); vp.t = 0; lastVoid = tAbs; wps.push(vp); continue; }
      var rp = roamPoint(); rp.t = 0; wps.push(rp);
    }
  }
  var skipObj = null;
  /* one side trip per run: avatar, status line or an empty spot, rotating each loop */
  function addTrip(k) {
    var d = decoys[k], p;
    if (k < 2 && d) wps.push({ x: d.x + d.w / 2, y: d.y + d.h / 2, decoy: k, t: 0 });
    else { p = voidPoint(); p.t = 0; wps.push(p); }
  }
  function startSkip(o) {
    phase = 'skip'; skipObj = o; skipT = 0; retCol = '#eab308';
  }
  /* empty spot: top gap above the balloon first, otherwise anywhere outside it */
  function voidPoint() {
    var m = fs * 2.5, px, py, top = box.y0 - fs * 1.4, lo = fs * 1.1;
    if (top - lo > fs * 0.8 && Math.random() < 0.85) {
      px = m + Math.random() * Math.max(1, W - 2 * m); py = lo + Math.random() * (top - lo);
    } else { var p = roamPoint(); px = p.x; py = p.y; }
    return { x: px, y: py, v: true };
  }
  function stepSkip(dt) {
    var d = skipObj;
    if (!d) { phase = 'crawl'; return; }
    var c = nearest(d, sp.x, sp.y);
    turn(c.x, c.y, dt, 10);
    skipT += dt;
    if (skipT >= 0.35 && !d.dim) { d.dim = true; if (d.el) d.el.classList.add('skipd'); }
    stepLegs(dt);
    if (skipT >= (d.el ? 1.4 : 1.0)) { phase = 'crawl'; d.dim = false; if (d.el) d.el.classList.remove('skipd'); skipObj = null; }
  }
  function roamPoint() {
    var m = fs * 2.5, t = 0, px, py;
    do {
      px = m + Math.random() * Math.max(1, W - 2 * m); py = m + Math.random() * Math.max(1, H - 2 * m); t++;
    } while (t < 14 && (Math.sqrt(Math.pow(px - sp.x, 2) + Math.pow(py - sp.y, 2)) < fs * 6 ||
             (px > box.x0 - fs && px < box.x1 + fs && py > box.y0 - lh && py < box.y1 + lh)));
    return { x: px, y: py };
  }

  function setSc(w, on) {
    if (w.sc === on) return;
    w.sc = on; w.el.classList.toggle('sc', on);
  }
  function clearWord(w) {
    w.seen = false; w.tag = false; w.sc = false;
    w.el.classList.add('u'); w.el.classList.remove('bad', 'good', 'fl', 'sc');
  }
  function flash(w) {
    w.el.classList.remove('fl'); void w.el.offsetWidth; w.el.classList.add('fl');
    setTimeout(function () { w.el.classList.remove('fl'); }, 480);
  }
  function tagWord(w) {
    if (w.tag || !isKey(w)) return;
    w.tag = true; w.el.classList.add(w.bad >= 0 ? 'bad' : 'good'); flash(w);
  }
  function seeWord(w) {
    if (w.seen) return;
    w.seen = true; w.el.classList.remove('u');
    if (isKey(w)) tagWord(w); else flash(w);
  }
  function groupDone(idx, isGood) {
    var i, w, any = false, ws = [];
    for (i = 0; i < words.length; i++) {
      w = words[i];
      if (isGood ? w.good : w.bad === idx) { ws.push(w); if (!(w.tag && w.seen)) return null; any = true; }
    }
    return any ? ws : null;
  }
  function addMark(ws, ch, col) {
    var f = ws[0], x0 = 1e9, x1 = -1e9, i;
    for (i = 0; i < ws.length; i++) if (Math.abs(ws[i].y - f.y) < lh * 0.5) { x0 = Math.min(x0, ws[i].x); x1 = Math.max(x1, ws[i].x + ws[i].w); }
    marks.push({ x: (x0 + x1) / 2, y: f.y - lh * 0.7, ch: ch, col: col, t: 0 }); /* brief pop at the moment of count */
  }
  function updateStatus() {
    var n = 0, ng = 0, ans = false, i;
    for (i = 0; i < words.length; i++) if (words[i].seen) n++;
    for (i = 0; i < BAD.length; i++) {
      var g = groupDone(i, false);
      if (g) { ng++; if (!markedG['b' + i]) { markedG['b' + i] = 1; addMark(g, '!', C.red); } }
    }
    var ga = groupDone(0, true);
    if (ga) { ans = true; if (!markedG.g) { markedG.g = 1; addMark(ga, '?', C.mint); } }
    var h;
    if (ans)
      h = '<span class="n">' + n + '/' + words.length + '</span> \u00B7 ISSUES <span class="r">' + ng + '</span> \u00B7 <span class="g">\u2713 ANSWER FOUND</span>';
    else
      h = 'CRAWLED <span class="n">' + n + '/' + words.length + '</span> \u00B7 ISSUES <span class="' + (ng ? 'r' : 'n') + '">' + ng + '</span>';
    if (h !== lastStatus) { statusEl.innerHTML = h; lastStatus = h; fitStatus(); }
  }
  function fitStatus() {
    statusEl.style.fontSize = '';
    var base = parseFloat(getComputedStyle(statusEl).fontSize);
    if (statusEl.scrollWidth > statusEl.clientWidth + 1 && statusEl.clientWidth > 0) {
      statusEl.style.fontSize = Math.max(7, base * statusEl.clientWidth / statusEl.scrollWidth * 0.97) + 'px';
    }
  }

  function legRest(l, out) {
    var ang = sp.a + l.side * LEG_ANG[l.i];
    var R = fs * (l.i === 0 ? 2.15 : l.i === 3 ? 1.95 : 1.85);
    out.x = sp.x + Math.cos(ang) * R + Math.cos(sp.a) * fs * 0.45;
    out.y = sp.y + Math.sin(ang) * R + Math.sin(sp.a) * fs * 0.45;
  }
  function restart() {
    for (var i = 0; i < words.length; i++) clearWord(words[i]);
    next = 0; phase = 'crawl'; phaseT = 0; lastFire = -9; retWord = null; sparks = []; rings = []; marks = []; markedG = {}; wps = []; lineSeen = 0; act = 0; roamClock = 0; nextRoam = 2.5; patrolT = 0; pauseT = 0.5; boostT = 0;
    var lastLn = words.length ? Math.round((words[words.length - 1].y - words[0].y) / lh) : 0;
    lastLnN = lastLn; trips = [];
    if (lastLn >= 2) {
      var ks = [0, 1, 2].sort(function () { return Math.random() - 0.5; }), nl = lastLn - 1;
      for (var tk = 0; tk < 3; tk++) trips.push({ k: ks[tk], line: 1 + (nl >= 3 ? tk : Math.floor(Math.random() * nl)), done: false });
      if (nl >= 3) trips.forEach(function (t0) { t0.line = 1 + Math.floor(Math.random() * nl); });
    }
    decoyQ = []; for (var di2 = 0; di2 < decoys.length; di2++) { decoyQ.push(di2); decoys[di2].dim = false; decoys[di2].el.classList.remove('skipd'); }
    decoyQ.sort(function () { return Math.random() - 0.5; });
    sp = { x: -fs * 3, y: words[0].y, a: 0 };
    legs = [];
    var tmp = { x: 0, y: 0 };
    for (var s = -1; s <= 1; s += 2) for (i = 0; i < 4; i++) {
      var l = { i: i, side: s, grp: (i + (s > 0 ? 0 : 1)) % 2, x: 0, y: 0, st: 0, t: 0, fx: 0, fy: 0, tx: 0, ty: 0 };
      legRest(l, tmp); l.x = tmp.x; l.y = tmp.y; legs.push(l);
    }
    updateStatus();
  }
  function showFinal() {
    for (var i = 0; i < words.length; i++) {
      words[i].el.classList.remove('u'); words[i].seen = true; words[i].tag = true;
      if (words[i].bad >= 0) words[i].el.classList.add('bad'); else if (words[i].good) words[i].el.classList.add('good');
    }
    phase = 'static'; updateStatus();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cvs.width, cvs.height);
  }

  /* ---- motion ---- */
  function turn(tx, ty, dt, rate) {
    var want = Math.atan2(ty - sp.y, tx - sp.x);
    var da = ((want - sp.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    var mt = rate * dt;
    sp.a += Math.max(-mt, Math.min(mt, da));
    return Math.abs(da);
  }
  function stepLegs(dt) {
    var busy = [0, 0], i, l, r = { x: 0, y: 0 };
    for (i = 0; i < legs.length; i++) if (legs[i].st) busy[legs[i].grp] = 1;
    for (i = 0; i < legs.length; i++) {
      l = legs[i];
      if (l.st) {
        l.t += dt / 0.11;
        if (l.t >= 1) { l.st = 0; l.x = l.tx; l.y = l.ty; }
        else { l.x = l.fx + (l.tx - l.fx) * l.t; l.y = l.fy + (l.ty - l.fy) * l.t; }
      } else {
        legRest(l, r);
        var ex = l.x - r.x, ey = l.y - r.y, e2 = ex * ex + ey * ey;
        if (e2 > fs * fs * 20) { l.x = r.x; l.y = r.y; }
        else if (e2 > fs * fs * 0.8 && !busy[1 - l.grp]) {
          l.st = 1; l.t = 0; l.fx = l.x; l.fy = l.y;
          l.tx = r.x + Math.cos(sp.a) * fs * 0.6; l.ty = r.y + Math.sin(sp.a) * fs * 0.6;
          busy[l.grp] = 1;
        }
      }
    }
  }
  function hit(w, col) {
    var cx = w.x + w.w / 2, cy = w.y, i;
    for (i = 0; i < 9; i++) {
      var an = Math.random() * 6.283, v = fs * (3 + Math.random() * 6);
      sparks.push({ x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, l: 0.32, col: col });
    }
    rings.push({ x: cx, y: cy, t: 0, col: col });
  }

  function stepBug(dt) {
    var w, j;
    if (phase === 'skip') { stepSkip(dt); return; }
    if (phase === 'crawl') {
      while (next < words.length && words[next].seen) next++;
      if (next >= words.length) {
        /* answer found: keep patrolling for a bit instead of leaving at once */
        wps = []; phase = 'exit'; phaseT = 0;
      }
      else {
        w = words[next];
        if (isKey(w) && !w.tag && !wps.length) {
          var dd = Math.sqrt(Math.pow(w.x + w.w / 2 - sp.x, 2) + Math.pow(w.y - sp.y, 2));
          if (dd < fs * 8.5) {
            phase = 'lock'; phaseT = 0; tg = next; fired = false;
            lockDur = (tAbs - lastFire < 0.7) ? 0.05 : 0.16;
            retWord = w; retCol = w.bad >= 0 ? C.red : C.mint;
          }
        }
      }
    }

    if (phase === 'lock' || phase === 'fire') {
      w = words[tg];
      turn(w.x + w.w / 2, w.y, dt, 12);
      phaseT += dt;
      if (phase === 'lock') { if (phaseT >= lockDur) { phase = 'fire'; phaseT = 0; } }
      else {
        if (!fired && phaseT >= 0.04) { fired = true; tagWord(w); hit(w, retCol); updateStatus(); }
        if (phaseT >= 0.16) {
          phase = 'crawl'; lastFire = tAbs; retEnd = tAbs + 0.3;
          var nw = words[tg + 1], endG = !nw || (w.good ? !nw.good : nw.bad !== w.bad);
          boostT = 0.5; if (endG && w.good) pauseT = 0.1;
        }
      }
    } else {
      var tx, ty;
      if (phase === 'crawl' && !wps.length && next < words.length) {
        var ln = Math.round((words[next].y - words[0].y) / lh);
        if (ln !== lineSeen) {
          lineSeen = ln;
          if (ln > 0 && ln < lastLnN) {
            for (var ti = 0; ti < trips.length; ti++) if (!trips[ti].done && trips[ti].line === ln) { trips[ti].done = true; addTrip(trips[ti].k); }
            if (!wps.length && Math.random() < 0.55) { var rpx = roamPoint(); rpx.t = 0; wps.push(rpx); }
          }
        } else {
          /* wanders off now and then, mid-line too */
          roamClock += dt;
          if (false) addRoam();
        }
      }
      if (phase === 'crawl' && wps.length) {
        var wp = wps[0]; tx = wp.x; ty = wp.y;
        wp.t = (wp.t || 0) + dt;
        if (wp.t > 4.5) { wps.shift(); }
        else if (wp.decoy != null) {
          if (decoys[wp.decoy] && distToRect(decoys[wp.decoy], sp.x, sp.y) < fs * 2.6) { wps.shift(); startSkip(decoys[wp.decoy]); }
          else if (!decoys[wp.decoy]) wps.shift();
        }
        else if (wp.v) {
          if (Math.sqrt(Math.pow(tx - sp.x, 2) + Math.pow(ty - sp.y, 2)) < fs * 2.2) {
            wps.shift();
            startSkip({ el: null, label: 'NOTHING HERE', x: tx - fs * 2, y: ty - fs, w: fs * 4, h: fs * 2, dim: false });
          }
        }
        else if (Math.sqrt(Math.pow(tx - sp.x, 2) + Math.pow(ty - sp.y, 2)) < fs * 2) { wps.shift(); }
      }
      else if (phase === 'crawl' && next < words.length) { w = words[next]; tx = w.x + w.w / 2; ty = w.y; }
      else if (phase === 'crawl') { tx = sp.x; ty = sp.y; }
      else { tx = W + fs * 12; ty = sp.y; }
      if (pauseT > 0 && phase === 'crawl') { pauseT -= dt; return; }
      if (phase === 'crawl' && !wps.length) ty += Math.sin(tAbs * 2.1) * lh * 0.4;
      else if (phase === 'crawl' && wps.length) {
        var ddx = tx - sp.x, ddy = ty - sp.y, dl = Math.sqrt(ddx * ddx + ddy * ddy) || 1, arc = Math.min(dl * 0.5, fs * 5) * Math.sin(tAbs * 2.4);
        tx += -ddy / dl * arc; ty += ddx / dl * arc;
      }
      var dAbs = turn(tx, ty, dt, 9);
      /* slow down while turning, so it pivots instead of swinging across other lines */
      boostT = Math.max(0, boostT - dt);
      var surge = 1 + 0.22 * Math.sin(tAbs * 3.1) + 0.12 * Math.sin(tAbs * 7.3) + (boostT > 0 ? 0.6 : 0);
      var v = fs * SPEED * surge * (phase === 'exit' ? 1.5 : 1) * Math.max(0.1, Math.cos(Math.min(1.45, dAbs))) * (wps.length ? 1.35 : 1);
      var dir = sp.a + Math.sin(tAbs * 6) * 0.22;
      sp.x += Math.cos(dir) * v * dt; sp.y += Math.sin(dir) * v * dt;
    }

    /* words under the spider's scan radius get a thin white box */
    var rad = fs * 3.4;
    for (j = 0; j < words.length; j++) {
      var q = words[j];
      var dx = q.x + q.w / 2 - sp.x, dy = q.y - sp.y;
      var near = !q.tag && Math.abs(dy) < lh * 1.1 && Math.abs(dx) < rad + q.w / 2;
      setSc(q, near && phase !== 'hold');
      if (phase === 'crawl' && !wps.length && !q.seen && (!isKey(q) || q.tag) && Math.abs(sp.y - q.y) < lh * 0.6 && sp.x > q.x - fs * 0.2 && sp.x < q.x + q.w + fs * 0.2) seeWord(q);
    }
    if (phase === 'crawl') updateStatus();
    stepLegs(dt);

    if (phase === 'exit') {
      phaseT += dt;
      if (sp.x > W + fs * 4 || phaseT > 6) {
        phase = 'hold'; phaseT = 0;
        for (j = 0; j < words.length; j++) setSc(words[j], false);
      }
    }
  }

  /* ---- drawing ---- */
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, k, al) {
    var x = hex(a), y = hex(b);
    return 'rgba(' + Math.round(x[0] + (y[0] - x[0]) * k) + ',' + Math.round(x[1] + (y[1] - x[1]) * k) + ',' +
           Math.round(x[2] + (y[2] - x[2]) * k) + ',' + (al === undefined ? 1 : al) + ')';
  }
  function sq(x, y, rot, size, fill, stroke, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.rect(-size, -size, size * 2, size * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
    ctx.restore();
  }

  function drawBug() {
    var i, l, firing = phase === 'fire';
    var k = act;                         /* 0 = calm, 1 = locked / firing */
    var hot = retCol;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    /* ghost squares */
    for (i = 0; i < 3; i++) {
      sq(sp.x + Math.cos(tAbs * 0.7 + i * 2) * fs * 0.4, sp.y + Math.sin(tAbs * 0.9 + i * 2) * fs * 0.4,
         tAbs * (0.5 + i * 0.3) * (i % 2 ? -1 : 1), fs * (1.7 - i * 0.4), null, 'rgba(255,106,0,0.22)', 1);
    }

    /* legs: glow + bone + dotted core (teal / blue / cyan, all turn to the laser colour when active) */
    var Ln = fs * 1.3;
    for (i = 0; i < legs.length; i++) {
      l = legs[i];
      var dx = l.x - sp.x, dy = l.y - sp.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var fx = l.x, fy = l.y;
      if (d > 2 * Ln - 0.5) { fx = sp.x + dx / d * (2 * Ln - 0.5); fy = sp.y + dy / d * (2 * Ln - 0.5); d = 2 * Ln - 0.5; }
      var h = Math.sqrt(Math.max(0, Ln * Ln - d * d / 4));
      var ux = (fx - sp.x) / d, uy = (fy - sp.y) / d;
      var kx = (sp.x + fx) / 2 - uy * h * l.side * 0.95, ky = (sp.y + fy) / 2 + ux * h * l.side * 0.95;
      if (l.st) ky -= Math.sin(l.t * 3.1416) * fs * 0.35;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.quadraticCurveTo(kx, ky, fx, fy);
      ctx.strokeStyle = mix(C.teal, hot, k, 0.32); ctx.lineWidth = fs * 0.3; ctx.stroke();
      ctx.strokeStyle = mix(C.blue, hot, k * 0.85, 0.98); ctx.lineWidth = Math.max(1, fs * 0.09); ctx.stroke();
      ctx.save(); ctx.setLineDash([fs * 0.1, fs * 0.2]); ctx.lineDashOffset = -tAbs * fs * 3;
      ctx.strokeStyle = mix(C.cyan, '#ffffff', k * 0.5, 0.95); ctx.lineWidth = Math.max(1, fs * 0.07); ctx.stroke(); ctx.restore();
      ctx.fillStyle = mix(C.teal, hot, k); ctx.beginPath(); ctx.arc(kx, ky, fs * 0.07, 0, 6.2832); ctx.fill();
      ctx.fillStyle = mix(C.cyan, hot, k); ctx.beginPath(); ctx.arc(fx, fy, fs * 0.08, 0, 6.2832); ctx.fill();
    }

    /* body: two small squares + glowing core */
    var cs = Math.cos(sp.a), sn = Math.sin(sp.a);
    var glow = mix('#ff6a00', hot, k);
    var eye = mix(C.mag, hot, k);
    ctx.save();
    ctx.shadowColor = glow; ctx.shadowBlur = fs * (0.9 + 0.9 * k);
    sq(sp.x - cs * fs * 0.38, sp.y - sn * fs * 0.38, 0.785 + sp.a, fs * 0.36, mix(C.ink, hot, k * 0.65, 1), mix(C.cyan, hot, k, 1), Math.max(1.2, fs * 0.1));
    ctx.restore();
    /* head: original white diamond */
    ctx.save();
    ctx.shadowColor = glow; ctx.shadowBlur = fs * 0.9;
    sq(sp.x + cs * fs * 0.3, sp.y + sn * fs * 0.3, 0.785 + sp.a, fs * 0.44, mix(C.ink, hot, k * 0.5, 1), mix(C.white, hot, k * 0.6, 1), Math.max(1.2, fs * 0.1));
    ctx.restore();
    ctx.save();
    ctx.shadowColor = eye; ctx.shadowBlur = fs * (0.9 + 0.7 * k); ctx.fillStyle = eye;
    ctx.beginPath(); ctx.arc(sp.x - cs * fs * 0.38, sp.y - sn * fs * 0.38, fs * (firing ? 0.2 : 0.13 + 0.05 * k), 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function drawSkip() {
    var d = skipObj; if (!d) return;
    var t = skipT, c = nearest(d, sp.x, sp.y), k = Math.min(1, t / 0.35), col = '#eab308';
    var pad = fs * 0.35, off = (1 - k) * fs * 1.6, L = fs * 0.55;
    var x0 = d.x - pad - off, y0 = d.y - pad - off, x1 = d.x + d.w + pad + off, y1 = d.y + d.h + pad + off;
    var fade = t > 1.1 ? Math.max(0, (1.4 - t) / 0.3) : 1;
    ctx.save(); ctx.globalAlpha = fade; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, fs * 0.1);
    ctx.beginPath();
    ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
    ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
    ctx.moveTo(x1, y1 - L); ctx.lineTo(x1, y1); ctx.lineTo(x1 - L, y1);
    ctx.moveTo(x0 + L, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - L);
    ctx.stroke();
    /* scan line tries to reach it, stutters, gives up */
    ctx.lineWidth = 1;
    if (t < 0.35) {
      ctx.globalAlpha = fade * (0.25 + 0.5 * k); ctx.setLineDash([fs * 0.25, fs * 0.3]); ctx.lineDashOffset = -tAbs * fs * 6;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    } else if (t < 0.7 && Math.sin(t * 90) > -0.2) {
      var fr = 0.3 + 0.35 * Math.abs(Math.sin(t * 40));
      ctx.globalAlpha = fade * 0.8; ctx.setLineDash([fs * 0.15, fs * 0.2]);
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(sp.x + (c.x - sp.x) * fr, sp.y + (c.y - sp.y) * fr); ctx.stroke();
    }
    ctx.restore();
    if (t >= 0.35) {
      ctx.save(); ctx.globalAlpha = fade;
      var fz = Math.max(8, fs * 0.8);
      ctx.font = '700 ' + fz + "px 'JetBrains Mono Local', ui-monospace, monospace";
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      var tw = ctx.measureText(d.label).width, pw = tw + fz * 1.2, ph = fz * 1.7;
      var lx = Math.max(pw / 2 + 3, Math.min(W - pw / 2 - 3, d.x + d.w / 2));
      var ly = d.y - fs * 1.5; if (ly < ph) ly = d.y + d.h + fs * 1.5;
      ctx.fillStyle = '#1D111D'; ctx.fillRect(lx - pw / 2, ly - ph / 2, pw, ph);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(lx - pw / 2 + 0.5, ly - ph / 2 + 0.5, pw - 1, ph - 1);
      ctx.fillStyle = col; ctx.fillText(d.label, lx, ly + 0.5);
      ctx.restore();
    }
  }

  function drawLaser() {
    var w, cx, cy, k, a, i;
    if (phase === 'skip') drawSkip();
    if (retWord && (phase === 'lock' || phase === 'fire' || tAbs < retEnd)) {
      w = retWord; cx = w.x + w.w / 2; cy = w.y;
      k = phase === 'lock' ? Math.min(1, phaseT / lockDur) : 1;
      a = (phase === 'lock' || phase === 'fire') ? 1 : Math.max(0, (retEnd - tAbs) / 0.3);
      /* target ring closing in on the word (the circle from the video) */
      var rr = Math.max(w.w / 2 + fs * 0.3, fs * 1.1) + (1 - k) * fs * 2.2;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = retCol; ctx.lineWidth = Math.max(1.2, fs * 0.09);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.2832); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - rr - fs * 0.25, cy); ctx.lineTo(cx - rr + fs * 0.25, cy);
      ctx.moveTo(cx + rr - fs * 0.25, cy); ctx.lineTo(cx + rr + fs * 0.25, cy);
      ctx.moveTo(cx, cy - rr - fs * 0.25); ctx.lineTo(cx, cy - rr + fs * 0.25);
      ctx.moveTo(cx, cy + rr - fs * 0.25); ctx.lineTo(cx, cy + rr + fs * 0.25);
      ctx.stroke(); ctx.restore();

      if (phase === 'lock') {
        ctx.save(); ctx.strokeStyle = retCol; ctx.globalAlpha = 0.25 + 0.5 * k; ctx.lineWidth = 1;
        ctx.setLineDash([fs * 0.25, fs * 0.3]); ctx.lineDashOffset = -tAbs * fs * 6;
        ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(cx, cy); ctx.stroke(); ctx.restore();
      } else if (phase === 'fire') {
        var fade = 1 - phaseT / 0.16 * 0.4, jx = Math.sin(tAbs * 90) * fs * 0.05;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        ctx.strokeStyle = retCol; ctx.globalAlpha = 0.35 * fade; ctx.lineWidth = fs * 0.34;
        ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(cx + jx, cy); ctx.stroke();
        ctx.globalAlpha = 0.9 * fade; ctx.lineWidth = fs * 0.13; ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = fade; ctx.lineWidth = fs * 0.05; ctx.stroke();
        ctx.restore();
      }
    }
    for (i = rings.length - 1; i >= 0; i--) {
      var r = rings[i], q = r.t / 0.35;
      if (q >= 1) { rings.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = r.col; ctx.lineWidth = Math.max(1, fs * 0.08);
      ctx.beginPath(); ctx.arc(r.x, r.y, fs * (0.4 + q * 2.6), 0, 6.2832); ctx.stroke(); ctx.restore();
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var sk = sparks[i];
      if (sk.l <= 0) { sparks.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = Math.min(1, sk.l / 0.2); ctx.strokeStyle = sk.col; ctx.lineWidth = Math.max(1, fs * 0.07);
      ctx.beginPath(); ctx.moveTo(sk.x, sk.y); ctx.lineTo(sk.x - sk.vx * 0.04, sk.y - sk.vy * 0.04); ctx.stroke(); ctx.restore();
    }
  }
  function stepFx(dt) {
    var i, on = (phase === 'lock' || phase === 'fire' || (phase === 'skip' && skipT > 0.2 && skipT < 1.1)) ? 1 : 0;
    act += (on - act) * Math.min(1, dt * (on ? 16 : 1.8));
    if (act < 0.01) act = 0;
    for (i = 0; i < rings.length; i++) rings[i].t += dt;
    for (i = marks.length - 1; i >= 0; i--) { marks[i].t += dt; if (marks[i].t > 0.85) marks.splice(i, 1); }
    for (i = 0; i < sparks.length; i++) { var s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (phase === 'static') return;
    if (phase === 'crawl' || phase === 'exit' || phase === 'lock' || phase === 'fire' || phase === 'skip') drawBug();
    drawLaser();
    for (var mi = 0; mi < marks.length; mi++) {
      var mk = marks[mi], pop = Math.min(1, mk.t / 0.18), fz2 = Math.max(6, Math.min(fs * 0.95, 15)) * (0.6 + 0.4 * pop);
      var fa = Math.min(1, Math.max(0, (0.85 - mk.t) / 0.3));
      var sz = fz2 * 1.45, my = Math.max(sz / 2 + 1, mk.y - Math.min(1, mk.t / 0.3) * fs * 0.4), mx = Math.max(sz / 2 + 1, Math.min(W - sz / 2 - 1, mk.x));
      ctx.save(); ctx.globalAlpha = fa;
      ctx.fillStyle = '#1D111D'; ctx.fillRect(mx - sz / 2, my - sz / 2, sz, sz);
      ctx.strokeStyle = mk.col; ctx.lineWidth = Math.max(1, fs * 0.07); ctx.strokeRect(mx - sz / 2, my - sz / 2, sz, sz);
      ctx.fillStyle = mk.col; ctx.font = "800 " + fz2 + "px 'JetBrains Mono Local', ui-monospace, monospace";
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mk.ch, mx, my + fz2 * 0.05);
      ctx.restore();
    }
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (paused) { raf = requestAnimationFrame(frame); return; }
    tAbs += dt;
    if (phase === 'crawl' || phase === 'exit' || phase === 'lock' || phase === 'fire' || phase === 'skip') stepBug(dt);
    else if (phase === 'hold') {
      phaseT += dt;
      if (phaseT > 3.2) { phase = 'reset'; phaseT = 0; for (var i = 0; i < words.length; i++) clearWord(words[i]); updateStatus(); }
    }
    else if (phase === 'reset') { phaseT += dt; if (phaseT >= 0.5) restart(); }
    stepFx(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && running && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    if (W < 20 || H < 20) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
    measure(); fitStatus();
    /* phones: keep PAUSE right under the ~Eryc row, not pinned to the bottom of the tall box */
    if (topMode && pb) {
      var dr = document.querySelector('.dialog-box').getBoundingClientRect();
      pb.style.top = Math.round(dr.bottom + 6) + 'px'; pb.style.bottom = 'auto';
    }
    if (reduced) showFinal(); else { restart(); draw(); kick(); }
  }
  var rq = 0;
  function sched() { cancelAnimationFrame(rq); rq = requestAnimationFrame(resize); }

  new ResizeObserver(sched).observe(right);
  window.addEventListener('resize', sched);
  var avEl = document.querySelector('.avatar'); if (avEl) avEl.addEventListener('load', sched);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched);
  window.addEventListener('load', sched);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { if (!e[0].isIntersecting) replay = true; running = e[0].isIntersecting && !document.hidden; kick(); }).observe(right);
  }
  /* play / pause button */
  if (!reduced) {
    pb = document.createElement('button');
    pb.type = 'button'; pb.setAttribute('aria-label', 'Pause animation');
    pb.style.cssText = "position:fixed;right:6px;bottom:6px;z-index:6;height:24px;padding:0 10px 0 9px;margin:0;white-space:nowrap;letter-spacing:.08em;border:0;cursor:pointer;" +
      "background:#00bba9;color:#04122d;font:700 9px/24px 'JetBrains Mono Local',ui-monospace,monospace;text-align:center;" +
      "opacity:.7;clip-path:polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px));";
    var ic = function () { pb.textContent = paused ? '\u25B6 PLAY' : '\u275A\u275A PAUSE'; pb.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); pb.style.background = paused ? '#eab308' : '#00bba9'; pb.style.opacity = paused ? '.95' : '.7'; };
    ic();
    pb.addEventListener('click', function () { paused = !paused; last = performance.now(); ic(); });
    document.body.appendChild(pb);
  }
  document.addEventListener('visibilitychange', function () { running = !document.hidden; kick(); });
})();
