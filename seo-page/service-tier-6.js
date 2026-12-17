// SEO Service Tier Selector — 3E structure (Engineer phase: fixes on an existing site)
// Tabs: Backbone (technical) · Message (semantic on-page) · Performance (edge & CWV) · Local
//
// PRICING: price = hours × RATE, rounded to end in 9.
// Change RATE to move every price at once. Change a tier's hours to move one price.
const RATE = 45;           // USD per hour
const ADDON_SHARE = 0.2;   // fast delivery add-on = 20% of the tier price

const TABS = {
  Backbone:    { label: 'Technical SEO',   sub: 'Google can access it' },
  Message:     { label: 'Semantic SEO',    sub: 'Google & AI understand it' },
  Performance: { label: 'Performance SEO', sub: 'Users enjoy it' },
  Local:       { label: 'Local SEO',       sub: 'Nearby customers find it' }
};

// Items: 'text' = included (check mark) · { text, sub } = included, with a detail line
//        { text, value } = a row with a value on the right
const tiers = {
  Backbone: {
    Starter: { hours: 4, days: 2, items: [
      { text: 'URLs crawled', value: 'up to 500' },
      { text: 'Crawl simulation', sub: 'full site crawl, as a search bot' },
      { text: 'Index coverage check', sub: 'Google Search Console' },
      'Robots & AI crawler access check',
      'Priority fix list'
    ]},
    Standard: { hours: 12, days: 5, items: [
      { text: 'URLs crawled', value: 'up to 2,000' },
      { text: 'Crawl simulation', sub: 'full site crawl, as a search bot' },
      { text: 'Index coverage check', sub: 'Google Search Console' },
      'Robots & AI crawler access check',
      { text: 'Render simulation', sub: 'raw HTML vs rendered page' },
      'Canonicals, redirects & broken links',
      'XML sitemap & robots.txt fixes',
      'Indexing fixes'
    ]},
    Advanced: { hours: 30, days: 10, items: [
      { text: 'URLs crawled', value: 'up to 10,000' },
      { text: 'Crawl simulation', sub: 'full site crawl, as a search bot' },
      { text: 'Render simulation', sub: 'raw HTML vs rendered page' },
      { text: 'Server log analysis', sub: 'how Googlebot & AI crawlers really crawl' },
      'Canonicals, redirects & broken links',
      'Indexing fixes',
      'Crawl budget & index optimization',
      { text: 'Penalty diagnosis', sub: 'plus reconsideration request' }
    ]}
  },
  Message: {
    Starter: { hours: 3, days: 2, items: [
      { text: 'Pages', value: '1' },
      { text: 'Intent map', sub: 'from Search Console queries & real questions' },
      { text: 'Answer-first structure', sub: 'title, headings, lead answer' },
      'Image alt text'
    ]},
    Standard: { hours: 11, days: 5, items: [
      { text: 'Pages', value: '5' },
      { text: 'Intent map', sub: 'from Search Console queries & real questions' },
      { text: 'Answer-first structure', sub: 'title, headings, lead answer' },
      { text: 'Entity & topic coverage', sub: 'context and meaning, not keyword counts' },
      { text: 'Basic schema', sub: 'Organization / LocalBusiness' },
      'Image alt text'
    ]},
    Advanced: { hours: 24, days: 9, items: [
      { text: 'Pages', value: '10' },
      { text: 'Intent map', sub: 'from Search Console queries & real questions' },
      { text: 'Answer-first structure', sub: 'title, headings, lead answer' },
      { text: 'Entity & topic coverage', sub: 'context and meaning, not keyword counts' },
      { text: 'Entity schema', sub: '@graph, sameAs' },
      { text: 'Answer blocks', sub: 'self-contained facts AI can quote' },
      'Topic-based internal linking'
    ]}
  },
  Performance: {
    Starter: { hours: 4, days: 2, items: [
      { text: 'Templates', value: '1 (homepage)' },
      { text: 'Core Web Vitals diagnosis', sub: 'LCP, INP, CLS · field vs lab' },
      { text: 'Render-blocking fixes', sub: 'defer where it helps' },
      { text: 'Image delivery', sub: 'format, size, lazy load' }
    ]},
    Standard: { hours: 10, days: 5, items: [
      { text: 'Templates', value: 'up to 3' },
      { text: 'Core Web Vitals diagnosis', sub: 'LCP, INP, CLS · field vs lab' },
      { text: 'Render-blocking fixes', sub: 'defer where it helps' },
      { text: 'Image delivery', sub: 'format, size, lazy load' },
      { text: 'CDN & cache setup', sub: 'Cloudflare · QUIC.cloud · LiteSpeed' },
      'PageSpeed report, before & after'
    ]},
    Advanced: { hours: 20, days: 8, items: [
      { text: 'Templates', value: 'up to 6' },
      { text: 'Core Web Vitals diagnosis', sub: 'LCP, INP, CLS · field vs lab' },
      { text: 'CDN & cache setup', sub: 'Cloudflare · QUIC.cloud · LiteSpeed' },
      'Caching rules per page type',
      'Critical path tuning per template',
      { text: 'Edge optimization', sub: 'Cloudflare Workers' },
      { text: 'Real-user monitoring', sub: 'Cloudflare Web Analytics or web-vitals' },
      { text: 'Follow-up check', value: 'day 28' }
    ]}
  },
  Local: {
    Starter: { hours: 3, days: 2, items: [
      'Google Business Profile audit',
      'NAP consistency check'
    ]},
    Standard: { hours: 8, days: 4, items: [
      { text: 'Citations, country-relevant', value: '5' },
      'Google Business Profile audit',
      'NAP consistency check',
      { text: 'Profile optimization', sub: 'categories, services, photos' },
      'LocalBusiness schema'
    ]},
    Advanced: { hours: 16, days: 7, items: [
      { text: 'Citations, country-relevant', value: '15' },
      'Google Business Profile audit',
      'NAP consistency check',
      { text: 'Profile optimization', sub: 'categories, services, photos' },
      'LocalBusiness schema',
      'Location page optimization',
      { text: 'Review request system', sub: 'from real customers' }
    ]}
  }
};

