/* service-tier-ui.js: UI helpers for the service tier selector (the tier logic itself is in service-tier-12.js). (1) auto-fit font size; (2) flicker on price change. */

/* Auto-fit: picks the largest font size where nothing overflows */
(function () {
  var cv = document.querySelector('.cyber-canvas'),
      ct = cv.querySelector('.content'), raf;

  function fit() {
    var lo = 9, hi = Math.max(lo, Math.min(17, ct.clientWidth * 0.044)), mid;
    for (var i = 0; i < 8; i++) {
      mid = (lo + hi) / 2;
      ct.style.fontSize = mid + 'px';
      if (cv.scrollHeight <= cv.clientHeight) lo = mid; else hi = mid;
    }
    ct.style.fontSize = lo + 'px';
  }
  function sched() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }

  new ResizeObserver(sched).observe(cv);
  new MutationObserver(sched).observe(ct, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ['class', 'open']
  });
  document.addEventListener('toggle', sched, true);
  document.addEventListener('change', sched, true);
  if (document.fonts) document.fonts.ready.then(sched);
  window.addEventListener('load', sched);
})();

/* Flicker on change: prices and the Total button */
(function () {
  function flick(list) {
    list.forEach(function (el) {
      if (!el) return;
      el.classList.remove('flick'); void el.offsetWidth; el.classList.add('flick');
    });
  }
  document.addEventListener('animationend', function (e) {
    if (e.animationName === 'flick') e.target.classList.remove('flick');
  });
  function run(all) {
    setTimeout(function () {
      var prices = all
        ? [].slice.call(document.querySelectorAll('.tier-price'))
        : [document.querySelector('.tier-option input:checked + label .tier-price')];
      flick(prices.concat(document.querySelector('.continue-button')));
    }, 0);
  }
  document.addEventListener('change', function (e) { if (e.target.name === 'tier') run(false); }, true);
  document.addEventListener('click', function (e) {
    if (e.target.closest('.tab')) run(true);
    else if (e.target.closest('.dropdown-item')) run(false);
  });
})();
