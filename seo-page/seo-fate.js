/* Fate animation, vector version. Data (gzipped JSON: tiles, colors, frames) lives in seo-fate.bin on R2.
   Every 8x8 tile is a character cell drawn as pixel rects, so it stays crisp at any size.
   Smooth mode cross-fades between the 25 frames at the screen refresh rate (original GIF: 10 fps). */
(function () {
  var BIN = "https://www.eryc.my.id/assets/seo-page/seo-fate.bin";
  var FPS = 10;          /* speed of the original frames */
  var SMOOTH = true;     /* true = cross-fade (smooth); false = hard frame steps like the original */
  var TS = 8, NC = 52, BW = TS * NC;   /* 52x52 cells of 8px = 416px logical canvas */
  var cv = document.getElementById("fate"), cx = cv.getContext("2d");
  var T, C, F, N, off = [], k = 1, running = false, t0 = 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function paint(g, f) {
    var cur = -1;
    for (var i = 0; i < f.length; i += 2) {
      var cell = f[i], R = T[f[i + 1]], px = (cell % NC) * TS, py = Math.floor(cell / NC) * TS;
      for (var j = 0; j < R.length; j++) {
        var r = R[j];
        if (r[3] !== cur) { g.fillStyle = C[r[3]]; cur = r[3]; }
        var x1 = Math.round((px + r[0]) * k), y1 = Math.round((py + r[1]) * k);
        g.fillRect(x1, y1, Math.round((px + r[0] + r[2]) * k) - x1, Math.round((py + r[1] + 1) * k) - y1);
      }
    }
  }
  function prerender() {
    off = F.map(function (f) {
      var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      paint(c.getContext("2d"), f); return c;
    });
  }
  function fit() {
    var d = window.devicePixelRatio || 1;
    var r = Math.min(innerWidth * 0.95 * d / BW, innerHeight * 0.95 * d / BW);
    k = r >= 1 ? Math.floor(r) : r;          /* whole-pixel scale when there is room: sharpest */
    cv.width = cv.height = Math.round(BW * k);
    cv.style.width = cv.style.height = cv.width / d + "px";
    prerender();
    if (reduce || !running) { cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(off[0], 0, 0); }
  }
  function tick(now) {
    if (!running) return;
    var p = (Math.max(0, now - t0) / 1000 * FPS) % N, f = Math.floor(p), u = p - f, n = (f + 1) % N;   /* max(): first rAF timestamp can precede t0 */
    cx.clearRect(0, 0, cv.width, cv.height);
    if (SMOOTH) {
      u = u * u * (3 - 2 * u);
      cx.globalAlpha = 1 - u; cx.drawImage(off[f], 0, 0);
      cx.globalAlpha = u;     cx.drawImage(off[n], 0, 0);
      cx.globalAlpha = 1;
    } else cx.drawImage(off[f], 0, 0);
    requestAnimationFrame(tick);
  }
  function play() { if (reduce || running) return; running = true; t0 = performance.now(); requestAnimationFrame(tick); }

  fetch(BIN).then(function (r) { return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text(); })
    .then(function (t) {
      var P = JSON.parse(t); T = P[0]; C = P[1]; F = P[2]; N = F.length;
      fit(); play();
      var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
      document.addEventListener("visibilitychange", function () { if (document.hidden) running = false; else play(); });
    })
    .catch(function (e) { console.error(e); });
})();
