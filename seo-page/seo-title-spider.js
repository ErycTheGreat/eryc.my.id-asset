/* seo-title-spider.js: small animated spider next to the SEO title. */
(function () {
  var cvs = document.querySelector('canvas.bot'), ctx = cvs.getContext('2d');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { white:'#f1f5f9', orange:'#ff6a00', yellow:'#eab308', ink:'#0b0616', red:'#e73c5d' };
  var LEG_ANG = [0.62, 1.2, 1.95, 2.7];
  /* a = -Math.PI / 2: spider stands vertical, facing up (white diamond head on top, like the crawler's front) */
  var sp = { x: 0, y: 0, a: -Math.PI / 2 }, fs = 8, size = 0, dpr = 1;

  function sq(x, y, rot, s, fill, stroke, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.rect(-s, -s, s * 2, s * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
    ctx.restore();
  }

  function resize() {
    size = cvs.clientWidth; dpr = Math.min(window.devicePixelRatio || 1, 3);
    cvs.width = cvs.height = Math.round(size * dpr);
    /* 5.8 keeps the whole leg span inside the canvas */
    fs = size / 5.8; sp.x = sp.y = size / 2;
  }

  function draw(t) {
    var i, side;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    /* ghost squares */
    for (i = 0; i < 3; i++) {
      sq(sp.x + Math.cos(t * 0.7 + i * 2) * fs * 0.4, sp.y + Math.sin(t * 0.9 + i * 2) * fs * 0.4,
         t * (0.5 + i * 0.3) * (i % 2 ? -1 : 1), fs * (1.7 - i * 0.4), null, 'rgba(255,106,0,0.22)', 0.5);
    }

    /* legs, stepping on the spot */
    var Ln = fs * 1.3;
    for (side = -1; side <= 1; side += 2) for (i = 0; i < 4; i++) {
      var grp = (i + (side > 0 ? 0 : 1)) % 2, ph = t * 7 + grp * Math.PI;
      var ang = sp.a + side * LEG_ANG[i], R = fs * (i === 0 ? 2.15 : i === 3 ? 1.95 : 1.85);
      var fx = sp.x + Math.cos(ang) * R + Math.cos(sp.a) * fs * (0.45 + 0.3 * Math.sin(ph));
      var fy = sp.y + Math.sin(ang) * R + Math.sin(sp.a) * fs * (0.45 + 0.3 * Math.sin(ph));
      var dx = fx - sp.x, dy = fy - sp.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > 2 * Ln - 0.5) { fx = sp.x + dx / d * (2 * Ln - 0.5); fy = sp.y + dy / d * (2 * Ln - 0.5); d = 2 * Ln - 0.5; }
      var h = Math.sqrt(Math.max(0, Ln * Ln - d * d / 4));
      var ux = (fx - sp.x) / d, uy = (fy - sp.y) / d;
      var kx = (sp.x + fx) / 2 - uy * h * side * 0.95, ky = (sp.y + fy) / 2 + ux * h * side * 0.95;
      ky -= Math.max(0, Math.cos(ph)) * fs * 0.25;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.quadraticCurveTo(kx, ky, fx, fy);
      ctx.strokeStyle = 'rgba(231,60,93,0.32)'; ctx.lineWidth = fs * 0.3; ctx.stroke();
      ctx.strokeStyle = C.orange; ctx.lineWidth = Math.max(0.5, fs * 0.09); ctx.stroke();
      ctx.save(); ctx.setLineDash([fs * 0.1, fs * 0.2]); ctx.lineDashOffset = -t * fs * 3;
      ctx.strokeStyle = C.yellow; ctx.lineWidth = Math.max(0.5, fs * 0.07); ctx.stroke(); ctx.restore();
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(kx, ky, fs * 0.07, 0, 6.2832); ctx.fill();
      ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(fx, fy, fs * 0.08, 0, 6.2832); ctx.fill();
    }

    /* head (with eye) and body */
    var cs = Math.cos(sp.a), sn = Math.sin(sp.a);
    ctx.save(); ctx.shadowColor = C.orange; ctx.shadowBlur = fs * 0.9;
    sq(sp.x - cs * fs * 0.38, sp.y - sn * fs * 0.38, 0.785 + sp.a, fs * 0.36, C.ink, C.yellow, Math.max(0.6, fs * 0.1));
    sq(sp.x + cs * fs * 0.3, sp.y + sn * fs * 0.3, 0.785 + sp.a, fs * 0.44, C.ink, C.white, Math.max(0.6, fs * 0.1));
    ctx.shadowColor = C.red; ctx.fillStyle = C.red;
    ctx.beginPath(); ctx.arc(sp.x - cs * fs * 0.38, sp.y - sn * fs * 0.38, fs * 0.13, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function frame(now) { draw(now / 1000); if (!still) requestAnimationFrame(frame); }
  window.addEventListener('resize', function () { resize(); if (still) draw(0); });
  resize(); requestAnimationFrame(frame);
})();