const notes = {
  Backbone: 'Needs Search Console access. Log analysis needs server or CDN logs. Over 10,000 URLs? Custom quote.',
  Message: 'Optimizes existing pages; new content is quoted separately. Needs Search Console access. AI citations: see the GEO layer.',
  Performance: 'Priced per template: every page on it gets the fix. Needs hosting or CDN access.',
  Local: 'Needs Google Business Profile owner access. Map rankings depend on where the searcher is; no position is guaranteed.'
};

const WHATSAPP = 'https://wa.me/6282220888819';

// State
let currentTab = 'Backbone';
let selectedTier = 'Starter';
let isAddOnSelected = false;

// Helpers
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function tierData(tab = currentTab, tier = selectedTier) { return tiers[tab][tier]; }
function price(tab = currentTab, tier = selectedTier) {
  return Math.max(9, Math.round(tierData(tab, tier).hours * RATE / 10) * 10 - 1);
}
function addOnPrice() { return Math.round(price() * ADDON_SHARE / 5) * 5; }
function canAddOn() { return tierData().days > 1; }
function total() { return price() + (isAddOnSelected && canAddOn() ? addOnPrice() : 0); }
function formatDate(daysToAdd) {
  const d = new Date();
  d.setDate(d.getDate() + daysToAdd);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function deliveryDays() { return tierData().days - (isAddOnSelected && canAddOn() ? 1 : 0); }
function plural(n) { return `${n} day${n === 1 ? '' : 's'}`; }

// Render
function renderFeatures() {
  const rows = [{ text: 'Delivery time', value: plural(deliveryDays()), days: true }, ...tierData().items];
  document.getElementById('features').innerHTML = rows.map(f => {
    if (typeof f === 'object' && f.sub) {
      return `<li><span class="feat"><span class="feat-main">${esc(f.text)}</span>` +
             `<span class="feat-sub">${esc(f.sub)}</span></span></li>`;
    }
    if (typeof f === 'object') {
      const cls = f.days ? '' : ' class="no-checkmark"';
      return `<li${cls}><div class="delivery-line"><span class="delivery-text">${esc(f.text)}</span>` +
             `<span class="delivery-days align-right">${esc(f.value)}</span></div></li>`;
    }
    return `<li>${esc(f)}</li>`;
  }).join('');
}
function renderNote() {
  const el = document.getElementById('tier-note');
  if (!el) return;
  el.textContent = notes[currentTab] || '';
  el.hidden = !notes[currentTab];
}
function updateTier() {
  const checked = document.querySelector('input[name="tier"]:checked');
  selectedTier = checked ? checked.value : 'Starter';

  document.querySelectorAll('.tier-option').forEach(opt => {
    const tier = opt.querySelector('input[name="tier"]').value;
    opt.querySelector('.tier-price').textContent = `$${price(currentTab, tier)}`;
  });

  const addOnSection = document.getElementById('add-ons-section');
  addOnSection.style.display = canAddOn() ? 'block' : 'none';
  if (!canAddOn()) isAddOnSelected = false;
  document.getElementById('fast-delivery-price').textContent = `+$${addOnPrice()}`;
  document.querySelector('.dropdown-item').classList.toggle('active', isAddOnSelected);

  renderFeatures();
  renderNote();
  const days = deliveryDays();
  document.getElementById('delivery-date').textContent = `${plural(days)} delivery — ${formatDate(days)}`;
  document.querySelector('.continue-button').textContent = `Total ($${total()})`;
}
function moveInk() {
  const ink = document.querySelector('.tab-ink');
  const active = document.querySelector('.tab.active');
  if (!ink || !active) return;
  ink.style.width = `${active.offsetWidth}px`;
  ink.style.transform = `translateX(${active.offsetLeft}px)`;
  ink.parentElement.classList.add('ink-ready');
}
function switchTab(tab) {
  if (!TABS[tab]) return;
  currentTab = tab;
  isAddOnSelected = false; // never carry the add-on across tabs
  document.querySelectorAll('.tab').forEach(t => {
    const on = t.dataset.tab === tab;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  moveInk();
  document.getElementById('tab-sub').textContent = `${TABS[tab].label} // ${TABS[tab].sub}`;
  updateTier();
}
function selectAddOn() {
  if (!canAddOn()) return;
  isAddOnSelected = !isAddOnSelected;
  updateTier();
}
// Until the order form exists, the total opens WhatsApp with the choice filled in.
function handleContinue() {
  const extra = isAddOnSelected && canAddOn() ? ` + fast delivery (+$${addOnPrice()})` : '';
  const msg = `Hi Eryc, I'm interested in ${TABS[currentTab].label}, ${selectedTier} tier${extra}. Total $${total()}. Can we discuss?`;
  window.open(`${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

// Events
new ResizeObserver(moveInk).observe(document.querySelector('.tab-container'));
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
document.querySelector('.dropdown-item').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectAddOn(); }
});

// Initialize
switchTab('Backbone');
