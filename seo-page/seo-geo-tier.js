/* seo-geo-tier.js: Edge GEO Services tier selector (tabs, ASCII price, add-on, WhatsApp deploy link, fit-to-height). */
const ascii319 =
`   ██╗   ██████╗   ██╗  █████╗  \n` +
` ██████╗ ╚════██╗ ███║ ██╔══██╗ \n` +
` ███╔══╝  █████╔╝ ╚██║ ╚██████║ \n` +
` ╚══███╗  ╚═══██╗  ██║  ╚═══██║ \n` +
` ██████║ ██████╔╝  ██║  █████╔╝ \n` +
`   ╚═╝   ╚═════╝   ╚═╝  ╚════╝  `;

const ascii1259 =
`   ██╗    ██╗   ██████╗  ███████╗  █████╗  \n` +
` ██████╗ ███║   ╚════██╗ ██╔════╝ ██╔══██╗ \n` +
` ███╔══╝ ╚██║    █████╔╝ ███████╗ ╚██████║ \n` +
` ╚══███╗  ██║   ██╔═══╝  ╚════██║  ╚═══██║ \n` +
` ██████║  ██║▄█╗███████╗ ███████║  █████╔╝ \n` +
`   ╚═╝    ╚═╝╚═╝╚══════╝ ╚══════╝  ╚════╝  `;

const ascii2519 =
`   ██╗   ██████╗    ███████╗  ██╗  █████╗  \n` +
` ██████╗ ╚════██╗   ██╔════╝ ███║ ██╔══██╗ \n` +
` ███╔══╝  █████╔╝   ███████╗ ╚██║ ╚██████║ \n` +
` ╚══███╗ ██╔═══╝    ╚════██║  ██║  ╚═══██║ \n` +
` ██████║ ███████╗▄█╗███████║  ██║  █████╔╝ \n` +
`   ╚═╝   ╚══════╝╚═╝╚══════╝  ╚═╝  ╚════╝  `;

const DATA = {
  1: { price: ascii319, n: 319, tag: 'BASELINE', days: '1 week\nANY CMS', feats: [
      ['AI prompt test', '3 runs', '10 × 4 engines'],
      ['4C snapshot', 'the 4 forces around you'],
      ['Fan-out map', 'sub-questions AI asks'],
      ['Entity footprint', 'brand & non-brand'],
      ['Agent readiness score', '4 dimensions'],
      ['AI confusion check', 'what AI gets wrong'],
      ['Baseline report', 'fix priorities']] },
  2: { price: ascii1259, n: 1259, tag: 'FOUNDATION', days: '3 weeks\nANY CMS', feats: [
      ['Everything in Baseline, plus:', '', 'plus'],
      ['Signature', 'positioning & difference'],
      ['Full entity graph', '@id, sameAs, offers'],
      ['Agent readiness', 'Markdown, llms.txt'],
      ['Chunks & answers', 'fan-out, 5 pages'],
      ['Costly signals', 'dated, real results'],
      ['Re-test', 'scorecard 1–5 vs baseline']] },
  3: { price: ascii2519, n: 2519, tag: 'FULL 3E', days: '8 weeks\nANY CMS', feats: [
      ['Monitoring', 'within the 8 weeks', '30 days'],
      ['Everything in Foundation, plus:', '', 'plus'],
      ['Edge deploy', 'for locked platforms'],
      ['Agent capabilities', 'MCP, if it fits'],
      ['Profile consistency', 'up to 10 profiles'],
      ['Corroboration plan', 'reviews, mentions'],
      ['Co-occurrence map', 'topics to own']] }
};
let sel = 1, addon = false;

// sliding underline under the active tab
const ink = document.querySelector('.tab-ink'), tabsEl = document.querySelector('.tabs');
function moveInk() {
  const t = document.querySelector('.tab.on'); if (!t || !ink) return;
  ink.style.width = t.offsetWidth + 'px';
  ink.style.transform = 'translateX(' + t.offsetLeft + 'px)';
  if (!tabsEl.classList.contains('ink-ready')) requestAnimationFrame(() => tabsEl.classList.add('ink-ready'));
}
new ResizeObserver(moveInk).observe(tabsEl);

function sw(n) {
  sel = n; const d = DATA[n];
  t1.classList.toggle('on', n === 1); t2.classList.toggle('on', n === 2); t3.classList.toggle('on', n === 3);
  price.textContent = d.price; ascii.setAttribute('data-text', d.price);
  ptag.textContent = d.tag; pdays.textContent = d.days;
  feats.innerHTML = d.feats.map(f => f[2] === 'plus'
    ? `<li class="plus">${f[0]}</li>`
    : `<li${f[2] !== undefined ? ' class="nc"' : ''}><span><b>${f[0]}</b>${f[1] ? '<span class="d"> — ' + f[1] + '</span>' : ''}</span>${f[2] ? `<span class="r">${f[2]}</span>` : ''}</li>`).join('');
  moveInk();
  upd();
}
function toggleAddon() { addon = !addon; document.getElementById('addon').classList.toggle('on', addon); upd(); }
const usd = v => '$' + v.toLocaleString('en-US');
function upd() { total.textContent = usd(DATA[sel].n + (addon ? 50 : 0)); }
function go() {
  const t = DATA[sel].n + (addon ? 50 : 0), names = { 1: 'GEO Baseline', 2: 'GEO Foundation', 3: 'GEO Full 3E' };
  const msg = encodeURIComponent(`Hi Eryc, I'm interested in ${names[sel]}${addon ? ' + Cloudflare Setup (+$50)' : ''} — total ${usd(t)}. Can we discuss?`);
  window.open('https://wa.me/6282220888819?text=' + msg, '_blank');
}
sw(1);

// fit-to-height (same as the other pages)
(function () {
  var cv = document.querySelector('.cyber-canvas'), ct = cv.querySelector('.content'), raf;
  function fitOne() {
    var lo = 9, hi = Math.max(lo, Math.min(17, ct.clientWidth * 0.044)), mid;
    for (var i = 0; i < 8; i++) {
      mid = (lo + hi) / 2; ct.style.fontSize = mid + 'px';
      if (cv.scrollHeight <= cv.clientHeight) lo = mid; else hi = mid;
    }
    return lo;
  }
  // one shared size: the largest that fits ALL tabs, so switching tabs never changes the font
  function fit() {
    var cur = sel, size = Infinity;
    [1, 2, 3].forEach(function (n) { sw(n); size = Math.min(size, fitOne()); });
    sw(cur); ct.style.fontSize = size + 'px';
    mo.takeRecords();
  }
  function sched() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }
  new ResizeObserver(sched).observe(cv);
  var mo = new MutationObserver(sched); mo.observe(ct, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'open'] });
  document.addEventListener('toggle', sched, true);
  if (document.fonts) document.fonts.ready.then(sched);
  window.addEventListener('load', sched);
})();
