// SEO Service Tier Selector — 3E structure (Engineer: fixes on an existing site)
// Tabs: Backbone (technical) · Message (on-page) · Performance (CWV) · Local
// Items marked * apply to WordPress sites only.

const TABS = {
  Backbone:    { label: 'Technical SEO',   sub: 'Google can access it' },
  Message:     { label: 'On-page SEO',     sub: 'Google understands it' },
  Performance: { label: 'Performance SEO', sub: 'Users enjoy it' },
  Local:       { label: 'Local SEO',       sub: 'Nearby customers find it' }
};

// Items: a string = included (check mark); { text, sub } = included, with a detail line under it;
// { text, value } = a row with a value on the right.
const features = {
  Backbone: {
    Starter: [
      { text: 'Delivery time', value: '2 days', days: 2 },
      { text: 'Technical SEO audit', sub: 'crawl, render, index' },
      'Image compression'
    ],
    Standard: [
      { text: 'Delivery time', value: '3 days', days: 3 },
      { text: 'Technical SEO audit', sub: 'crawl, render, index' },
      'Image compression',
      'XML sitemap',
      'Robots.txt',
      'HTTPS check',
      'Indexing fixes'
    ],
    Advanced: [
      { text: 'Delivery time', value: '5 days', days: 5 },
      { text: 'Technical SEO audit', sub: 'crawl, render, index' },
      'Image compression',
      'XML sitemap',
      'Robots.txt',
      'HTTPS check',
      'Index optimization',
      { text: 'Penalty diagnosis', sub: 'plus reconsideration request' }
    ]
  },
  Message: {
    Starter: [
      { text: 'Delivery time', value: '2 days', days: 2 },
      { text: 'Pages optimized', value: '1' },
      { text: 'Keywords researched', value: '3' },
      'Title & meta description',
      'H1–H3 structure',
      'Image alt text'
    ],
    Standard: [
      { text: 'Delivery time', value: '5 days', days: 5 },
      { text: 'Pages optimized', value: '6' },
      { text: 'Keywords researched', value: '6' },
      'Title & meta description',
      'H1–H3 structure',
      'Image alt text',
      'Page audit',
      { text: 'Basic schema', sub: 'Organization / LocalBusiness' }
    ],
    Advanced: [
      { text: 'Delivery time', value: '8 days', days: 8 },
      { text: 'Pages optimized', value: '12' },
      { text: 'Keywords researched', value: '20' },
      'Title & meta description',
      'H1–H3 structure',
      'Image alt text',
      'Page audit',
      { text: 'Entity schema', sub: '@graph, sameAs' },
      'Internal linking'
    ]
  },
  Performance: {
    Starter: [
      { text: 'Delivery time', value: '3 days', days: 3 },
      { text: 'Pages covered', value: 'Homepage' },
      { text: 'Revisions', value: '1' },
      'Image resizing',
      'Browser caching',
      'Minification'
    ],
    Standard: [
      { text: 'Delivery time', value: '7 days', days: 7 },
      { text: 'Pages covered', value: 'Up to 5' },
      { text: 'Revisions', value: '2' },
      'Image resizing',
      'Browser caching',
      'Minification',
      'Software version upgrade*',
      'Database optimization*'
    ],
    Advanced: [
      { text: 'Delivery time', value: '10 days', days: 10 },
      { text: 'Pages covered', value: 'Full site' },
      { text: 'Revisions', value: '3' },
      'Image resizing',
      'Browser caching',
      'Minification',
      'Software version upgrade*',
      'Database optimization*',
      { text: 'PageSpeed report', sub: 'before & after' }
    ]
  },
  Local: {
    Starter: [
      { text: 'Delivery time', value: '2 days', days: 2 },
      'Google Business Profile audit',
      'NAP consistency check'
    ],
    Standard: [
      { text: 'Delivery time', value: '4 days', days: 4 },
      { text: 'Local citations', value: '5' },
      'Google Business Profile audit',
      'NAP consistency check',
      { text: 'Profile optimization', sub: 'categories, services, photos' },
      'LocalBusiness schema'
    ],
    Advanced: [
      { text: 'Delivery time', value: '7 days', days: 7 },
      { text: 'Local citations', value: '15' },
      'Google Business Profile audit',
      'NAP consistency check',
      { text: 'Profile optimization', sub: 'categories, services, photos' },
      'LocalBusiness schema',
      'Location page optimization',
      'Review request system'
    ]
  }
};

