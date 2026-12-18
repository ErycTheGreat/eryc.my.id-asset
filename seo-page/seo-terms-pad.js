/* seo-terms-pad.js: SEO terms data pad. (1) scale-to-fit, only ever shrinks; (2) ASCII logo glitch feed + occasional character corruption. */

/* Scale-to-fit: only ever shrinks, never touches font sizes or ASCII letter-spacing */
(function () {
  var cv = document.querySelector('.cyber-canvas'),
      pre = cv.querySelector('pre'),
      code = pre.querySelector('code'),
      rng = document.createRange(), raf;

  function fits() {
    rng.selectNodeContents(code);
    var textRight = rng.getBoundingClientRect().right,
        edge = pre.getBoundingClientRect().right - 6;    // 6px safety gap
    return cv.scrollHeight <= cv.clientHeight + 1 && textRight <= edge;
  }
  function fit() {
    pre.style.fontSize = '';                             // back to your CSS size
    var hi = parseFloat(getComputedStyle(pre).fontSize), lo = 8, mid;
    if (fits()) return;                                  // already fine, change nothing
    for (var i = 0; i < 8; i++) {                        // binary search
      mid = (lo + hi) / 2;
      pre.style.fontSize = mid + 'px';
      if (fits()) lo = mid; else hi = mid;
    }
    pre.style.fontSize = lo + 'px';
  }
  function sched() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }

  new ResizeObserver(sched).observe(cv);
  window.addEventListener('resize', sched);
  window.addEventListener('load', sched);
  if (document.fonts) document.fonts.ready.then(sched);
})();

/* ASCII logo glitch: feed the layers + occasional character corruption */
(function () {
  var span = document.querySelector('.ascii-gradient');
  if (!span) return;
  var origText = span.textContent;
  document.querySelector('.logo-ghost').setAttribute('data-text', origText);
  document.querySelector('.logo-fx').setAttribute('data-text', origText);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var noisePool = '╬▒▓░▄▀╪╫╱╲|!#@{}[]?';
  function corruptFrame(amount) {
    span.textContent = origText.split('').map(function (ch) {
      if (ch === '\n' || ch === ' ') return ch;
      return Math.random() < amount ? noisePool[Math.floor(Math.random() * noisePool.length)] : ch;
    }).join('');
  }
  function runCorruption() {
    corruptFrame(0.22);
    setTimeout(function () { corruptFrame(0.13); }, 55);
    setTimeout(function () { corruptFrame(0.06); }, 110);
    setTimeout(function () { span.textContent = origText; }, 165);
    setTimeout(runCorruption, 9000 + Math.random() * 9000);
  }
  setTimeout(runCorruption, 1200 + Math.random() * 2000);
})();
