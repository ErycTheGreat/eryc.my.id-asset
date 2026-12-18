/* seo-skull.js: loads the skull SVG from R2, injects it inline (so the glitch/fire code can reach its parts), then animates it. */
(function () {
  var SVG_URL = 'https://www.eryc.my.id/assets/image/seo-skull.svg';
  var stage = document.getElementById('stage');

  fetch(SVG_URL)
    .then(function (r) { if (!r.ok) throw new Error('skull svg ' + r.status); return r.text(); })
    .then(function (txt) { stage.insertAdjacentHTML('afterbegin', txt); start(); })
    .catch(function (e) { console.error(e); });

  function start() {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return; // static skull only

    var $ = function (id) { return document.getElementById(id); };
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var main = $('main'), gT = $('gT'), gB = $('gB');
    var auraA = $('auraA'), auraB = $('auraB'), tA = $('tA'), tB = $('tB');
    var slices = Array.prototype.slice.call(document.querySelectorAll('.sl'));
    var clipRects = slices.map(function (_, k) { return document.querySelector('#slc' + k + ' rect'); });
    var sliceStyles = [
      '--a:#00bba9;--ao:.3;--b:#00bba9;--bo:.3;--c:#00bba9;--co:.7',
      '--a:#94a3b8;--ao:.22;--b:#94a3b8;--bo:.22;--c:#00bba9;--co:.7',
      '--a:#2f7fd0;--ao:.35;--b:#2f7fd0;--bo:.35;--c:#00bba9;--co:.7'
    ];

    /* ---------- fire aura flicker (stepped, a bit glitchy) ---------- */
    setInterval(function () {
      if (document.hidden) return;
      tA.setAttribute('seed', (Math.random() * 80) | 0);
      tB.setAttribute('seed', (Math.random() * 80) | 0);
      auraA.setAttribute('transform', 'translate(0 ' + rnd(-4, 1).toFixed(1) + ')');
      auraA.setAttribute('opacity', rnd(.55, 1).toFixed(2));
      auraB.setAttribute('transform', 'translate(' + rnd(-2, 2).toFixed(1) + ' ' + rnd(-6, 0).toFixed(1) + ')');
      auraB.setAttribute('opacity', Math.random() < .25 ? 0 : rnd(.3, 1).toFixed(2));
      main.style.setProperty('--co', Math.random() < .12 ? rnd(.25, .4).toFixed(2) : rnd(.55, .78).toFixed(2));
    }, 110);

    /* ---------- glitch bursts: thin bands slide sideways + faint holo ghost ---------- */
    var mainClipP = $('mainClipP');
    function glitchOn() {
      var n = 2 + ((Math.random() * 3) | 0), holes = '';
      slices.forEach(function (sl, k) {
        if (k < n) {
          var y = rnd(80, 530), h = rnd(3, 16), dx = rnd(5, 16) * (Math.random() < .5 ? -1 : 1);
          clipRects[k].setAttribute('y', y.toFixed(1));
          clipRects[k].setAttribute('height', h.toFixed(1));
          sl.firstElementChild.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' 0)');
          sl.setAttribute('visibility', 'visible');
          holes += 'M-200 ' + y.toFixed(1) + 'H900V' + (y + h).toFixed(1) + 'H-200Z';
        } else sl.setAttribute('visibility', 'hidden');
      });
      mainClipP.setAttribute('d', 'M-200 -200H900V800H-200Z' + holes);
      main.setAttribute('clip-path', 'url(#mainClip)');
      var g = rnd(1.5, 3.5);
      gT.setAttribute('transform', 'translate(' + (-g).toFixed(1) + ' 0)');
      gB.setAttribute('transform', 'translate(' + g.toFixed(1) + ' 0)');
      gT.setAttribute('opacity', rnd(.5, .8).toFixed(2));
      gB.setAttribute('opacity', rnd(.4, .7).toFixed(2));
    }
    function glitchOff() {
      main.removeAttribute('clip-path');
      gT.setAttribute('opacity', 0);
      gB.setAttribute('opacity', 0);
      slices.forEach(function (sl) { sl.setAttribute('visibility', 'hidden'); });
    }
    function burst() {
      var dur = rnd(140, 300), t0 = performance.now();
      (function tick() {
        if (performance.now() - t0 > dur) { glitchOff(); return; }
        glitchOn();
        setTimeout(tick, rnd(45, 90));
      })();
    }
    (function loop() {
      setTimeout(function () {
        if (!document.hidden) burst();
        loop();
      }, rnd(1800, 4800));
    })();
    window.__skullBurst = burst;

    /* ---------- glitchy embers (canvas) ---------- */
    var cv = $('fx'), ctx = cv.getContext('2d');
    // flame outline = the same paths that are in the SVG's #flamesG, so no duplicate path data
    var FLAME_D = Array.prototype.map.call(document.querySelectorAll('#flamesG path'), function (p) { return p.getAttribute('d'); }).join(' ');
    var flamePath = new Path2D(FLAME_D);
    var hit = document.createElement('canvas').getContext('2d');
    var VX = 168, VY = 62, VW = 428, K = 1, OX = 0, OY = 0;
    function resize() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      var st = document.querySelector('.stage').getBoundingClientRect();
      K = st.width / VW * dpr;
      OX = (st.left - r.left) * dpr;
      OY = (st.top - r.top) * dpr;
    }
    resize();
    window.addEventListener('resize', resize);

    var COLORS = [
      ['29,90,148', .85, 70], ['29,90,148', .6, 0],
      ['148,163,184', .35, 14], ['0,187,169', .6, 12]
    ];
    var parts = [];
    function spawn() {
      for (var i = 0; i < 14; i++) {
        var x = rnd(176, 590), y = rnd(70, 300);
        if (hit.isPointInPath(flamePath, x, y)) {
          var r = Math.random(), c = r < .62 ? COLORS[0] : r < .8 ? COLORS[2] : r < .93 ? COLORS[3] : COLORS[1];
          parts.push({
            x: x, y: y, vy: rnd(10, 38), ph: rnd(0, 6.28), amp: rnd(2, 9),
            life: rnd(1.2, 3), max: 3, s: rnd(1.2, 3.2), c: c,
            streak: Math.random() < .12 ? rnd(8, 26) : 0, jx: 0, jt: 0
          });
          return;
        }
      }
    }
    var last = performance.now(), acc = 0, drawAt = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || now - drawAt < 33) return;
      var dt = Math.min((now - last) / 1000, .1); last = now; drawAt = now;
      acc += dt * 26;
      while (acc > 1 && parts.length < 90) { spawn(); acc -= 1; }
      acc = Math.min(acc, 2);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(K, 0, 0, K, OX - VX * K, OY - VY * K);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.y -= p.vy * dt;
        p.x += Math.sin(now / 400 + p.ph) * p.amp * dt;
        p.jt -= dt;
        if (p.jt <= 0) { p.jx = (Math.random() < .3) ? rnd(-3, 3) : 0; p.jt = rnd(.06, .2); }
        var a = p.c[1] * Math.min(1, p.life / .7) * (Math.random() < .07 ? .25 : 1);
        ctx.fillStyle = 'rgba(' + p.c[0] + ',' + a.toFixed(3) + ')';
        var px = Math.round((p.x + p.jx) / 1.5) * 1.5, py = Math.round(p.y / 1.5) * 1.5;
        if (p.streak) ctx.fillRect(px, py, p.streak, 1.2);
        else ctx.fillRect(px, py, p.s, p.s);
      }
    }
    requestAnimationFrame(frame);
  }
})();
