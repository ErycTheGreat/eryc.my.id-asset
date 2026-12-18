/* Fate animation: 25 sharpened 2x frames from one sprite sheet, drawn on a canvas.
   Smooth mode cross-fades between frames at the screen refresh rate (original GIF: 10 fps). */
(function () {
  var SHEET = "https://www.eryc.my.id/assets/image/fate-sheet-v2.webp";
  var FRAMES = 25, COLS = 5, FRAME_PX = 640;
  var FPS = 10;          /* playback speed of the original frames */
  var SMOOTH = true;     /* true = cross-fade (smooth); false = hard frame steps like the original */
  var canvas = document.getElementById("fate"), ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";   /* better filtering when the 640px frames are scaled down */
  var img = new Image(), running = false, t0 = 0, size = 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function layout() {
    var s = Math.min(window.innerWidth * 0.95, window.innerHeight * 0.95);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var px = Math.min(FRAME_PX, Math.max(160, Math.round(s * dpr)));
    canvas.style.width = canvas.style.height = s + "px";
    if (px !== size) { size = px; canvas.width = canvas.height = px; }
  }
  function frame(i, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (i % COLS) * FRAME_PX, ((i / COLS) | 0) * FRAME_PX, FRAME_PX, FRAME_PX, 0, 0, size, size);
  }
  function draw(now) {
    if (!running) return;
    var t = ((now - t0) / 1000) * FPS, i = Math.floor(t) % FRAMES, f = t - Math.floor(t);
    ctx.clearRect(0, 0, size, size);
    if (SMOOTH) { frame(i, 1 - f); frame((i + 1) % FRAMES, f); } else frame(i, 1);
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  function go() {
    layout();
    if (reduce) { ctx.clearRect(0, 0, size, size); frame(0, 1); return; }
    running = true; t0 = performance.now(); requestAnimationFrame(draw);
  }
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { layout(); if (reduce) { ctx.clearRect(0, 0, size, size); frame(0, 1); } }, 150); });
  document.addEventListener("visibilitychange", function () {
    if (reduce || !img.complete) return;
    if (document.hidden) running = false; else if (!running) { running = true; t0 = performance.now(); requestAnimationFrame(draw); }
  });
  img.onload = go;
  img.decoding = "async";
  img.src = SHEET;
})();
