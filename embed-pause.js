/* embed-pause.js: pauses Google Sites embeds that are off screen, so the visible ones get the frames.
   The edge worker turns every embed into a same-origin srcdoc iframe; Chrome does not throttle those
   when they scroll out of view, so all of them animated at once (SEO page: ~10 fps, RPG typing choppy).
   Off screen (300px margin): the embed's requestAnimationFrame callbacks wait in a queue and its CSS
   animations are paused. Back on screen: CSS resumes and the queued callbacks run on the next frame.
   Embed code is not changed. setInterval/setTimeout loops are not paused (not possible from outside). */
(function () {
  if (window.__embedPause) return; window.__embedPause = 1;
  if (!('IntersectionObserver' in window)) return;
  var CSS = '*,*::before,*::after{animation-play-state:paused!important}';

  function attach(f) {
    var w, d;
    try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return; }   /* cross-origin: leave it */
    if (!w || !d || !d.head || w.__ep) return;
    var native = w.requestAnimationFrame && w.requestAnimationFrame.bind(w);
    var nativeCancel = w.cancelAnimationFrame && w.cancelAnimationFrame.bind(w);
    if (!native) return;
    var ep = w.__ep = { paused: false, queue: [], seq: 0 };
    w.requestAnimationFrame = function (cb) {
      if (!ep.paused) return native(cb);
      var id = -(++ep.seq); ep.queue.push([id, cb]); return id;                  /* queued ids are negative */
    };
    w.cancelAnimationFrame = function (id) {
      if (id < 0) { ep.queue = ep.queue.filter(function (q) { return q[0] !== id; }); return; }
      if (nativeCancel) nativeCancel(id);
    };
    var st = d.createElement('style'); st.media = 'not all'; st.textContent = CSS;
    st.setAttribute('data-embed-pause', ''); d.head.appendChild(st);
    ep.set = function (paused) {
      if (paused === ep.paused) return;
      ep.paused = paused; st.media = paused ? 'all' : 'not all';
      if (!paused) { var q = ep.queue; ep.queue = []; q.forEach(function (x) { native(x[1]); }); }
    };
    if (f.__epVisible === false) ep.set(true);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var f = e.target; f.__epVisible = e.isIntersecting;
      var w; try { w = f.contentWindow; } catch (x) { return; }
      if (w && w.__ep) w.__ep.set(!e.isIntersecting);
    });
  }, { rootMargin: '300px 0px' });

  function watch(f) {
    if (f.__epWatched) return; f.__epWatched = 1;
    io.observe(f);
    attach(f);
    f.addEventListener('load', function () { attach(f); });                  /* srcdoc load or reload = new window */
  }

  function scan() { Array.prototype.forEach.call(document.querySelectorAll('iframe'), watch); }
  scan();
  var pending = 0;                                                             /* new embeds: rescan at most every 500 ms */
  new MutationObserver(function () {
    if (pending) return; pending = setTimeout(function () { pending = 0; scan(); }, 500);
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
