import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'specialties.json');
const INDEX_PATH = path.join(ROOT, 'index.html');
const STATES_DIR = path.join(ROOT, 'states');
const SITE_ORIGIN = 'https://elusive567.github.io/sourced-in-india';

const REGION_CLASS = {
  North: 'region-north',
  West: 'region-west',
  Central: 'region-central',
  East: 'region-east',
  South: 'region-south',
  Northeast: 'region-northeast',
};

const STORE_GENERIC_WORDS = new Set([
  'craft', 'crafts', 'art', 'heritage', 'traditional', 'handcrafted', 'handwoven',
  'natural', 'organic', 'wild', 'dried', 'pure', 'forest', 'tribal', 'indian',
  'india', 'authentic', 'handmade', 'artisan', 'classic', 'famous', 'original',
  'rare', 'fine', 'regional', 'hill', 'mountain', 'valley', 'native', 'indigenous',
]);

function buildStoreSearchKeyword(stateObj, specialty) {
  let cleaned = String(specialty?.name || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/['’]s\b/g, ' ')
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const stripPrefixes = [
    stateObj?.name || '',
    'Arunachal', 'Assam', 'Bengal', 'Bastar', 'Bihar', 'Chotanagpur', 'Deoghar',
    'Goan', 'Gujarati', 'Himachal', 'Himachali', 'Jharkhand', 'Kashmir', 'Kashmiri',
    'Kerala', 'Karnataka', 'Kumaon', 'Ladakhi', 'Manipuri', 'Meghalaya', 'Mizo',
    'Mizoram', 'Naga', 'Nagaland', 'Odia', 'Odisha', 'Punjabi', 'Rajasthani',
    'Santhali', 'Sikkimese', 'Sikkim', 'Surguja', 'Tamil', 'Telugu', 'Tripura',
    'Tripuri', 'Uttarakhand', 'Chhattisgarh', 'Maharashtra', 'Madhya', 'Uttar',
    'Andaman', 'Nicobar', 'Lakshadweep', 'Puducherry', 'Daman', 'Diu', 'Dadra',
    'Nagar', 'Haveli', 'Darjeeling',
  ]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  for (const prefix of stripPrefixes) {
    const re = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+`, 'i');
    cleaned = cleaned.replace(re, '').trim();
  }

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const meaningful = tokens.filter((t) => !STORE_GENERIC_WORDS.has(t.toLowerCase()));
  const picked = (meaningful.length >= 1 ? meaningful : tokens).slice(0, 2);
  if (picked.length > 0) return picked.join(' ');
  return String(specialty?.name || '').split(/\s+/).slice(0, 2).join(' ');
}

const STORE_BUILDERS = {
  gitagged: (q) => `https://www.gitagged.com/?s=${encodeURIComponent(q)}&post_type=product`,
  tribesindia: (q) => `https://tribesindia.com/search?keyword=${encodeURIComponent(q)}`,
  purbashree: (q) => `https://purbashree.com/index.php?route=product/search&search=${encodeURIComponent(q)}`,
  boyanika: (q) => `https://boyanika.com/shop/?s=${encodeURIComponent(q)}`,
  cooptex: (q) => `https://cooptex.com/catalogsearch/result/?q=${encodeURIComponent(q)}`,
  poompuhar: (q) => `https://poompuhar.com/products?search=${encodeURIComponent(q)}`,
  biswabangla: (q) => `https://artisans.org.in/?s=${encodeURIComponent(q)}`,
};

const NE_VETTED_STORES = [
  { name: 'Purbashree', buildUrl: STORE_BUILDERS.purbashree, cats: ['Textiles', 'Handicrafts', 'Jewelry', 'Tea'] },
  { name: 'Tribes India', buildUrl: STORE_BUILDERS.tribesindia, cats: ['Food', 'Spices', 'Coffee', 'Wellness'] },
];

const VETTED_STATE_STORES = {
  'west-bengal': [{ name: 'Biswa Bangla', buildUrl: STORE_BUILDERS.biswabangla }],
  odisha: [{ name: 'Boyanika', buildUrl: STORE_BUILDERS.boyanika, cats: ['Textiles'] }],
  'tamil-nadu': [
    { name: 'Co-optex', buildUrl: STORE_BUILDERS.cooptex, cats: ['Textiles'] },
    { name: 'Poompuhar', buildUrl: STORE_BUILDERS.poompuhar, cats: ['Handicrafts', 'Jewelry'] },
  ],
  karnataka: [{ name: 'Cauvery', url: 'https://www.cauveryhandicrafts.com/', cats: ['Handicrafts', 'Jewelry', 'Beauty'] }],
  rajasthan: [{ name: 'Rajasthali', url: 'https://rajasthalistore.com/', cats: ['Textiles', 'Handicrafts', 'Jewelry'] }],
  assam: NE_VETTED_STORES,
  'arunachal-pradesh': NE_VETTED_STORES,
  manipur: NE_VETTED_STORES,
  meghalaya: NE_VETTED_STORES,
  mizoram: NE_VETTED_STORES,
  nagaland: NE_VETTED_STORES,
  sikkim: NE_VETTED_STORES,
  tripura: NE_VETTED_STORES,
  jharkhand: [{ name: 'Tribes India', buildUrl: STORE_BUILDERS.tribesindia }],
  chhattisgarh: [{ name: 'Tribes India', buildUrl: STORE_BUILDERS.tribesindia }],
  'madhya-pradesh': [{ name: 'Tribes India', buildUrl: STORE_BUILDERS.tribesindia }],
  'andaman-nicobar': [{ name: 'Tribes India', buildUrl: STORE_BUILDERS.tribesindia }],
  'dadra-nagar-haveli-daman-diu': [{ name: 'Tribes India', buildUrl: STORE_BUILDERS.tribesindia }],
};

function getVettedStore(stateObj, specialty) {
  const keyword = buildStoreSearchKeyword(stateObj, specialty);
  const entries = VETTED_STATE_STORES[stateObj.id] || [];
  for (const entry of entries) {
    if (!entry.cats || entry.cats.includes(specialty.category)) {
      return {
        name: entry.name,
        url: entry.buildUrl ? entry.buildUrl(keyword) : entry.url,
      };
    }
  }
  if (specialty.giTagged) return { name: 'GiTAGGED', url: STORE_BUILDERS.gitagged(keyword) };
  return { name: 'Tribes India', url: STORE_BUILDERS.tribesindia(keyword) };
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStateHtml(stateObj, prevState, nextState, allStatesSorted) {
  const giCount = stateObj.specialties.filter((s) => s.giTagged).length;
  const nonGiCount = stateObj.specialties.length - giCount;
  const canonicalUrl = `${SITE_ORIGIN}/states/${stateObj.id}/`;
  const heroImage = stateObj.specialties.find((s) => s.imageUrl)?.imageUrl || '';
  const sampleNames = stateObj.specialties.slice(0, 4).map((s) => s.name).join(', ');
  const description = `Explore ${stateObj.specialties.length} authentic ${stateObj.name} specialties (${giCount} GI-tagged, ${nonGiCount} regional) including ${sampleNames}. Buying tips, prices, official emporiums, and Google Maps links.`;
  const regClass = REGION_CLASS[stateObj.region] || 'region-north';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${stateObj.name} — GI Crafts, Regional Specialties & Shopping Guide`,
    description,
    url: canonicalUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Sourced in India',
      url: `${SITE_ORIGIN}/`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: stateObj.specialties.length,
      itemListElement: stateObj.specialties.map((sp, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: sp.name,
        description: sp.description,
        image: sp.imageUrl || undefined,
      })),
    },
  };

  const producesHtml = (stateObj.produces || [])
    .map((p) => `<span class="produce-tag">${esc(p)}</span>`)
    .join('');

  const exportsHtml = (stateObj.exports || [])
    .map(
      (ex) => `<li class="export-item">
        <div class="export-item-top">
          <span class="export-item-name">${esc(ex.item)}</span>
          <span class="export-markets">${esc(ex.markets)}</span>
        </div>
        <p class="export-note">${esc(ex.note)}</p>
      </li>`
    )
    .join('');

  const cardsHtml = stateObj.specialties
    .map((sp) => {
      const vetted = getVettedStore(stateObj, sp);
      const mapPills = (sp.places || []).map((place) => {
        const shortName = place.name.split('(')[0].trim();
        return `<a href="${esc(place.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="shop-pill" title="${esc(place.name)} — Open in Google Maps">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>${esc(shortName)}</span>
        </a>`;
      });
      const vettedPill = `<a href="${esc(vetted.url)}" target="_blank" rel="noopener noreferrer" class="shop-pill shop-pill--vetted" title="Verified official emporium / co-op: ${esc(vetted.name)}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
        <span>${esc(vetted.name)} ↗</span>
      </a>`;
      const amazonPill =
        sp.popularOnline && sp.onlineQuery
          ? `<a href="https://www.amazon.in/s?k=${encodeURIComponent(sp.onlineQuery)}" target="_blank" rel="noopener noreferrer" class="shop-pill shop-pill--amazon" title="Search on Amazon.in"><span>Amazon ↗</span></a>`
          : '';

      const metaParts = [];
      if (sp.originCity) metaParts.push(`<span class="meta-city">${esc(sp.originCity)}</span>`);
      if (sp.priceRange) metaParts.push(`<span class="meta-price">${esc(sp.priceRange)}</span>`);
      if (sp.bestSeason && sp.bestSeason.toLowerCase() !== 'year-round') {
        metaParts.push(`<span class="meta-season">${esc(sp.bestSeason)}</span>`);
      }
      if (sp.exportHighlight) metaParts.push(`<span class="meta-export">Export</span>`);

      const imgSrc = sp.imageUrl?.startsWith('assets/') ? `../../${sp.imageUrl}` : sp.imageUrl || '';

      return `<article class="specialty-card">
        <div class="specialty-media">
          <img class="specialty-hero-img" src="${esc(imgSrc)}" alt="${esc(sp.imageAlt || `${sp.name} — ${stateObj.name}`)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
          <div class="media-overlay-top">
            <div class="media-badges-left">
              <span class="category-tag">${esc(sp.category)}</span>
              ${sp.giTagged ? '<span class="gi-badge" title="Geographical Indication (GI) Tagged">GI</span>' : ''}
            </div>
          </div>
        </div>
        <div class="specialty-body">
          <h2 class="specialty-name">${esc(sp.name)}</h2>
          ${metaParts.length ? `<div class="specialty-meta-line">${metaParts.join('<span class="meta-sep">·</span>')}</div>` : ''}
          <p class="specialty-description is-expanded">${esc(sp.description)}</p>
          ${sp.buyingTip ? `<details class="tip-toggle"><summary>Buying tip ▾</summary><p class="tip-toggle-body">${esc(sp.buyingTip)}</p></details>` : ''}
          <div class="places-strip">
            <span class="places-strip-label">Shop:</span>
            ${mapPills.join('')}
            ${vettedPill}
            ${amazonPill}
          </div>
        </div>
      </article>`;
    })
    .join('\n');

  const allLinks = allStatesSorted
    .map((s) => `<a href="../${esc(s.id)}/"${s.id === stateObj.id ? ' aria-current="page"' : ''}>${esc(s.name)}</a>`)
    .join('\n          ');

  const ogImage = heroImage || `${SITE_ORIGIN}/assets/og-card.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(stateObj.name)} GI Crafts, Regional Specialties &amp; Shopping Guide | Sourced in India</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonicalUrl)}">
  <meta property="og:site_name" content="Sourced in India">
  <meta property="og:title" content="${esc(stateObj.name)} — Sourced in India">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(stateObj.name)} — Sourced in India">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <meta name="theme-color" content="#18305E">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%2318305E' stroke='%23EA7548' stroke-width='2'/%3E%3Cpath d='M16 6L26 16L16 26L6 16Z' fill='%23EA7548'/%3E%3Ccircle cx='16' cy='16' r='3.5' fill='%23F7F4EC'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../../styles.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <header class="site-header">
    <div class="blockprint-rule" aria-hidden="true"></div>
    <div class="container header-inner">
      <a href="../../" class="brand-lockup" style="text-decoration:none;color:inherit;">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="32" height="32" rx="6" fill="#18305E" stroke="#EA7548" stroke-width="1.5"/>
            <path d="M18 7.5L28.5 18L18 28.5L7.5 18L18 7.5Z" fill="#EA7548"/>
            <path d="M18 12.2L23.8 18L18 23.8L12.2 18L18 12.2Z" stroke="#F7F4EC" stroke-width="1.4"/>
            <circle cx="18" cy="18" r="2" fill="#F7F4EC"/>
          </svg>
        </span>
        <div>
          <span class="brand-title">Sourced in India</span>
          <p class="brand-subtitle">Static Regional Shopping &amp; GI Heritage Guide</p>
        </div>
      </a>
      <div class="header-actions">
        <a href="../../?state=${esc(stateObj.id)}" class="seo-cta-btn">Explore on Interactive Map &rarr;</a>
      </div>
    </div>
  </header>

  <main class="container seo-main">
    <nav class="seo-breadcrumb" aria-label="Breadcrumb">
      <a href="../../">Sourced in India</a>
      <span aria-hidden="true">/</span>
      <span>${esc(stateObj.region)} India</span>
      <span aria-hidden="true">/</span>
      <strong style="color:var(--ink);">${esc(stateObj.name)}</strong>
    </nav>

    <section class="seo-page-hero ${regClass}">
      <div class="seo-hero-top">
        <div>
          <div class="state-eyebrow-row">
            <span class="state-eyebrow">${esc(stateObj.region)} India</span>
            <span class="state-type-pill">${esc(stateObj.type)} · Capital: ${esc(stateObj.capital)}</span>
          </div>
          <h1 class="state-name">${esc(stateObj.name)}</h1>
          <p class="state-tagline">${esc(stateObj.tagline)}</p>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.55rem;">
          <span class="state-stats-badge">${giCount} GI-tagged · ${nonGiCount} non-GI regional</span>
          <a href="../../?state=${esc(stateObj.id)}" class="seo-cta-btn">Open Interactive Map &amp; List &rarr;</a>
        </div>
      </div>
    </section>

    <section class="dossier-card" aria-label="Produces and exports">
      <div class="dossier-grid">
        <div>
          <h2 class="dossier-col-title">What ${esc(stateObj.name)} Produces</h2>
          <div class="produce-tags">${producesHtml}</div>
        </div>
        <div>
          <h2 class="dossier-col-title">Key Global Exports</h2>
          <ul class="exports-list">${exportsHtml}</ul>
        </div>
      </div>
      <div class="hubs-strip">
        <span class="hubs-label">Famous Craft &amp; Trade Hubs:</span>
        <span>${esc((stateObj.craftHubs || []).join(' · '))}</span>
      </div>
    </section>

    <section class="seo-card-grid" aria-label="${esc(stateObj.name)} specialties">
      ${cardsHtml}
    </section>

    <nav class="seo-state-nav" aria-label="Previous and next state guides">
      <a href="../${esc(prevState.id)}/" class="seo-nav-link">&larr; ${esc(prevState.name)}</a>
      <a href="../../" class="seo-nav-link">All-India Interactive Map</a>
      <a href="../${esc(nextState.id)}/" class="seo-nav-link">${esc(nextState.name)} &rarr;</a>
    </nav>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <p class="footer-note"><strong>Sourced in India</strong> &mdash; Independent atlas of India&rsquo;s GI heritage, regional specialties, exports, and artisan cooperatives.</p>
      <details class="footer-state-directory" open>
        <summary>All 36 State &amp; UT Guides</summary>
        <nav class="footer-state-links" aria-label="All 36 state and union territory guides">
          ${allLinks}
        </nav>
      </details>
    </div>
  </footer>
</body>
</html>
`;
}

function main() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));

  fs.mkdirSync(STATES_DIR, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);

  for (let i = 0; i < sorted.length; i++) {
    const st = sorted[i];
    const prev = sorted[(i - 1 + sorted.length) % sorted.length];
    const next = sorted[(i + 1) % sorted.length];
    const dir = path.join(STATES_DIR, st.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), buildStateHtml(st, prev, next, sorted), 'utf8');
  }

  // Write sitemap.xml
  const urls = [
    `  <url><loc>${SITE_ORIGIN}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>`,
    ...sorted.map(
      (s) =>
        `  <url><loc>${SITE_ORIGIN}/states/${s.id}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>`
    ),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');

  // Write robots.txt
  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots, 'utf8');

  // Inject static links into index.html footer
  let indexHtml = fs.readFileSync(INDEX_PATH, 'utf8');
  const linkBlock = sorted
    .map((s) => `          <a href="./states/${esc(s.id)}/">${esc(s.name)}</a>`)
    .join('\n');
  const markerRe = /<!-- SEO_STATE_LINKS_START -->[\s\S]*?<!-- SEO_STATE_LINKS_END -->/;
  if (!markerRe.test(indexHtml)) {
    throw new Error('Missing SEO_STATE_LINKS markers in index.html');
  }
  indexHtml = indexHtml.replace(
    markerRe,
    `<!-- SEO_STATE_LINKS_START -->\n${linkBlock}\n          <!-- SEO_STATE_LINKS_END -->`
  );
  fs.writeFileSync(INDEX_PATH, indexHtml, 'utf8');

  console.log(`Generated ${sorted.length} static SEO state pages, sitemap.xml, robots.txt, and updated index.html footer links.`);
}

main();