const prices = {
  Backbone:    { Starter: 49, Standard: 149, Advanced: 249 },
  Message:     { Starter: 49, Standard: 199, Advanced: 449 },
  Performance: { Starter: 40, Standard: 80,  Advanced: 150 },
  Local:       { Starter: 49, Standard: 149, Advanced: 249 } // placeholder: set your Local prices
};

// Fast delivery add-on (one day sooner). 0 = not offered on that tab.
const addOnPrices = {
  Backbone:    { Starter: 20, Standard: 40, Advanced: 50 },
  Message:     { Starter: 0,  Standard: 0,  Advanced: 0 },
  Performance: { Starter: 0,  Standard: 0,  Advanced: 0 },
  Local:       { Starter: 0,  Standard: 0,  Advanced: 0 }
};

const notes = {
  Backbone: '',
  Message: '',
  Performance: '* WordPress sites only. On a locked platform like Google Sites, see GEO Full Deploy.',
  Local: 'Map rankings depend on where the searcher is. No position is guaranteed.'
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

function formatDate(daysToAdd) {
  const d = new Date();
  d.setDate(d.getDate() + daysToAdd);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function addOnPrice() {
  return addOnPrices[currentTab][selectedTier] || 0;
}

function hasAddOn() {
  return addOnPrice() > 0;
}

function total() {
  return prices[currentTab][selectedTier] + (isAddOnSelected && hasAddOn() ? addOnPrice() : 0);
}

function renderFeatures() {
  const list = document.getElementById('features');
  list.innerHTML = features[currentTab][selectedTier].map(f => {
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

function renderDelivery() {
  const base = features[currentTab][selectedTier][0].days;
  const days = isAddOnSelected && hasAddOn() ? base - 1 : base;
  document.getElementById('delivery-date').textContent =
    `${days} day${days === 1 ? '' : 's'} delivery — ${formatDate(days)}`;
}

function renderNote() {
  const el = document.getElementById('tier-note');
  if (!el) return;
  el.textContent = notes[currentTab];
  el.hidden = !notes[currentTab];
}

// Main
function updateTier() {
  const checked = document.querySelector('input[name="tier"]:checked');
  selectedTier = checked ? checked.value : 'Starter';

  document.querySelectorAll('.tier-option').forEach(opt => {
    const tier = opt.querySelector('input[name="tier"]').value;
    opt.querySelector('.tier-price').textContent = `$${prices[currentTab][tier]}`;
  });

  const addOnSection = document.getElementById('add-ons-section');
  addOnSection.style.display = hasAddOn() ? 'block' : 'none';
  if (hasAddOn()) {
    document.getElementById('fast-delivery-price').textContent = `+$${addOnPrice()}`;
  } else if (isAddOnSelected) {
    isAddOnSelected = false;
  }
  document.querySelector('.dropdown-item').classList.toggle('active', isAddOnSelected);

  renderFeatures();
  renderNote();
  renderDelivery();
  document.querySelector('.continue-button').textContent = `Total ($${total()})`;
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
  if (!hasAddOn()) return;
  isAddOnSelected = !isAddOnSelected;
  updateTier();
}

// Until the order form exists, the total opens WhatsApp with the choice filled in.
function handleContinue() {
  const extra = isAddOnSelected && hasAddOn() ? ` + fast delivery (+$${addOnPrice()})` : '';
  const msg = `Hi Eryc, I'm interested in ${TABS[currentTab].label}, ${selectedTier} tier${extra}. Total $${total()}. Can we discuss?`;
  window.open(`${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

// Sliding underline under the active tab
function moveInk() {
  const ink = document.querySelector('.tab-ink');
  const active = document.querySelector('.tab.active');
  if (!ink || !active) return;
  ink.style.width = `${active.offsetWidth}px`;
  ink.style.transform = `translateX(${active.offsetLeft}px)`;
  ink.parentElement.classList.add('ink-ready');
}

// Events
new ResizeObserver(moveInk).observe(document.querySelector('.tab-container'));
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
document.querySelector('.dropdown-item').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectAddOn(); }
});

// Initialize
switchTab('Backbone');
