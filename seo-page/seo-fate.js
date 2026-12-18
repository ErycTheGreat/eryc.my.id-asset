/* seo-fate.js: "Fate" canvas animation. Data (gzipped JSON: tiles, colors, frames) lives in seo-fate.bin on R2.
   Every 8x8 tile is a character cell drawn as pixel rects. Frames are drawn at a whole-pixel scale and then
   fitted to the box with high-quality filtering, so it fills the embed and stays sharp.
   Tune: FPS (speed of the original 25 frames), SMOOTH (cross-fade vs hard steps), EASE (hold-and-flip curve). */
(function () {
  var DATA_URL = "https://www.eryc.my.id/assets/seo-page/seo-fate.bin?v=2";
  var FPS = 10, SMOOTH = true, EASE = false;
  var W = 27, BW = 216, BH = 312, TS = 8, MAXK = 3;
  var cv = document.getElementById("c"), cx = cv.getContext("2d");
  var T, C, F, N, off = [], r = 1, running = false, t0 = 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function paint(g, f, k) {
    var cur = -1;
    for (var i = 0; i < f.length; i += 2) {
      var cell = f[i], R = T[f[i + 1]], px = (cell % W) * TS, py = Math.floor(cell / W) * TS;
      for (var j = 0; j < R.length; j++) {
        var q = R[j];
        if (q[3] !== cur) { g.fillStyle = C[q[3]]; cur = q[3]; }
        var x1 = Math.round((px + q[0]) * k), y1 = Math.round((py + q[1]) * k);
        g.fillRect(x1, y1, Math.round((px + q[0] + q[2]) * k) - x1, Math.round((py + q[1] + 1) * k) - y1);
      }
    }
  }
  function fit() {
    var d = window.devicePixelRatio || 1;
    r = Math.min(innerWidth * d / BW, innerHeight * d / BH, MAXK);          /* device px per logical px */
    var ks = Math.max(1, Math.ceil(r - 1e-6));                               /* whole-pixel scale used for drawing */
    var w = Math.round(BW * r), h = Math.round(BH * r);
    cv.width = w; cv.height = h;
    cv.style.width = w / d + "px"; cv.style.height = h / d + "px";
    cv.style.imageRendering = (w === BW * ks) ? "pixelated" : "auto";
    cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
    off = F.map(function (f) {
      var c = document.createElement("canvas"); c.width = BW * ks; c.height = BH * ks;
      paint(c.getContext("2d"), f, ks); return c;
    });
    if (reduce || !running) show(0, 1);
  }
  function show(i, a) { cx.globalAlpha = a; cx.drawImage(off[i], 0, 0, off[i].width, off[i].height, 0, 0, cv.width, cv.height); cx.globalAlpha = 1; }
  function tick(now) {
    if (!running) return;
    var p = (Math.max(0, now - t0) / 1000 * FPS) % N, f = Math.floor(p), u = p - f, n = (f + 1) % N;   /* max(): first rAF stamp can precede t0 */
    cx.clearRect(0, 0, cv.width, cv.height);
    if (SMOOTH) {
      if (EASE) u = u * u * (3 - 2 * u);
      show(f, 1 - u); show(n, u);
    } else show(f, 1);
    requestAnimationFrame(tick);
  }
  function play() { if (reduce || running) return; running = true; t0 = performance.now(); requestAnimationFrame(tick); }

  fetch(DATA_URL).then(function (res) { if (!res.ok) throw new Error("fate data " + res.status); return res.arrayBuffer(); })
    .then(function (buf) { return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text(); })
    .then(function (t) {
      var P = JSON.parse(t); T = P[0]; C = P[1]; F = P[2]; N = F.length;
      fit(); play();
      var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
      document.addEventListener("visibilitychange", function () { if (document.hidden) running = false; else play(); });
    })
    .catch(function (e) { console.error(e); });
})();
