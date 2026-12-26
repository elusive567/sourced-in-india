(() => {
  'use strict';

  const STORAGE_KEY = 'sourcedInIndiaList';
  const EXPLORED_KEY = 'sourcedInIndiaExplored';
  const DATA_URL = './data/specialties.json';
  const MAP_URL = './data/india-map.json';

  const REGIONS = ['North', 'West', 'Central', 'East', 'South', 'Northeast'];
  const CATEGORIES = [
    'Textiles',
    'Handicrafts',
    'Spices',
    'Food',
    'Tea',
    'Coffee',
    'Jewelry',
    'Beauty',
    'Wellness',
  ];

  const TRAILS = [
    {
      id: 'silk-route',
      label: 'Silk Route',
      desc: 'Handloom mulberry, tussar, muga, eri & double-ikat silk traditions across India.',
    },
    {
      id: 'spice-tea',
      label: 'Spice & Tea Trail',
      desc: 'Single-estate teas, Arabica coffees, heirloom chilies, saffron, cardamom & pepper.',
    },
    {
      id: 'global-exports',
      label: 'Global Export Icons',
      desc: 'Craft, agricultural & artisanal treasures shipped from India to global markets.',
    },
    {
      id: 'block-dye',
      label: 'Block Prints & Dyes',
      desc: 'Natural indigo, madder, resist-dyed ikats, batik, Kalamkari & hand-carved blocks.',
    },
    {
      id: 'metal-stone',
      label: 'Metal, Stone & Clay',
      desc: 'Lost-wax bronzes, filigree, brassware, Bidri, marble inlay & studio ceramics.',
    },
    {
      id: 'travel-gifts',
      label: 'Travel Gifts (< ₹1,500)',
      desc: 'Packable, authentic artisan keepsakes and pantry favorites for your suitcase.',
    },
    {
      id: 'amazon-bestsellers',
      label: 'Online & Amazon Picks',
      desc: 'Regional GI crafts, spices, teas, snacks & wellness picks widely bought online across India.',
    },
    {
      id: 'small-town-gems',
      label: 'Small-Town Gems',
      desc: 'Hidden GI & regional treasures made in India’s smaller towns, talukas & artisan villages.',
    },
  ];

  const REGION_META = {
    North: { className: 'region-north', dotColor: '#60A5FA', fill: '#21426B' },
    West: { className: 'region-west', dotColor: '#F07A54', fill: '#6B3124' },
    Central: { className: 'region-central', dotColor: '#F4C152', fill: '#634B1A' },
    East: { className: 'region-east', dotColor: '#F472A8', fill: '#662642' },
    South: { className: 'region-south', dotColor: '#34D399', fill: '#1D523E' },
    Northeast: { className: 'region-northeast', dotColor: '#B78BFA', fill: '#462C6E' },
  };

  const CHORO_COLORS = ['#1F2630', '#4A3126', '#7A3E27', '#B54F2D', '#E26D45'];

  const POPULAR_SPECIALTIES = [
    'Sea Buckthorn',
    'Erode Turmeric',
    'Lakadong Turmeric',
    'Pashmina',
    'Saffron',
    'Banarasi Silk',
    'Blue Pottery',
    'Makhana',
    'Sojat Mehndi',
    'Darjeeling Tea',
    'Muga Silk',
    'Kadalai Mittai',
    'A2 Bilona',
    'Sharbati Wheat',
  ];

  const POPULAR_EXPORTS = [
    'Turmeric',
    'Diamonds',
    'Coffee',
    'Tea',
    'Basmati Rice',
    'Seafood',
    'Spices',
    'Leather',
    'Silk',
    'Sandalwood',
    'Pharmaceuticals',
    'Carpets',
  ];

  const SYNONYM_GROUPS = [
    ['chilli', 'chili', 'chillies', 'chilies', 'mirch', 'mircha', 'mirchi'],
    ['jewellery', 'jewelry', 'ornament', 'ornaments'],
    ['saree', 'sarees', 'sari', 'saris'],
    ['turmeric', 'haldi', 'haladi'],
    ['cardamom', 'elaichi', 'elachi'],
    ['saffron', 'zafran'],
    ['tea', 'chai'],
    ['coffee', 'kaapi', 'kapi'],
    ['peda', 'pera', 'pedha'],
    ['churpi', 'chhurpi'],
    ['gamosa', 'gamusa'],
    ['pashmina', 'cashmere'],
    ['litchi', 'lychee'],
    ['cashew', 'kaju'],
    ['jaggery', 'gur', 'jaggary'],
    ['mehndi', 'mehendi', 'henna'],
    ['attar', 'ittar'],
    ['kanchipuram', 'kanjeevaram', 'kanjivaram'],
    ['cinnamon', 'dalchini'],
    ['ginger', 'adrak'],
    ['honey', 'shahad'],
    ['mango', 'mangoes', 'aam'],
    ['orange', 'oranges', 'mandarin', 'tangerine'],
    ['lemon', 'lemons', 'lime', 'nimbu'],
    ['woolen', 'woollen', 'wool'],
    ['color', 'colour', 'colors', 'colours'],
    ['flavor', 'flavour'],
    ['pottery', 'ceramic', 'ceramics', 'terracotta', 'earthenware'],
    ['carpet', 'carpets', 'rug', 'rugs', 'dhurrie', 'durrie'],
    ['shawl', 'shawls', 'stole', 'stoles'],
    ['bamboo', 'cane', 'rattan'],
    ['pepper', 'peppercorn', 'peppercorns'],
  ];

  // One-way aliases avoid false positives from homonyms (e.g. "saffron" != "Gir Kesar Mango")
  const ONE_WAY_SYNONYMS = {
    kesar: ['saffron', 'zafran'],
  };

  function normalizeSearchText(str) {
    return String(str ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function simpleSingular(token) {
    if (token.length <= 3) return token;
    if (token.endsWith('ies') && token.length > 4) return `${token.slice(0, -3)}y`;
    if (/(ches|shes|xes|ses|oes)$/.test(token) && token.length > 4) return token.slice(0, -2);
    if (token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
    return token;
  }

  const SYNONYM_LOOKUP = new Map();
  for (const group of SYNONYM_GROUPS) {
    const normalizedGroup = group.map(normalizeSearchText);
    for (const term of normalizedGroup) {
      if (!SYNONYM_LOOKUP.has(term)) SYNONYM_LOOKUP.set(term, new Set());
      const set = SYNONYM_LOOKUP.get(term);
      for (const member of normalizedGroup) set.add(member);
    }
  }

  function expandTokenVariants(rawToken) {
    const token = normalizeSearchText(rawToken);
    const variants = new Set();
    if (!token) return variants;
    variants.add(token);
    const sing = simpleSingular(token);
    variants.add(sing);
    const groupA = SYNONYM_LOOKUP.get(token);
    if (groupA) for (const m of groupA) variants.add(m);
    const groupB = SYNONYM_LOOKUP.get(sing);
    if (groupB) for (const m of groupB) variants.add(m);
    const oneWayA = ONE_WAY_SYNONYMS[token];
    if (oneWayA) for (const m of oneWayA) variants.add(m);
    const oneWayB = ONE_WAY_SYNONYMS[sing];
    if (oneWayB) for (const m of oneWayB) variants.add(m);
    return variants;
  }

  function parseQueryTokens(rawQuery) {
    const normalized = normalizeSearchText(rawQuery);
    if (!normalized) return [];
    const rawTokens = normalized.split(' ').filter(Boolean);
    return rawTokens.map((token) => ({
      token,
      variants: Array.from(expandTokenVariants(token)),
    }));
  }

  function variantMatchesText(normalizedText, variant) {
    if (!variant) return false;
    if (variant.length <= 2) {
      return new RegExp(`(?:^| )${variant}(?: |$)`).test(normalizedText);
    }
    if (variant.length <= 6 || ['chilli', 'chili', 'chillies', 'chilies', 'mirch', 'mircha', 'mirchi', 'saree', 'sarees', 'sari', 'saris', 'naga'].includes(variant)) {
      return new RegExp(`(?:^| )${variant}(?:s|es)?(?: |$)`).test(normalizedText);
    }
    return new RegExp(`(?:^| )${variant}`).test(normalizedText);
  }

  function textMatchesTokens(normalizedText, parsedTokens) {
    if (!parsedTokens.length) return true;
    return parsedTokens.every(({ variants }) =>
      variants.some((v) => variantMatchesText(normalizedText, v))
    );
  }

  const AUTHENTICITY_TESTS = [
    {
      label: 'GI-Tagged Textile Test',
      title: 'Kashmiri Pashmina & Kani',
      body: 'True GI Pashmina is hand-spun from Changthangi goat undercoat (12–16 microns). Skip the bogus "ring test" — instead check the GI micro-label hologram, look for slight hand-spun weave irregularities, and confirm it feels warm immediately without synthetic sheen.',
    },
    {
      label: 'Burn & Zari Check',
      title: 'Pure Silk (Kanchipuram, Banarasi, Paithani)',
      body: 'Request a loose weft thread: pure silk burns slowly with a smell like burnt hair and leaves soft crushable black ash, while polyester melts into a hard plastic bead. Look for the Silk Mark India hologram tag on high-value sarees.',
    },
    {
      label: 'Cold Water Test',
      title: 'Pampore Mongra Saffron',
      body: 'Drop 2–3 crimson threads into lukewarm water or milk. Authentic Mongra saffron releases a golden-yellow hue gradually over 10–15 minutes while keeping its red strands intact; dyed corn silk bleeds bright red instantly and turns white.',
    },
    {
      label: 'Color & Curcumin Check',
      title: 'Heirloom Turmeric (Erode, Sangli, Lakadong)',
      body: 'Pure whole-finger turmeric feels hard and snaps cleanly with a sharp earthy aroma and deep orange-gold interior. A pinch in warm water settles cleanly at the bottom without leaving fluorescent yellow streaks or chalky floaters.',
    },
    {
      label: 'Reverse-Side Inspection',
      title: 'Hand Block Prints (Bagru, Sanganer, Ajrakh)',
      body: 'Flip the fabric over: hand-carved wooden blocks press ink through the weave with subtle overlaps, tiny alignment shifts, and natural dye depth. Digital or screen prints look razor-uniform on the front and stark white on the back.',
    },
    {
      label: 'Selvedge & Weft Check',
      title: 'Handloom & Double Ikat (Patola, Sambalpuri)',
      body: 'True handloom sarees show minor weave variation, uneven knot ends, and rich bleed on both sides (especially double-ikat Patola). Always inspect for the Handloom Mark woven label or buy from certified weaver cooperatives.',
    },
    {
      label: 'Scratch & Weight Check',
      title: 'Silver, Pearls & Makrana Marble',
      body: 'For real freshwater/Hyderabadi pearls, lightly rub two pearls together — genuine nacre feels slightly gritty, never plastic-smooth. For Agra Pietra Dura, check that semi-precious inlay edges sit completely flush inside translucent marble.',
    },
    {
      label: 'Smart Shopping Tip',
      title: 'Bazaar Haggling & Commission Traps',
      body: 'Negotiate politely in open street bazaars (never haggle at fixed-price government emporiums or artisan co-ops). Decline rickshaw/taxi drivers who offer “must-see” craft stops — they earn steep commissions. Walk away calmly from suspiciously cheap “₹500 pashminas,” and favor rolled paintings or grass crafts for lightweight travel.',
    },
  ];

  const OFFICIAL_SEALS = [
    {
      label: 'Origin Guarantee',
      title: 'GI Tag (Geographical Indication)',
      body: 'Protected by India’s Ministry of Commerce — certifies a craft, weave, spice, or food comes from its historic region and traditional method.',
    },
    {
      label: 'Purity Seal',
      title: 'Silk Mark India',
      body: 'Issued by the Central Silk Board to verify 100% pure natural silk (mulberry, tussar, muga, or eri) with a traceable hologram number.',
    },
    {
      label: 'Loom Guarantee',
      title: 'Handloom Mark',
      body: 'Certifies a textile was woven on a handloom rather than a factory powerloom, protecting rural weaver livelihoods.',
    },
    {
      label: 'Artisan Label',
      title: 'Craftmark (AIACA)',
      body: 'Verifies authentic handmade Indian crafts produced by artisan enterprises meeting fair-trade and ethical quality standards.',
    },
  ];

  const EMPORIUMS = [
    { name: 'Rajasthali', stateId: 'rajasthan', stateLabel: 'Rajasthan', storeUrl: 'https://rajasthalistore.com/' },
    { name: 'Garvi Gurjari', stateId: 'gujarat', stateLabel: 'Gujarat (State Emporium)' },
    { name: 'Cauvery', stateId: 'karnataka', stateLabel: 'Karnataka', storeUrl: 'https://www.cauveryhandicrafts.com/' },
    { name: 'Poompuhar', stateId: 'tamil-nadu', stateLabel: 'Tamil Nadu', storeUrl: 'https://poompuhar.com/' },
    { name: 'Co-optex', stateId: 'tamil-nadu', stateLabel: 'Tamil Nadu Handloom', storeUrl: 'https://cooptex.com/' },
    { name: 'Biswa Bangla', stateId: 'west-bengal', stateLabel: 'West Bengal', storeUrl: 'https://artisans.org.in/' },
    { name: 'Boyanika', stateId: 'odisha', stateLabel: 'Odisha', storeUrl: 'https://boyanika.com/' },
    { name: 'Purbashree (NEHHDC)', stateId: 'assam', stateLabel: 'Northeast India', storeUrl: 'https://purbashree.com/' },
    { name: 'GiTAGGED', stateId: 'karnataka', stateLabel: 'Pan-India GI Portal', storeUrl: 'https://www.gitagged.com/' },
    { name: 'Lepakshi', stateId: 'andhra-pradesh', stateLabel: 'Andhra Pradesh' },
    { name: 'Kairali', stateId: 'kerala', stateLabel: 'Kerala' },
    { name: 'Mrignayani', stateId: 'madhya-pradesh', stateLabel: 'Madhya Pradesh' },
    { name: 'Jharcraft', stateId: 'jharkhand', stateLabel: 'Jharkhand' },
    { name: 'Tribes India', stateId: 'chhattisgarh', stateLabel: 'Pan-India Tribal Co-op', storeUrl: 'https://tribesindia.com/' },
    { name: 'Central Cottage Industries Emporium', stateId: 'delhi', stateLabel: 'Delhi' },
  ];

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
    if (specialty.giTagged) {
      return { name: 'GiTAGGED', url: STORE_BUILDERS.gitagged(keyword) };
    }
    return { name: 'Tribes India', url: STORE_BUILDERS.tribesindia(keyword) };
  }

  const SEASONS_CALENDAR = [
    {
      heading: 'Winter (Dec – Feb)',
      summary: 'Peak craft-fair season across India plus fresh frost teas, date-palm jaggery, and citrus harvests.',
      pills: [
        { label: 'Surajkund Mela', query: 'Haryana' },
        { label: 'Hornbill Festival', query: 'Nagaland' },
        { label: 'Rann Utsav', query: 'Kutch' },
        { label: 'Nolen Gur', query: 'Nolen Gur' },
        { label: 'Nilgiri Frost Tea', query: 'Frost Tea' },
        { label: 'Nagpur Mandarin', query: 'Orange' },
        { label: 'Kala Zeera & Saffron', query: 'Saffron' },
      ],
    },
    {
      heading: 'Spring – Summer (Mar – Jun)',
      summary: 'First-flush Himalayan teas, GI-tagged mango orchards, litchi harvests, and fresh rosewater distillation.',
      pills: [
        { label: 'Darjeeling First Flush', query: 'Darjeeling' },
        { label: 'Kangra Spring Tea', query: 'Kangra' },
        { label: 'Alphonso Mango', query: 'Alphonso' },
        { label: 'Gir Kesar Mango', query: 'Kesar' },
        { label: 'Shahi Litchi', query: 'Litchi' },
        { label: 'Pushkar Rose Water', query: 'Rose Water' },
        { label: 'Erode & Sangli Turmeric', query: 'Turmeric' },
      ],
    },
    {
      heading: 'Monsoon – Autumn (Jul – Nov)',
      summary: 'High-altitude berry & spice harvests, Diwali/festive loom runs, and iconic saffron & cardamom picks.',
      pills: [
        { label: 'Sea Buckthorn (Chharma)', query: 'Sea Buckthorn' },
        { label: 'Pampore Saffron Harvest', query: 'Pampore' },
        { label: 'Lakadong Turmeric', query: 'Lakadong' },
        { label: 'Kinnauri Apples', query: 'Apple' },
        { label: 'Alleppey Cardamom', query: 'Cardamom' },
        { label: 'Sonajhuri Haat', query: 'Shantiniketan' },
        { label: 'Assam Second Flush', query: 'Assam' },
      ],
    },
  ];

  const CUSTOMS_OK = [
    { name: 'Handloom textiles & carpets:', detail: 'Legal to export in personal baggage; retain receipts for high-value silk or wool.' },
    { name: 'Sealed spices, teas & coffee:', detail: 'Vacuum-sealed, commercially labeled packs clear most customs smoothly (note: Australia/NZ require declaration).' },
    { name: 'Contemporary jewelry & handicrafts:', detail: 'Modern brass, Bidri, blue pottery, silver, and stone crafts are freely exportable with standard invoices.' },
    { name: 'Ayurvedic oils & cosmetics:', detail: 'Keep under 100 ml in carry-on; pack larger bottles inside zip-locks in checked luggage.' },
  ];

  const CUSTOMS_RESTRICTED = [
    { name: 'Antiques over 100 years old:', detail: 'Strictly illegal to export without Archaeological Survey of India (ASI) clearance.' },
    { name: 'Raw coral, sea shells & tortoiseshell:', detail: 'Protected under India’s Wildlife Protection Act — heavy penalties at airports.' },
    { name: 'Unlicensed sandalwood logs/chips:', detail: 'Raw timber is restricted; buy only finished government-certified soaps, carvings, or oil with bills.' },
    { name: 'Wild agarwood (oud) & ivory:', detail: 'CITES-protected. Verify legal plantation certificates for agarwood oil; never buy ivory or wildlife products.' },
  ];

  const PACKING_TIPS = [
    'Wrap terracotta, blue pottery, and glass inside thick handloom scarves inside a hard-shell checked bag.',
    'Double-bag pickles, ghee, Chamba Chukh, and honey in heavy zip-locks taped over the lid to prevent altitude leaks.',
    'Declare whole seeds, honey, or dried fruit honestly on arrival customs forms to avoid fines.',
    'Always ask cooperative emporiums for GST invoices — they double as authenticity proof for customs.',
  ];

  const state = {
    statesData: [],
    mapData: null,
    selectedStateId: 'rajasthan',
    searchScopeStateId: null,
    matchingStateIds: [],
    viewMode: 'geo', // 'geo' | 'tile' | 'list'
    mapLens: 'region', // 'region' | 'gi-density'
    stateTab: 'all', // 'all' | 'gi' | 'non-gi' | 'export' | 'online'
    budget: 'all', // 'all' | 'under-500' | 'under-2000' | 'luxury'
    sortBy: 'featured', // 'featured' | 'price-asc' | 'price-desc' | 'gi-first'
    zoomLevel: 1,
    filters: {
      query: '',
      region: 'All',
      category: 'All',
      giOnly: false,
      trail: null,
    },
    showAllInSelectedState: false,
    shoppingList: [],
    exploredIds: new Set(['rajasthan']),
    drawerOpen: false,
    guideOpen: false,
    lightboxOpen: false,
    guideTab: 'authenticity',
    suggestionsOpen: false,
    suggestionIndex: -1,
    suggestionActions: [],
    toastTimer: null,
    copyTimer: null,
    lastFocusedElement: null,
  };

  const el = {
    catalogStats: document.getElementById('catalogStats'),
    exploredBadgeText: document.getElementById('exploredBadgeText'),
    openGuideBtn: document.getElementById('openGuideBtn'),
    openDrawerBtn: document.getElementById('openDrawerBtn'),
    shoppingCountBadge: document.getElementById('shoppingCountBadge'),
    searchFieldWrapper: document.getElementById('searchFieldWrapper'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    searchSuggestions: document.getElementById('searchSuggestions'),
    filterSummary: document.getElementById('filterSummary'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    regionFilters: document.getElementById('regionFilters'),
    categoryFilters: document.getElementById('categoryFilters'),
    giOnlyToggle: document.getElementById('giOnlyToggle'),
    trailSelect: document.getElementById('trailSelect'),
    trailBanner: document.getElementById('trailBanner'),
    trailBannerTitle: document.getElementById('trailBannerTitle'),
    trailBannerDesc: document.getElementById('trailBannerDesc'),
    clearTrailBtn: document.getElementById('clearTrailBtn'),
    loadError: document.getElementById('loadError'),
    mobileQuickBar: document.getElementById('mobileQuickBar'),
    mobileStateSelect: document.getElementById('mobileStateSelect'),
    mobileJumpBtn: document.getElementById('mobileJumpBtn'),
    workspace: document.getElementById('workspace'),
    explorerHint: document.getElementById('explorerHint'),
    surpriseBtn: document.getElementById('surpriseBtn'),
    viewGeoBtn: document.getElementById('viewGeoBtn'),
    viewTileBtn: document.getElementById('viewTileBtn'),
    viewListBtn: document.getElementById('viewListBtn'),
    lensToggle: document.getElementById('lensToggle'),
    geoMapView: document.getElementById('geoMapView'),
    geoMapFrame: document.getElementById('geoMapFrame'),
    indiaSvgMap: document.getElementById('indiaSvgMap'),
    mapTooltip: document.getElementById('mapTooltip'),
    geoLegend: document.getElementById('geoLegend'),
    zoomInBtn: document.getElementById('zoomInBtn'),
    zoomOutBtn: document.getElementById('zoomOutBtn'),
    zoomResetBtn: document.getElementById('zoomResetBtn'),
    tileMapView: document.getElementById('tileMapView'),
    tileMap: document.getElementById('tileMap'),
    tileLegend: document.getElementById('tileLegend'),
    listView: document.getElementById('listView'),
    stateList: document.getElementById('stateList'),
    detailPanel: document.getElementById('detailPanel'),
    matchStrip: document.getElementById('matchStrip'),
    matchStripLabel: document.getElementById('matchStripLabel'),
    matchStateSelect: document.getElementById('matchStateSelect'),
    matchPrevBtn: document.getElementById('matchPrevBtn'),
    matchNextBtn: document.getElementById('matchNextBtn'),
    stateDetail: document.getElementById('stateDetail'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    shoppingDrawer: document.getElementById('shoppingDrawer'),
    closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    drawerStats: document.getElementById('drawerStats'),
    drawerBody: document.getElementById('drawerBody'),
    drawerBudget: document.getElementById('drawerBudget'),
    drawerBudgetValue: document.getElementById('drawerBudgetValue'),
    copyChecklistBtn: document.getElementById('copyChecklistBtn'),
    copyChecklistLabel: document.getElementById('copyChecklistLabel'),
    whatsappChecklistBtn: document.getElementById('whatsappChecklistBtn'),
    clearCheckedBtn: document.getElementById('clearCheckedBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    guideBackdrop: document.getElementById('guideBackdrop'),
    guideModal: document.getElementById('guideModal'),
    closeGuideBtn: document.getElementById('closeGuideBtn'),
    guideBody: document.getElementById('guideBody'),
    lightboxBackdrop: document.getElementById('lightboxBackdrop'),
    photoLightbox: document.getElementById('photoLightbox'),
    closeLightboxBtn: document.getElementById('closeLightboxBtn'),
    lightboxImg: document.getElementById('lightboxImg'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxMeta: document.getElementById('lightboxMeta'),
    toast: document.getElementById('toast'),
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeItemId(stateId, specialtyName) {
    return `${stateId}::${specialtyName}`;
  }

  function getRegionClass(region) {
    return REGION_META[region]?.className || 'region-north';
  }

  function getRegionDot(region) {
    return REGION_META[region]?.dotColor || '#3B526B';
  }

  function getGiCount(stateObj) {
    return stateObj.specialties.filter((s) => s.giTagged).length;
  }

  function getChoroColor(giCount) {
    if (giCount <= 0) return CHORO_COLORS[0];
    if (giCount === 1) return CHORO_COLORS[1];
    if (giCount === 2) return CHORO_COLORS[2];
    if (giCount <= 4) return CHORO_COLORS[3];
    return CHORO_COLORS[4];
  }

  function hasActiveFilters() {
    return (
      state.filters.query.trim() !== '' ||
      state.filters.region !== 'All' ||
      state.filters.category !== 'All' ||
      state.filters.giOnly ||
      Boolean(state.filters.trail)
    );
  }

  function hasSpecialtyFilters() {
    return (
      state.filters.query.trim() !== '' ||
      state.filters.category !== 'All' ||
      state.filters.giOnly ||
      Boolean(state.filters.trail)
    );
  }

  function loadShoppingList() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.stateId === 'string' &&
          typeof item.stateName === 'string' &&
          typeof item.name === 'string'
      );
    } catch {
      return [];
    }
  }

  function saveShoppingList() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.shoppingList));
    } catch {
      showToast('Could not save list to browser storage.');
    }
  }

  function loadExplored() {
    try {
      const raw = window.localStorage.getItem(EXPLORED_KEY);
      if (!raw) return new Set(['rajasthan']);
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set(['rajasthan']);
      return new Set(parsed.filter((x) => typeof x === 'string'));
    } catch {
      return new Set(['rajasthan']);
    }
  }

  function markExplored(stateId) {
    if (!stateId) return;
    if (!state.exploredIds.has(stateId)) {
      state.exploredIds.add(stateId);
      try {
        window.localStorage.setItem(
          EXPLORED_KEY,
          JSON.stringify(Array.from(state.exploredIds))
        );
      } catch {
        // Ignore storage quota errors
      }
    }
    renderExploredBadge();
  }

  function isSaved(itemId) {
    return state.shoppingList.some((item) => item.id === itemId);
  }

  function getSavedCountForState(stateId) {
    return state.shoppingList.filter((item) => item.stateId === stateId).length;
  }

  function toggleShoppingItem(stateObj, specialty) {
    const id = makeItemId(stateObj.id, specialty.name);
    const existingIndex = state.shoppingList.findIndex((item) => item.id === id);

    if (existingIndex >= 0) {
      state.shoppingList.splice(existingIndex, 1);
      saveShoppingList();
      showToast(`Removed "${specialty.name}" from your list`);
    } else {
      const samplePlace = specialty.places?.[0]?.name || '';
      state.shoppingList.push({
        id,
        stateId: stateObj.id,
        stateName: stateObj.name,
        region: stateObj.region,
        name: specialty.name,
        category: specialty.category,
        giTagged: Boolean(specialty.giTagged),
        priceRange: specialty.priceRange || '',
        samplePlace,
        checked: false,
      });
      saveShoppingList();
      showToast(`Added "${specialty.name}" to your list`);
    }

    renderShoppingBadge();
    renderGeoMap();
    renderTileMap();
    renderDetailPanel();
    renderDrawer();
  }

  function toggleItemChecked(itemId) {
    const target = state.shoppingList.find((item) => item.id === itemId);
    if (!target) return;
    target.checked = !target.checked;
    saveShoppingList();
    renderShoppingBadge();
    renderDrawer();
  }

  function removeItemById(itemId) {
    const idx = state.shoppingList.findIndex((item) => item.id === itemId);
    if (idx < 0) return;
    const removed = state.shoppingList.splice(idx, 1)[0];
    saveShoppingList();
    renderShoppingBadge();
    renderGeoMap();
    renderTileMap();
    renderDetailPanel();
    renderDrawer();
    showToast(`Removed "${removed.name}"`);
  }

  function clearCheckedItems() {
    const before = state.shoppingList.length;
    state.shoppingList = state.shoppingList.filter((item) => !item.checked);
    const removedCount = before - state.shoppingList.length;
    if (removedCount === 0) return;
    saveShoppingList();
    renderShoppingBadge();
    renderGeoMap();
    renderTileMap();
    renderDetailPanel();
    renderDrawer();
    showToast(`Cleared ${removedCount} checked ${removedCount === 1 ? 'item' : 'items'}`);
  }

  function clearAllItems() {
    if (state.shoppingList.length === 0) return;
    state.shoppingList = [];
    saveShoppingList();
    renderShoppingBadge();
    renderGeoMap();
    renderTileMap();
    renderDetailPanel();
    renderDrawer();
    showToast('Shopping list cleared');
  }

  function stateIdentityMatches(stateObj, parsedTokens) {
    if (!parsedTokens.length) return false;
    const identityText = normalizeSearchText([
      stateObj.name,
      stateObj.code,
      stateObj.capital,
      stateObj.region,
    ].join(' '));
    return textMatchesTokens(identityText, parsedTokens);
  }

  function stateExportsMatches(stateObj, parsedTokens) {
    if (!parsedTokens.length) return false;
    const exportsText = (stateObj.exports || [])
      .map((e) => `${e.item} ${e.markets} ${e.note}`)
      .join(' ');
    const producesText = (stateObj.produces || []).join(' ');
    const hubsText = (stateObj.craftHubs || []).join(' ');
    const metaText = normalizeSearchText([
      stateObj.tagline,
      producesText,
      exportsText,
      hubsText,
    ].join(' '));
    return textMatchesTokens(metaText, parsedTokens);
  }

  function getSpecialtySearchHaystack(specialty, stateObj) {
    const placeText = (specialty.places || [])
      .map((p) => `${p.name} ${p.type || ''}`)
      .join(' ');
    return normalizeSearchText([
      specialty.name,
      specialty.originCity || '',
      specialty.category,
      specialty.description,
      specialty.buyingTip,
      specialty.exportHighlight || '',
      specialty.onlineQuery || '',
      placeText,
      stateObj ? stateObj.name : '',
      stateObj ? stateObj.region : '',
      stateObj ? stateObj.capital : '',
    ].join(' '));
  }

  function specialtyPassesFacets(specialty) {
    if (state.filters.category !== 'All' && specialty.category !== state.filters.category) {
      return false;
    }
    if (state.filters.giOnly && !specialty.giTagged) {
      return false;
    }
    if (state.filters.trail && !(specialty.trails || []).includes(state.filters.trail)) {
      return false;
    }
    return true;
  }

  function specialtyMatchesPrimary(specialty, parsedTokens, stateObj) {
    if (!specialtyPassesFacets(specialty)) {
      return false;
    }
    if (!parsedTokens.length) {
      return true;
    }
    const specOwn = normalizeSearchText([
      specialty.name,
      specialty.originCity || '',
      specialty.category,
    ].join(' '));
    if (textMatchesTokens(specOwn, parsedTokens)) {
      return true;
    }
    const stateOwn = normalizeSearchText([
      stateObj ? stateObj.name : '',
      stateObj ? stateObj.code : '',
      stateObj ? stateObj.region : '',
      stateObj ? stateObj.capital : '',
    ].join(' '));
    const combined = `${specOwn} ${stateOwn}`.trim();
    return (
      textMatchesTokens(combined, parsedTokens) &&
      parsedTokens.some((tok) => textMatchesTokens(specOwn, [tok]))
    );
  }

  function specialtyMatchesFilters(specialty, parsedTokens, stateObj, skipQuery = false) {
    if (!specialtyPassesFacets(specialty)) {
      return false;
    }
    if (!parsedTokens.length || skipQuery) {
      return true;
    }
    return textMatchesTokens(getSpecialtySearchHaystack(specialty, stateObj), parsedTokens);
  }

  function computeFilteredResults() {
    const parsedTokens = parseQueryTokens(state.filters.query);
    const matchMap = new Map();
    const matchingStates = [];
    let totalMatchingSpecialties = 0;

    if (!parsedTokens.length) {
      for (const stateObj of state.statesData) {
        const regionOk =
          state.filters.region === 'All' || stateObj.region === state.filters.region;
        if (!regionOk) {
          matchMap.set(stateObj.id, { matched: false, specialties: [] });
          continue;
        }
        const matchedSpecs = stateObj.specialties.filter((spec) => specialtyPassesFacets(spec));
        if (matchedSpecs.length > 0) {
          matchMap.set(stateObj.id, { matched: true, specialties: matchedSpecs });
          matchingStates.push(stateObj);
          totalMatchingSpecialties += matchedSpecs.length;
        } else {
          matchMap.set(stateObj.id, { matched: false, specialties: [] });
        }
      }
      return {
        matchMap,
        matchingStates,
        totalMatchingSpecialties,
        parsedTokens,
        isCrossStateSearch: false,
      };
    }

    const regionStates = state.statesData.filter(
      (s) => state.filters.region === 'All' || s.region === state.filters.region
    );
    for (const s of state.statesData) {
      matchMap.set(s.id, { matched: false, specialties: [] });
    }

    // Tier 0 (State Identity) + Tier 1 (Primary: specialty name, originCity, category + state location qualifiers)
    for (const stateObj of regionStates) {
      const primarySpecs = stateObj.specialties.filter((spec) =>
        specialtyMatchesPrimary(spec, parsedTokens, stateObj)
      );
      if (stateIdentityMatches(stateObj, parsedTokens)) {
        const stateSpecs = stateObj.specialties.filter((spec) => specialtyPassesFacets(spec));
        if (stateSpecs.length > 0) {
          matchMap.set(stateObj.id, { matched: true, specialties: stateSpecs });
          matchingStates.push(stateObj);
          totalMatchingSpecialties += stateSpecs.length;
        }
      } else if (primarySpecs.length > 0) {
        matchMap.set(stateObj.id, { matched: true, specialties: primarySpecs });
        matchingStates.push(stateObj);
        totalMatchingSpecialties += primarySpecs.length;
      }
    }

    // Tier 2 (Fallback): Broad description/buyingTip/places match ONLY if Tier 0/1 found zero items
    if (totalMatchingSpecialties === 0) {
      for (const stateObj of regionStates) {
        const broadSpecs = stateObj.specialties.filter((spec) =>
          specialtyMatchesFilters(spec, parsedTokens, stateObj, false)
        );
        if (broadSpecs.length > 0) {
          matchMap.set(stateObj.id, { matched: true, specialties: broadSpecs });
          matchingStates.push(stateObj);
          totalMatchingSpecialties += broadSpecs.length;
        }
      }
    }

    // Tier 3 (Fallback): State exports/produces metadata match ONLY if Tiers 0/1/2 found zero items
    if (totalMatchingSpecialties === 0) {
      for (const stateObj of regionStates) {
        if (stateExportsMatches(stateObj, parsedTokens)) {
          const stateSpecs = stateObj.specialties.filter((spec) => specialtyPassesFacets(spec));
          if (stateSpecs.length > 0) {
            matchMap.set(stateObj.id, { matched: true, specialties: stateSpecs });
            matchingStates.push(stateObj);
            totalMatchingSpecialties += stateSpecs.length;
          }
        }
      }
    }

    const isSingleStateIdentityQuery =
      matchingStates.length === 1 && stateIdentityMatches(matchingStates[0], parsedTokens);
    const isCrossStateSearch =
      parsedTokens.length > 0 &&
      state.searchScopeStateId === null &&
      !isSingleStateIdentityQuery;

    return {
      matchMap,
      matchingStates,
      totalMatchingSpecialties,
      parsedTokens,
      isCrossStateSearch,
    };
  }

  function applySearchQuery(query, { scopeStateId = null } = {}) {
    state.filters.query = query;
    state.searchScopeStateId = scopeStateId;
    el.searchInput.value = query;
    state.showAllInSelectedState = false;
    state.stateTab = 'all';
    closeSuggestions();
    renderAll({ autoSelectMatch: true });
  }

  function selectState(stateId, { scrollToDetail = false, resetTab = true } = {}) {
    const target = state.statesData.find((s) => s.id === stateId);
    if (!target) return;
    state.selectedStateId = stateId;
    if (state.filters.query.trim() !== '') {
      state.searchScopeStateId = stateId;
    }
    state.showAllInSelectedState = false;
    if (resetTab) state.stateTab = 'all';
    markExplored(stateId);
    renderAll();

    if (scrollToDetail && window.innerWidth < 1024) {
      el.detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function surpriseMe() {
    if (state.statesData.length === 0) return;
    const unexplored = state.statesData.filter((s) => !state.exploredIds.has(s.id));
    const pool =
      unexplored.length > 0
        ? unexplored
        : state.statesData.filter((s) => s.id !== state.selectedStateId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;

    // Reset filters if the random state is currently hidden
    const results = computeFilteredResults();
    if (!results.matchMap.get(pick.id)?.matched && hasActiveFilters()) {
      resetFilters({ keepSelected: true });
    }

    selectState(pick.id, { scrollToDetail: true });
    showToast(`Exploring ${pick.name} — ${pick.tagline}`);
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    const isGeo = mode === 'geo';
    const isTile = mode === 'tile';
    const isList = mode === 'list';

    el.viewGeoBtn.classList.toggle('is-active', isGeo);
    el.viewGeoBtn.setAttribute('aria-pressed', String(isGeo));
    el.viewTileBtn.classList.toggle('is-active', isTile);
    el.viewTileBtn.setAttribute('aria-pressed', String(isTile));
    el.viewListBtn.classList.toggle('is-active', isList);
    el.viewListBtn.setAttribute('aria-pressed', String(isList));

    el.geoMapView.hidden = !isGeo;
    el.tileMapView.hidden = !isTile;
    el.listView.hidden = !isList;
    el.lensToggle.hidden = !isGeo;

    el.explorerHint.textContent = isGeo
      ? 'Hover or click any state or UT callout to inspect crafts & exports'
      : isTile
        ? 'Stylized 9×9 cartogram covering all 36 states & union territories'
        : 'Browse all 36 states & UTs alphabetically with top exports';
  }

  function setMapLens(lens) {
    state.mapLens = lens === 'gi-density' ? 'gi-density' : 'region';
    el.lensToggle.querySelectorAll('button[data-lens]').forEach((btn) => {
      const active = btn.dataset.lens === state.mapLens;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    renderGeoMap();
    renderGeoLegend();
  }

  function applyZoom() {
    const baseW = 600;
    const baseH = 680;
    const w = baseW / state.zoomLevel;
    const h = baseH / state.zoomLevel;

    let cx = baseW / 2;
    let cy = baseH / 2;
    if (state.zoomLevel > 1 && state.mapData?.states[state.selectedStateId]) {
      const info = state.mapData.states[state.selectedStateId];
      cx = info.small && info.calloutX ? info.calloutX : info.labelX;
      cy = info.small && info.calloutY ? info.calloutY : info.labelY;
    }

    let x = cx - w / 2;
    let y = cy - h / 2;
    x = Math.max(0, Math.min(baseW - w, x));
    y = Math.max(0, Math.min(baseH - h, y));

    el.indiaSvgMap.setAttribute(
      'viewBox',
      `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`
    );
  }

  function resetFilters({ keepSelected = false } = {}) {
    state.filters = {
      query: '',
      region: 'All',
      category: 'All',
      giOnly: false,
      trail: null,
    };
    state.searchScopeStateId = null;
    state.showAllInSelectedState = false;
    state.stateTab = 'all';
    state.budget = 'all';
    state.sortBy = 'featured';
    el.searchInput.value = '';
    el.clearSearchBtn.hidden = true;
    closeSuggestions();
    if (!keepSelected) {
      renderAll();
    }
  }

  function syncUrlFromState() {
    if (!window.history || !window.history.replaceState) return;
    const params = new URLSearchParams();
    if (state.selectedStateId && state.selectedStateId !== 'rajasthan') {
      params.set('state', state.selectedStateId);
    }
    if (state.filters.region !== 'All') params.set('region', state.filters.region);
    if (state.filters.category !== 'All') params.set('cat', state.filters.category);
    if (state.filters.giOnly) params.set('gi', '1');
    if (state.filters.trail) params.set('trail', state.filters.trail);
    if (state.filters.query.trim() !== '') params.set('q', state.filters.query.trim());
    if (state.budget !== 'all') params.set('budget', state.budget);
    if (state.sortBy !== 'featured') params.set('sort', state.sortBy);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }

  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const st = params.get('state');
    if (st && state.statesData.some((s) => s.id === st)) {
      state.selectedStateId = st;
    }
    const reg = params.get('region');
    if (reg && REGIONS.includes(reg)) {
      state.filters.region = reg;
    }
    const cat = params.get('cat');
    if (cat && CATEGORIES.includes(cat)) {
      state.filters.category = cat;
    }
    if (params.get('gi') === '1' || params.get('gi') === 'true') {
      state.filters.giOnly = true;
    }
    const trail = params.get('trail');
    if (trail && TRAILS.some((t) => t.id === trail)) {
      state.filters.trail = trail;
    }
    const q = params.get('q');
    if (q) {
      state.filters.query = q;
      el.searchInput.value = q;
      el.clearSearchBtn.hidden = false;
    }
    const budget = params.get('budget');
    if (['under-500', 'under-2000', 'luxury'].includes(budget)) {
      state.budget = budget;
    }
    const sort = params.get('sort');
    if (['price-asc', 'price-desc', 'gi-first'].includes(sort)) {
      state.sortBy = sort;
    }
  }

  async function shareCurrentView() {
    syncUrlFromState();
    const shareUrl = window.location.href;
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    showToast(copied ? 'Share link copied to clipboard' : 'URL updated — copy from address bar');
  }

  function renderCatalogStats() {
    const totalStates = state.statesData.length;
    const totalItems = state.statesData.reduce((acc, s) => acc + s.specialties.length, 0);
    const totalGi = state.statesData.reduce(
      (acc, s) => acc + s.specialties.filter((i) => i.giTagged).length,
      0
    );
    const totalNonGi = totalItems - totalGi;
    el.catalogStats.textContent = `${totalStates} states & UTs · ${totalGi} GI + ${totalNonGi} regional`;
  }

  function renderExploredBadge() {
    const total = state.statesData.length || 36;
    const count = Math.min(state.exploredIds.size, total);
    el.exploredBadgeText.textContent = `Explored ${count} / ${total}`;
  }

  function renderShoppingBadge() {
    const total = state.shoppingList.length;
    el.shoppingCountBadge.textContent = String(total);
    el.openDrawerBtn.setAttribute(
      'aria-label',
      `Open My Shopping List (${total} ${total === 1 ? 'item' : 'items'})`
    );
  }

  function renderFilterControls() {
    el.regionFilters.innerHTML = ['All', ...REGIONS]
      .map((region) => {
        const isActive = state.filters.region === region;
        const label = region === 'All' ? 'All Regions' : region;
        const dot =
          region === 'All'
            ? ''
            : `<span class="region-dot" style="background-color: ${getRegionDot(region)}" aria-hidden="true"></span>`;
        return `<button type="button" class="pill${isActive ? ' is-active' : ''}" data-region="${escapeHtml(region)}" aria-pressed="${isActive}">${dot}<span>${escapeHtml(label)}</span></button>`;
      })
      .join('');

    el.categoryFilters.innerHTML = ['All', ...CATEGORIES]
      .map((category) => {
        const isActive = state.filters.category === category;
        const label = category === 'All' ? 'All Categories' : category;
        return `<button type="button" class="chip${isActive ? ' is-active' : ''}" data-category="${escapeHtml(category)}" aria-pressed="${isActive}">${escapeHtml(label)}</button>`;
      })
      .join('');

    el.giOnlyToggle.classList.toggle('is-active', state.filters.giOnly);
    el.giOnlyToggle.setAttribute('aria-pressed', String(state.filters.giOnly));

    if (el.trailSelect) {
      el.trailSelect.innerHTML =
        '<option value="">All Craft Trails</option>' +
        TRAILS.map(
          (trail) =>
            `<option value="${escapeHtml(trail.id)}"${state.filters.trail === trail.id ? ' selected' : ''}>Trail: ${escapeHtml(trail.label)}</option>`
        ).join('');
      el.trailSelect.value = state.filters.trail || '';
    }

    const activeTrail = TRAILS.find((t) => t.id === state.filters.trail);
    if (activeTrail) {
      el.trailBanner.hidden = false;
      el.trailBannerTitle.textContent = activeTrail.label;
      el.trailBannerDesc.textContent = `— ${activeTrail.desc}`;
    } else {
      el.trailBanner.hidden = true;
    }

    el.clearSearchBtn.hidden = state.filters.query.length === 0;
    el.resetFiltersBtn.hidden = !hasActiveFilters();
  }

  function renderFilterSummary(results) {
    const { matchingStates, totalMatchingSpecialties } = results;
    const totalItems = state.statesData.reduce((acc, s) => acc + s.specialties.length, 0);

    if (!hasActiveFilters()) {
      el.filterSummary.textContent = `Showing all ${state.statesData.length} states & UTs · ${totalItems} specialties`;
      return;
    }
    if (matchingStates.length === 0) {
      el.filterSummary.textContent = '0 matching states';
      return;
    }
    el.filterSummary.textContent = `${matchingStates.length} ${matchingStates.length === 1 ? 'state' : 'states'} · ${totalMatchingSpecialties} of ${totalItems} specialties`;
  }

  function buildRegionLegendHtml() {
    return REGIONS.map((region) => {
      const isActive = state.filters.region === region;
      return `<button type="button" class="legend-item ${getRegionClass(region)}${isActive ? ' is-active' : ''}" data-legend-region="${escapeHtml(region)}" title="Filter by ${escapeHtml(region)}">
        <span class="legend-swatch" aria-hidden="true"></span>
        <span>${escapeHtml(region)}</span>
      </button>`;
    }).join('');
  }

  function renderGeoLegend() {
    if (state.mapLens === 'gi-density') {
      const labels = ['0', '1', '2', '3–4', '5+'];
      el.geoLegend.innerHTML = `<div class="choro-legend">
        <strong>GI-Tagged Density:</strong>
        <span class="choro-scale" aria-hidden="true">
          ${CHORO_COLORS.map((c) => `<span class="choro-swatch" style="background-color:${c}"></span>`).join('')}
        </span>
        <span>${labels.join(' · ')} items per state</span>
      </div>`;
      return;
    }
    el.geoLegend.innerHTML = buildRegionLegendHtml();
  }

  function renderTileLegend() {
    el.tileLegend.innerHTML = buildRegionLegendHtml();
  }

  function renderGeoMap(resultsOverride) {
    if (!state.mapData) return;
    const { matchMap } = resultsOverride || computeFilteredResults();
    const isChoro = state.mapLens === 'gi-density';

    const seaLabels = [
      `<text x="58" y="532" class="svg-sea-label" transform="rotate(-10 58 532)">ARABIAN</text>`,
      `<text x="70" y="549" class="svg-sea-label" transform="rotate(-10 70 549)">SEA</text>`,
      `<text x="348" y="484" class="svg-sea-label">BAY OF</text>`,
      `<text x="352" y="502" class="svg-sea-label">BENGAL</text>`,
      `<text x="255" y="646" class="svg-sea-label">INDIAN OCEAN</text>`,
    ].join('');

    // Render compass rose gently in lower-right open ocean corner
    const compass = `<g transform="translate(530, 612)" opacity="0.62" aria-hidden="true">
      <circle cx="0" cy="0" r="14" fill="none" stroke="#94A3B8" stroke-width="0.9"/>
      <polygon points="0,-19 3,0 0,19 -3,0" fill="#E26D45"/>
      <polygon points="-16,0 0,-2.5 16,0 0,2.5" fill="#94A3B8"/>
      <text x="0" y="-23" text-anchor="middle" font-size="8" font-weight="700" fill="#CBD5E1">N</text>
    </g>`;

    const pathsHtml = [];
    const labelsHtml = [];
    const calloutsHtml = [];
    const pinsHtml = [];

    for (const stateObj of state.statesData) {
      const geo = state.mapData.states[stateObj.id];
      if (!geo) continue;

      const matchInfo = matchMap.get(stateObj.id) || { matched: false, specialties: [] };
      const isSelected = state.selectedStateId === stateObj.id;
      const isDimmed = hasActiveFilters() && !matchInfo.matched;
      const giCount = getGiCount(stateObj);
      const savedCount = getSavedCountForState(stateObj.id);

      const classes = ['geo-state', getRegionClass(stateObj.region)];
      if (isSelected) classes.push('is-selected');
      if (isDimmed) classes.push('is-dimmed');

      const fillAttr = isChoro ? ` style="fill:${getChoroColor(giCount)}"` : '';
      const ariaLabel = `${stateObj.name} (${stateObj.type}), ${stateObj.region} India — ${stateObj.specialties.length} specialties, ${giCount} GI-tagged`;

      pathsHtml.push(
        `<path class="${classes.join(' ')}" d="${geo.d}"${fillAttr} data-state-id="${escapeHtml(stateObj.id)}" tabindex="0" role="button" aria-label="${escapeHtml(ariaLabel)}" aria-pressed="${isSelected}"></path>`
      );

      if (geo.small) {
        const cx = geo.calloutX ?? geo.labelX;
        const cy = geo.calloutY ?? geo.labelY;
        const callClasses = ['geo-callout', getRegionClass(stateObj.region)];
        if (isSelected) callClasses.push('is-selected');
        if (isDimmed) callClasses.push('is-dimmed');
        const cFill = isChoro && !isSelected ? ` style="fill:${getChoroColor(giCount)}"` : '';
        const textFill = isChoro && !isSelected ? (giCount >= 3 ? ' style="fill:#FFFFFF"' : ' style="fill:#E8ECF2"') : '';

        calloutsHtml.push(
          `<g class="${callClasses.join(' ')}" data-state-id="${escapeHtml(stateObj.id)}" tabindex="0" role="button" aria-label="${escapeHtml(ariaLabel)}" aria-pressed="${isSelected}">
            <line class="geo-callout-line" x1="${geo.labelX}" y1="${geo.labelY}" x2="${cx}" y2="${cy}"></line>
            <circle class="geo-callout-dot" cx="${geo.labelX}" cy="${geo.labelY}" r="2.2"></circle>
            <rect class="geo-callout-rect" x="${cx - 13}" y="${cy - 8.5}" width="26" height="17" rx="4"${cFill}></rect>
            <text class="geo-callout-text" x="${cx}" y="${cy}"${textFill}>${escapeHtml(stateObj.code)}</text>
          </g>`
        );
      } else {
        const lightLabel = isChoro && giCount >= 3;
        labelsHtml.push(
          `<text class="geo-state-label${lightLabel ? ' is-light' : ''}${isDimmed ? ' is-dimmed' : ''}" x="${geo.labelX}" y="${geo.labelY}">${escapeHtml(stateObj.code)}</text>`
        );
      }

      if (savedCount > 0) {
        const px = geo.small ? (geo.calloutX ?? geo.labelX) + 12 : geo.labelX + 10;
        const py = geo.small ? (geo.calloutY ?? geo.labelY) - 8 : geo.labelY - 7;
        pinsHtml.push(`<circle class="geo-saved-pin" cx="${px}" cy="${py}" r="3.4"></circle>`);
      }
    }

    el.indiaSvgMap.innerHTML =
      seaLabels +
      compass +
      pathsHtml.join('') +
      labelsHtml.join('') +
      calloutsHtml.join('') +
      pinsHtml.join('');

    applyZoom();
  }

  function renderTileMap(resultsOverride) {
    const { matchMap } = resultsOverride || computeFilteredResults();
    const showBadges = hasSpecialtyFilters();

    const waterLabels = [
      `<span class="map-water-label" style="grid-row: 7 / 9; grid-column: 1;" aria-hidden="true">Arabian<br>Sea</span>`,
      `<span class="map-water-label" style="grid-row: 7 / 9; grid-column: 5 / 7;" aria-hidden="true">Bay of<br>Bengal</span>`,
    ].join('');

    const tilesHtml = state.statesData
      .map((stateObj) => {
        const { row, col } = stateObj.gridPos;
        const matchInfo = matchMap.get(stateObj.id) || { matched: false, specialties: [] };
        const isSelected = state.selectedStateId === stateObj.id;
        const isDimmed = hasActiveFilters() && !matchInfo.matched;
        const savedCount = getSavedCountForState(stateObj.id);
        const badgeCount = showBadges && matchInfo.matched ? matchInfo.specialties.length : 0;

        const classes = ['map-tile', getRegionClass(stateObj.region)];
        if (isSelected) classes.push('is-selected');
        if (isDimmed) classes.push('is-dimmed');

        return `<button
          type="button"
          class="${classes.join(' ')}"
          style="grid-row: ${row}; grid-column: ${col};"
          data-state-id="${escapeHtml(stateObj.id)}"
          title="${escapeHtml(stateObj.name)} — ${escapeHtml(stateObj.region)}"
          aria-label="${escapeHtml(stateObj.name)}, ${escapeHtml(stateObj.region)}, ${stateObj.specialties.length} specialties"
          aria-pressed="${isSelected}"
        >
          <span class="tile-code">${escapeHtml(stateObj.code)}</span>
          ${badgeCount > 0 ? `<span class="tile-match-count" aria-hidden="true">${badgeCount}</span>` : ''}
          ${savedCount > 0 ? `<span class="tile-saved-dot" aria-hidden="true"></span>` : ''}
        </button>`;
      })
      .join('');

    el.tileMap.innerHTML = waterLabels + tilesHtml;
  }

  function renderStateList(resultsOverride) {
    const { matchMap, matchingStates } = resultsOverride || computeFilteredResults();
    const sorted = [...matchingStates].sort((a, b) => a.name.localeCompare(b.name));

    if (sorted.length === 0) {
      el.stateList.innerHTML = `<li class="list-empty-msg">No states match your current search or filters.</li>`;
      return;
    }

    el.stateList.innerHTML = sorted
      .map((stateObj) => {
        const isSelected = state.selectedStateId === stateObj.id;
        const giCount = getGiCount(stateObj);
        const matchCount = matchMap.get(stateObj.id)?.specialties.length ?? stateObj.specialties.length;
        const topExport = stateObj.exports?.[0]?.item || stateObj.region;
        const countLabel = hasSpecialtyFilters()
          ? `${matchCount}/${stateObj.specialties.length}`
          : `${giCount} GI · ${stateObj.specialties.length}`;

        return `<li class="state-list-item">
          <button
            type="button"
            class="state-list-btn ${getRegionClass(stateObj.region)}${isSelected ? ' is-selected' : ''}"
            data-state-id="${escapeHtml(stateObj.id)}"
            aria-pressed="${isSelected}"
          >
            <span class="state-list-code" aria-hidden="true">${escapeHtml(stateObj.code)}</span>
            <span class="state-list-info">
              <span class="state-list-name">${escapeHtml(stateObj.name)}</span>
              <span class="state-list-meta">${escapeHtml(stateObj.region)} · Export: ${escapeHtml(topExport)}</span>
            </span>
            <span class="state-list-count">${escapeHtml(countLabel)}</span>
          </button>
        </li>`;
      })
      .join('');
  }

  function renderMatchStrip(results) {
    const { matchingStates, matchMap, totalMatchingSpecialties } = results;
    if (!hasActiveFilters() || matchingStates.length <= 1) {
      el.matchStrip.hidden = true;
      el.matchStateSelect.innerHTML = '';
      state.matchingStateIds = [];
      return;
    }
    const sorted = [...matchingStates].sort((a, b) => a.name.localeCompare(b.name));
    state.matchingStateIds = sorted.map((s) => s.id);
    el.matchStrip.hidden = false;
    el.matchStripLabel.textContent = `${sorted.length} matching states:`;
    const hasTextQuery = state.filters.query.trim() !== '';
    const allOption = hasTextQuery
      ? `<option value="__all__">All ${sorted.length} matching states (${totalMatchingSpecialties} ${totalMatchingSpecialties === 1 ? 'item' : 'items'})</option>`
      : '';
    const isSelectedMatched = state.matchingStateIds.includes(state.selectedStateId);
    const placeholder =
      hasTextQuery || isSelectedMatched
        ? ''
        : '<option value="" disabled selected>Jump to a matching state…</option>';
    el.matchStateSelect.innerHTML =
      allOption +
      placeholder +
      sorted
        .map((s) => {
          const cnt = matchMap.get(s.id)?.specialties.length || 0;
          return `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${cnt} ${cnt === 1 ? 'item' : 'items'})</option>`;
        })
        .join('');
    if (hasTextQuery && state.searchScopeStateId === null) {
      el.matchStateSelect.value = '__all__';
    } else if (isSelectedMatched) {
      el.matchStateSelect.value = state.selectedStateId;
    }
  }

  function renderSpecialtyCard(stateObj, specialty, isMatched = true, { showStateBadge = false } = {}) {
    const itemId = makeItemId(stateObj.id, specialty.name);
    const saved = isSaved(itemId);

    const giOverlayBadge = specialty.giTagged
      ? `<span class="gi-badge" title="Geographical Indication (GI) Tagged">GI</span>`
      : '';

    const seasonText = specialty.bestSeason || 'Year-round';
    const isSeasonal = seasonText.toLowerCase() !== 'year-round';

    const metaParts = [];
    if (showStateBadge) {
      metaParts.push(
        `<button type="button" class="card-state-pill ${getRegionClass(stateObj.region)}" data-jump-state-card="${escapeHtml(stateObj.id)}" title="View all specialties in ${escapeHtml(stateObj.name)}"><span class="region-dot" style="background-color:${getRegionDot(stateObj.region)}" aria-hidden="true"></span><span>${escapeHtml(stateObj.name)}</span></button>`
      );
    }
    if (specialty.originCity) {
      metaParts.push(`<span class="meta-city">${escapeHtml(specialty.originCity)}</span>`);
    }
    if (specialty.priceRange) {
      metaParts.push(`<span class="meta-price">${escapeHtml(specialty.priceRange)}</span>`);
    }
    if (isSeasonal) {
      metaParts.push(`<span class="meta-season">${escapeHtml(seasonText)}</span>`);
    }
    if (specialty.exportHighlight) {
      metaParts.push(`<span class="meta-export">Export</span>`);
    }
    const metaLineHtml = metaParts.length > 0
      ? `<div class="specialty-meta-line">${metaParts.join('<span class="meta-sep">·</span>')}</div>`
      : '';

    const saveIcon = saved
      ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`
      : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`;

    const lightboxMeta = [
      specialty.originCity ? `${specialty.originCity}, ${stateObj.name}` : stateObj.name,
      specialty.category,
      specialty.giTagged ? 'GI-Tagged' : 'Regional',
      specialty.priceRange || '',
    ].filter(Boolean).join(' · ');

    const mediaHtml = `<div class="specialty-media">
      <button
        type="button"
        class="specialty-media-btn"
        data-lightbox-url="${escapeHtml(specialty.imageUrl || '')}"
        data-lightbox-title="${escapeHtml(specialty.name)}"
        data-lightbox-meta="${escapeHtml(lightboxMeta)}"
        aria-label="Enlarge photo of ${escapeHtml(specialty.name)}"
      >
        <img
          class="specialty-hero-img"
          src="${escapeHtml(specialty.imageUrl || '')}"
          alt="${escapeHtml(specialty.imageAlt || `${specialty.name} — ${stateObj.name}`)}"
          loading="lazy"
          decoding="async"
          referrerpolicy="no-referrer"
          onerror="this.hidden=true;this.nextElementSibling.hidden=false;"
        >
        <div class="specialty-media-fallback" hidden>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
          </svg>
          <span>${escapeHtml(specialty.category)}</span>
        </div>
      </button>

      <div class="media-overlay-top">
        <div class="media-badges-left">
          <span class="category-tag">${escapeHtml(specialty.category)}</span>
          ${giOverlayBadge}
        </div>
        <button
          type="button"
          class="btn-save-overlay${saved ? ' is-saved' : ''}"
          data-save-state="${escapeHtml(stateObj.id)}"
          data-save-name="${escapeHtml(specialty.name)}"
          aria-pressed="${saved}"
        >
          ${saveIcon}
          <span>${saved ? 'Saved' : 'List'}</span>
        </button>
      </div>

      <span class="media-zoom-hint" aria-hidden="true">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/>
        </svg>
      </span>
    </div>`;

    const shopPills = (specialty.places || []).map((place) => {
      const shortName = place.name.split('(')[0].trim();
      const titleAttr = `${place.name}${place.type ? ` (${place.type})` : ''} — Open in Google Maps`;
      return `<a href="${escapeHtml(place.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="shop-pill" title="${escapeHtml(titleAttr)}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
        </svg>
        <span>${escapeHtml(shortName)}</span>
      </a>`;
    });

    const vettedStore = getVettedStore(stateObj, specialty);
    if (vettedStore) {
      shopPills.push(
        `<a href="${escapeHtml(vettedStore.url)}" target="_blank" rel="noopener noreferrer" class="shop-pill shop-pill--vetted" title="Verified official emporium / co-op: ${escapeHtml(vettedStore.name)}">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
          </svg>
          <span>${escapeHtml(vettedStore.name)} ↗</span>
        </a>`
      );
    }

    if (specialty.popularOnline && specialty.onlineQuery) {
      shopPills.push(
        `<a href="https://www.amazon.in/s?k=${encodeURIComponent(specialty.onlineQuery)}" target="_blank" rel="noopener noreferrer" class="shop-pill shop-pill--amazon" title="Search on Amazon.in">
          <span>Amazon ↗</span>
        </a>`
      );
    }

    const tipHtml = specialty.buyingTip
      ? `<details class="tip-toggle">
          <summary>Buying tip ▾</summary>
          <p class="tip-toggle-body">${escapeHtml(specialty.buyingTip)}</p>
        </details>`
      : '';

    const descText = specialty.description || '';
    const isLongDesc = descText.length > 82;
    const descHtml = `<div class="specialty-desc-wrap">
          <p class="specialty-description${isLongDesc ? ' is-expandable' : ''}"${isLongDesc ? ' data-desc-toggle title="Click to read full description"' : ''}>${escapeHtml(descText)}</p>
          ${isLongDesc ? '<button type="button" class="desc-more-btn" data-desc-toggle aria-expanded="false">Read more ▾</button>' : ''}
        </div>`;

    return `<article class="specialty-card${isMatched ? '' : ' is-non-match'}">
      ${mediaHtml}
      <div class="specialty-body">
        <h3 class="specialty-name">${escapeHtml(specialty.name)}</h3>
        ${metaLineHtml}
        ${descHtml}
        ${tipHtml}
        <div class="places-strip">
          <span class="places-strip-label">Shop:</span>
          ${shopPills.join('')}
        </div>
      </div>
    </article>`;
  }

  function renderDetailPanel(resultsOverride) {
    const results = resultsOverride || computeFilteredResults();
    renderMatchStrip(results);

    const { matchMap, matchingStates, parsedTokens = [], isCrossStateSearch = false } = results;
    if (matchingStates.length === 0) {
      el.stateDetail.innerHTML = `<div class="empty-state">
        <h2 class="empty-state-title">No matching states or specialties found</h2>
        <p class="empty-state-text">Try searching for a craft, export, or spice (like <em>chilli</em>, <em>diamonds</em>, <em>coffee</em>, <em>silk</em>, or <em>turmeric</em>), or reset your active filters.</p>
        <button type="button" class="btn-reset-primary" data-action="reset-all">Reset all filters</button>
      </div>`;
      return;
    }

    if (isCrossStateSearch) {
      const rankPair = (stateObj, spec) => {
        const nameHit = textMatchesTokens(normalizeSearchText(spec.name), parsedTokens) ? 0 : 1;
        const metaHit =
          textMatchesTokens(
            normalizeSearchText(`${spec.originCity || ''} ${spec.category} ${stateObj.name}`),
            parsedTokens
          )
            ? 0
            : 1;
        const giRank = spec.giTagged ? 0 : 1;
        return nameHit * 4 + metaHit * 2 + giRank;
      };

      const allPairs = [];
      for (const s of matchingStates) {
        const info = matchMap.get(s.id);
        if (!info || !info.matched) continue;
        for (const spec of info.specialties) {
          allPairs.push({ stateObj: s, spec, rank: rankPair(s, spec) });
        }
      }
      allPairs.sort((a, b) => a.rank - b.rank);

      const giTotal = allPairs.filter((p) => p.spec.giTagged).length;
      const nonGiTotal = allPairs.length - giTotal;
      const exportTotal = allPairs.filter((p) => p.spec.exportHighlight).length;
      const onlineTotal = allPairs.filter((p) => p.spec.popularOnline).length;
      const searchTabDefs = [
        { id: 'all', label: 'All', count: allPairs.length },
        { id: 'gi', label: 'GI', count: giTotal },
        { id: 'non-gi', label: 'Regional', count: nonGiTotal },
        { id: 'export', label: 'Exports', count: exportTotal },
        { id: 'online', label: 'Online', count: onlineTotal },
      ].filter((t) => t.id === 'all' || t.count > 0);
      if (!searchTabDefs.some((t) => t.id === state.stateTab)) {
        state.stateTab = 'all';
      }

      const filteredPairs = allPairs
        .filter(({ spec }) => {
          if (state.stateTab === 'gi' && !spec.giTagged) return false;
          if (state.stateTab === 'non-gi' && spec.giTagged) return false;
          if (state.stateTab === 'export' && !spec.exportHighlight) return false;
          if (state.stateTab === 'online' && !spec.popularOnline) return false;
          if (state.budget !== 'all') {
            const parsed = parsePriceRange(spec.priceRange);
            if (!parsed) return false;
            if (state.budget === 'under-500' && parsed.min > 500) return false;
            if (state.budget === 'under-2000' && parsed.min > 2000) return false;
            if (state.budget === 'luxury' && parsed.max < 5000) return false;
          }
          return true;
        })
        .sort((a, b) => {
          if (state.sortBy === 'gi-first') {
            const diff = Number(Boolean(b.spec.giTagged)) - Number(Boolean(a.spec.giTagged));
            return diff !== 0 ? diff : a.rank - b.rank;
          }
          if (state.sortBy === 'price-asc' || state.sortBy === 'price-desc') {
            const pa = parsePriceRange(a.spec.priceRange);
            const pb = parsePriceRange(b.spec.priceRange);
            const va = pa ? (state.sortBy === 'price-asc' ? pa.min : pa.max) : (state.sortBy === 'price-asc' ? Infinity : -1);
            const vb = pb ? (state.sortBy === 'price-asc' ? pb.min : pb.max) : (state.sortBy === 'price-asc' ? Infinity : -1);
            return state.sortBy === 'price-asc' ? va - vb : vb - va;
          }
          return a.rank - b.rank;
        });

      const scopeLabel = state.filters.region === 'All' ? 'All India' : `${state.filters.region} India`;
      const queryLabel = state.filters.query.trim();
      const tabsHtml = `<div class="state-controls-row">
        <div class="state-tabs" role="tablist" aria-label="Filter search results">
          ${searchTabDefs
            .map(
              (t) =>
                `<button type="button" class="state-tab-btn${state.stateTab === t.id ? ' is-active' : ''}" data-state-tab="${t.id}" role="tab" aria-selected="${state.stateTab === t.id}">${t.label} <span class="tab-count">(${t.count})</span></button>`
            )
            .join('')}
        </div>
        <div class="state-util-controls">
          <select class="state-select" id="budgetFilterSelect" data-control="budget" aria-label="Filter by budget">
            <option value="all"${state.budget === 'all' ? ' selected' : ''}>All Budgets</option>
            <option value="under-500"${state.budget === 'under-500' ? ' selected' : ''}>Under ₹500</option>
            <option value="under-2000"${state.budget === 'under-2000' ? ' selected' : ''}>Under ₹2,000</option>
            <option value="luxury"${state.budget === 'luxury' ? ' selected' : ''}>₹5,000+</option>
          </select>
          <select class="state-select" id="sortSelect" data-control="sort" aria-label="Sort specialties">
            <option value="featured"${state.sortBy === 'featured' ? ' selected' : ''}>Sort: Relevance</option>
            <option value="gi-first"${state.sortBy === 'gi-first' ? ' selected' : ''}>GI-Tagged First</option>
            <option value="price-asc"${state.sortBy === 'price-asc' ? ' selected' : ''}>Price: Low → High</option>
            <option value="price-desc"${state.sortBy === 'price-desc' ? ' selected' : ''}>Price: High → Low</option>
          </select>
        </div>
      </div>`;

      const cardsHtml =
        filteredPairs.length > 0
          ? filteredPairs
              .map(({ stateObj, spec }) =>
                renderSpecialtyCard(stateObj, spec, true, { showStateBadge: true })
              )
              .join('')
          : `<div class="empty-state">
              <h3 class="empty-state-title">No search results match this tab or budget</h3>
              <p class="empty-state-text">Reset the tab or budget filter to view all ${allPairs.length} results for &ldquo;${escapeHtml(queryLabel)}&rdquo;.</p>
              <button type="button" class="btn-reset-primary" data-action="reset-local-controls">Show All ${allPairs.length} Results</button>
            </div>`;

      el.stateDetail.innerHTML = `
        <header class="state-header search-results-header">
          <div class="state-eyebrow-row">
            <span class="state-eyebrow">Search Results · ${escapeHtml(scopeLabel)}</span>
            <span class="state-type-pill">${matchingStates.length} ${matchingStates.length === 1 ? 'state' : 'states'} matched</span>
          </div>
          <div class="state-title-row">
            <h2 class="state-name">&ldquo;${escapeHtml(queryLabel)}&rdquo;</h2>
            <div class="state-title-right">
              <span class="state-stats-badge">${allPairs.length} ${allPairs.length === 1 ? 'specialty' : 'specialties'} across ${matchingStates.length} ${matchingStates.length === 1 ? 'state' : 'states'}</span>
              <button type="button" class="btn-share-state" data-action="share-view" title="Copy shareable link to this search">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                <span>Share</span>
              </button>
            </div>
          </div>
          <p class="state-tagline">Click any state badge on a card or use the dropdown above to explore that state&rsquo;s full dossier.</p>
        </header>
        ${tabsHtml}
        <div class="specialty-grid">${cardsHtml}</div>
      `;
      return;
    }

    const selectedObj = state.statesData.find((s) => s.id === state.selectedStateId);
    if (!selectedObj) return;

    const matchInfo = matchMap.get(selectedObj.id) || { matched: false, specialties: [] };
    const matchedNames = new Set(matchInfo.specialties.map((s) => s.name));
    const giTotal = getGiCount(selectedObj);
    const nonGiTotal = selectedObj.specialties.length - giTotal;
    const exportTotal = selectedObj.specialties.filter((s) => s.exportHighlight).length;
    const onlineTotal = selectedObj.specialties.filter((s) => s.popularOnline).length;
    const isFilteringSpecs = hasSpecialtyFilters();

    const baseList =
      !isFilteringSpecs || state.showAllInSelectedState
        ? selectedObj.specialties
        : matchInfo.matched
          ? matchInfo.specialties
          : selectedObj.specialties;

    const tabbedList = baseList
      .filter((sp) => {
        if (state.stateTab === 'gi' && !sp.giTagged) return false;
        if (state.stateTab === 'non-gi' && sp.giTagged) return false;
        if (state.stateTab === 'export' && !sp.exportHighlight) return false;
        if (state.stateTab === 'online' && !sp.popularOnline) return false;
        if (state.budget !== 'all') {
          const parsed = parsePriceRange(sp.priceRange);
          if (!parsed) return false;
          if (state.budget === 'under-500' && parsed.min > 500) return false;
          if (state.budget === 'under-2000' && parsed.min > 2000) return false;
          if (state.budget === 'luxury' && parsed.max < 5000) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (state.sortBy === 'gi-first') {
          return Number(Boolean(b.giTagged)) - Number(Boolean(a.giTagged));
        }
        if (state.sortBy === 'price-asc' || state.sortBy === 'price-desc') {
          const pa = parsePriceRange(a.priceRange);
          const pb = parsePriceRange(b.priceRange);
          const va = pa ? (state.sortBy === 'price-asc' ? pa.min : pa.max) : (state.sortBy === 'price-asc' ? Infinity : -1);
          const vb = pb ? (state.sortBy === 'price-asc' ? pb.min : pb.max) : (state.sortBy === 'price-asc' ? Infinity : -1);
          return state.sortBy === 'price-asc' ? va - vb : vb - va;
        }
        return 0;
      });

    const produceTagsHtml = (selectedObj.produces || [])
      .map(
        (prod) =>
          `<button type="button" class="produce-tag" data-quick-search="${escapeHtml(prod.split('(')[0].split('&')[0].trim())}" title="Search '${escapeHtml(prod)}' across India">${escapeHtml(prod)}</button>`
      )
      .join('');

    const exportsHtml = (selectedObj.exports || [])
      .map(
        (ex) => `<li class="export-item">
          <div class="export-item-top">
            <span class="export-item-name">${escapeHtml(ex.item)}</span>
            <span class="export-markets">${escapeHtml(ex.markets)}</span>
          </div>
          <p class="export-note">${escapeHtml(ex.note)}</p>
        </li>`
      )
      .join('');

    const hasHiddenItems =
      isFilteringSpecs &&
      matchInfo.matched &&
      matchInfo.specialties.length < selectedObj.specialties.length;

    const contextBar = !matchInfo.matched && hasActiveFilters()
      ? `<div class="filter-context-bar">
          <span>Showing full catalog for <strong>${escapeHtml(selectedObj.name)}</strong> (outside current filter).</span>
          <button type="button" class="btn-inline-toggle" data-action="reset-all">Reset filters</button>
        </div>`
      : hasHiddenItems
        ? `<div class="filter-context-bar">
            <span>Showing ${matchInfo.specialties.length} of ${selectedObj.specialties.length} specialties matching your filters.</span>
            <button type="button" class="btn-inline-toggle" data-action="toggle-show-all">${state.showAllInSelectedState ? 'Show matching only' : `Show all ${selectedObj.specialties.length}`}</button>
          </div>`
        : '';

    const stateTabDefs = [
      { id: 'all', label: 'All', count: selectedObj.specialties.length },
      { id: 'gi', label: 'GI', count: giTotal },
      { id: 'non-gi', label: 'Regional', count: nonGiTotal },
      { id: 'export', label: 'Exports', count: exportTotal },
      { id: 'online', label: 'Online', count: onlineTotal },
    ].filter((t) => t.id === 'all' || t.count > 0);
    if (!stateTabDefs.some((t) => t.id === state.stateTab)) {
      state.stateTab = 'all';
    }

    const tabsHtml = `<div class="state-controls-row">
      <div class="state-tabs" role="tablist" aria-label="Filter specialties in ${escapeHtml(selectedObj.name)}">
        ${stateTabDefs
          .map(
            (t) =>
              `<button type="button" class="state-tab-btn${state.stateTab === t.id ? ' is-active' : ''}" data-state-tab="${t.id}" role="tab" aria-selected="${state.stateTab === t.id}">${t.label} <span class="tab-count">(${t.count})</span></button>`
          )
          .join('')}
      </div>
      <div class="state-util-controls">
        <select class="state-select" id="budgetFilterSelect" data-control="budget" aria-label="Filter by budget">
          <option value="all"${state.budget === 'all' ? ' selected' : ''}>All Budgets</option>
          <option value="under-500"${state.budget === 'under-500' ? ' selected' : ''}>Under ₹500</option>
          <option value="under-2000"${state.budget === 'under-2000' ? ' selected' : ''}>Under ₹2,000</option>
          <option value="luxury"${state.budget === 'luxury' ? ' selected' : ''}>₹5,000+</option>
        </select>
        <select class="state-select" id="sortSelect" data-control="sort" aria-label="Sort specialties">
          <option value="featured"${state.sortBy === 'featured' ? ' selected' : ''}>Sort: Featured</option>
          <option value="gi-first"${state.sortBy === 'gi-first' ? ' selected' : ''}>GI-Tagged First</option>
          <option value="price-asc"${state.sortBy === 'price-asc' ? ' selected' : ''}>Price: Low → High</option>
          <option value="price-desc"${state.sortBy === 'price-desc' ? ' selected' : ''}>Price: High → Low</option>
        </select>
      </div>
    </div>`;

    const cardsHtml =
      tabbedList.length > 0
        ? tabbedList
            .map((spec) =>
              renderSpecialtyCard(
                selectedObj,
                spec,
                !isFilteringSpecs || !matchInfo.matched || matchedNames.has(spec.name)
              )
            )
            .join('')
        : `<div class="empty-state">
            <h3 class="empty-state-title">No items match this tab or budget</h3>
            <p class="empty-state-text">Reset the tab or budget filter to view all ${selectedObj.specialties.length} specialties in ${escapeHtml(selectedObj.name)}.</p>
            <button type="button" class="btn-reset-primary" data-action="reset-local-controls">Show All in ${escapeHtml(selectedObj.name)}</button>
          </div>`;

    el.stateDetail.innerHTML = `
      <header class="state-header ${getRegionClass(selectedObj.region)}">
        <div class="state-eyebrow-row">
          <span class="state-eyebrow">${escapeHtml(selectedObj.region)} India</span>
          <span class="state-type-pill">${escapeHtml(selectedObj.type)} · Capital: ${escapeHtml(selectedObj.capital)}</span>
        </div>
        <div class="state-title-row">
          <h2 class="state-name">${escapeHtml(selectedObj.name)}</h2>
          <div class="state-title-right">
            <span class="state-stats-badge">${giTotal} GI-tagged · ${nonGiTotal} non-GI regional</span>
            <a href="./states/${escapeHtml(selectedObj.id)}/" class="btn-share-state" title="Open static full-page SEO guide for ${escapeHtml(selectedObj.name)}">
              <span>Full Guide ↗</span>
            </a>
            <button type="button" class="btn-share-state" data-action="share-view" title="Copy shareable link to this state and filter view">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
              <span>Share</span>
            </button>
          </div>
        </div>
        <p class="state-tagline">${escapeHtml(selectedObj.tagline)}</p>
        ${contextBar}
      </header>

      <details class="dossier-card dossier-collapsible">
        <summary class="dossier-summary">
          <span class="dossier-summary-left">
            <span class="dossier-summary-title">Produces, Exports &amp; Hubs</span>
            <span class="dossier-summary-meta">${(selectedObj.produces || []).length} produces · ${(selectedObj.exports || []).length} exports</span>
          </span>
          <svg class="dossier-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </summary>
        <div class="dossier-inner">
          <div class="dossier-grid">
            <div>
              <h3 class="dossier-col-title">What It Produces</h3>
              <div class="produce-tags">${produceTagsHtml}</div>
            </div>
            <div>
              <h3 class="dossier-col-title">Key Global Exports</h3>
              <ul class="exports-list">${exportsHtml}</ul>
            </div>
          </div>
          <div class="hubs-strip">
            <span class="hubs-label">Famous Craft &amp; Trade Hubs:</span>
            <span>${escapeHtml((selectedObj.craftHubs || []).join(' · '))}</span>
          </div>
        </div>
      </details>

      ${tabsHtml}
      <div class="specialty-grid">${cardsHtml}</div>
    `;
  }

  /* ==================== Search Suggestions ==================== */
  function buildSuggestions(rawQuery) {
    const trimmed = rawQuery.trim();
    const parsedTokens = parseQueryTokens(trimmed);
    state.suggestionActions = [];
    state.suggestionIndex = -1;

    if (!parsedTokens.length) {
      const html = `
        <div class="sug-section">
          <h4 class="sug-heading">Popular GI &amp; Regional Specialties</h4>
          <div class="sug-pill-wrap">
            ${POPULAR_SPECIALTIES.map((term) => {
              const idx = state.suggestionActions.push(() => applySearchQuery(term)) - 1;
              return `<button type="button" class="sug-pill" data-sug-idx="${idx}">${escapeHtml(term)}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="sug-section">
          <h4 class="sug-heading">Search Produces &amp; Global Exports</h4>
          <div class="sug-pill-wrap">
            ${POPULAR_EXPORTS.map((term) => {
              const idx = state.suggestionActions.push(() => applySearchQuery(term)) - 1;
              return `<button type="button" class="sug-pill" data-sug-idx="${idx}">${escapeHtml(term)}</button>`;
            }).join('')}
          </div>
        </div>
      `;
      el.searchSuggestions.innerHTML = html;
      return;
    }

    const matchedStates = state.statesData
      .filter((s) => stateIdentityMatches(s, parsedTokens))
      .slice(0, 5);

    const primaryCandidates = [];
    const broadCandidates = [];
    for (const s of state.statesData) {
      for (const sp of s.specialties) {
        const specOwn = normalizeSearchText(`${sp.name} ${sp.originCity || ''} ${sp.category}`);
        const stateOwn = normalizeSearchText(`${s.name} ${s.code} ${s.region} ${s.capital}`);
        const nameNorm = normalizeSearchText(sp.name);
        const directName = textMatchesTokens(nameNorm, parsedTokens);
        const directOwn = !directName && textMatchesTokens(specOwn, parsedTokens);
        const combinedOwn =
          !directName &&
          !directOwn &&
          textMatchesTokens(`${specOwn} ${stateOwn}`, parsedTokens) &&
          parsedTokens.some((tok) => textMatchesTokens(specOwn, [tok]));
        if (directName || directOwn || combinedOwn) {
          const rank = (directName ? 0 : directOwn ? 2 : 3) + (sp.giTagged ? 0 : 1);
          primaryCandidates.push({ state: s, spec: sp, rank });
        } else if (textMatchesTokens(getSpecialtySearchHaystack(sp, s), parsedTokens)) {
          broadCandidates.push({ state: s, spec: sp, rank: 4 + (sp.giTagged ? 0 : 1) });
        }
      }
    }
    const specCandidates = primaryCandidates.length > 0 ? primaryCandidates : broadCandidates;
    specCandidates.sort((a, b) => a.rank - b.rank);
    const matchedSpecs = specCandidates.slice(0, 8);

    const exportTerms = new Map();
    for (const s of state.statesData) {
      for (const p of s.produces || []) {
        if (textMatchesTokens(normalizeSearchText(p), parsedTokens)) {
          const key = p.trim();
          exportTerms.set(key, (exportTerms.get(key) || new Set()).add(s.id));
        }
      }
      for (const ex of s.exports || []) {
        if (textMatchesTokens(normalizeSearchText(ex.item), parsedTokens)) {
          const key = ex.item.trim();
          exportTerms.set(key, (exportTerms.get(key) || new Set()).add(s.id));
        }
      }
    }
    const matchedExports = Array.from(exportTerms.entries()).slice(0, 5);

    const sections = [];
    const totalMatches = specCandidates.length;
    const totalMatchedStates = new Set(specCandidates.map((c) => c.state.id)).size;

    if (totalMatches > 0) {
      const seeAllIdx =
        state.suggestionActions.push(() => applySearchQuery(trimmed)) - 1;
      sections.push(`<div class="sug-section sug-section--top">
        <button type="button" class="sug-see-all-btn" data-sug-idx="${seeAllIdx}">
          <span>See all <strong>${totalMatches}</strong> ${totalMatches === 1 ? 'result' : 'results'} for &ldquo;${escapeHtml(trimmed)}&rdquo; across ${totalMatchedStates} ${totalMatchedStates === 1 ? 'state' : 'states'}</span>
          <span aria-hidden="true">&rarr;</span>
        </button>
      </div>`);
    }

    if (matchedStates.length > 0) {
      sections.push(`<div class="sug-section">
        <h4 class="sug-heading">States &amp; Union Territories</h4>
        <ul class="sug-list">
          ${matchedStates
            .map((s) => {
              const idx =
                state.suggestionActions.push(() => {
                  closeSuggestions();
                  selectState(s.id, { scrollToDetail: true });
                }) - 1;
              return `<li><button type="button" class="sug-item-btn" data-sug-idx="${idx}">
                <span class="sug-item-main">${escapeHtml(s.name)}</span>
                <span class="sug-item-sub">${escapeHtml(s.region)} · ${getGiCount(s)} GI</span>
              </button></li>`;
            })
            .join('')}
        </ul>
      </div>`);
    }

    if (matchedSpecs.length > 0) {
      sections.push(`<div class="sug-section">
        <h4 class="sug-heading">Specialties</h4>
        <ul class="sug-list">
          ${matchedSpecs
            .map(({ state: s, spec }) => {
              const idx =
                state.suggestionActions.push(() => {
                  state.filters.query = spec.name;
                  state.searchScopeStateId = s.id;
                  el.searchInput.value = spec.name;
                  state.selectedStateId = s.id;
                  state.stateTab = 'all';
                  markExplored(s.id);
                  closeSuggestions();
                  renderAll();
                }) - 1;
              const tag = spec.giTagged ? 'GI' : 'Regional';
              return `<li><button type="button" class="sug-item-btn" data-sug-idx="${idx}">
                <span class="sug-item-main">${escapeHtml(spec.name)}</span>
                <span class="sug-item-sub">${tag} · ${escapeHtml(s.name)}</span>
              </button></li>`;
            })
            .join('')}
        </ul>
      </div>`);
    }

    if (matchedExports.length > 0) {
      sections.push(`<div class="sug-section">
        <h4 class="sug-heading">Produces &amp; Global Exports</h4>
        <ul class="sug-list">
          ${matchedExports
            .map(([label, stateIds]) => {
              const idx = state.suggestionActions.push(() => applySearchQuery(trimmed)) - 1;
              return `<li><button type="button" class="sug-item-btn" data-sug-idx="${idx}">
                <span class="sug-item-main">${escapeHtml(label)}</span>
                <span class="sug-item-sub">${stateIds.size} ${stateIds.size === 1 ? 'state' : 'states'}</span>
              </button></li>`;
            })
            .join('')}
        </ul>
      </div>`);
    }

    el.searchSuggestions.innerHTML =
      sections.length > 0
        ? sections.join('')
        : `<p class="sug-empty">No quick suggestions for "${escapeHtml(rawQuery)}". Try <em>chilli</em>, <em>coffee</em>, <em>silk</em>, <em>diamonds</em>, or <em>turmeric</em>.</p>`;
  }

  function openSuggestions() {
    buildSuggestions(state.filters.query);
    state.suggestionsOpen = true;
    el.searchSuggestions.hidden = false;
    el.searchInput.setAttribute('aria-expanded', 'true');
  }

  function closeSuggestions() {
    state.suggestionsOpen = false;
    state.suggestionIndex = -1;
    el.searchSuggestions.hidden = true;
    el.searchInput.setAttribute('aria-expanded', 'false');
  }

  function highlightSuggestion(nextIdx) {
    const items = el.searchSuggestions.querySelectorAll('[data-sug-idx]');
    if (items.length === 0) return;
    const bounded = (nextIdx + items.length) % items.length;
    state.suggestionIndex = bounded;
    items.forEach((node, i) => {
      node.classList.toggle('is-highlighted', i === bounded);
    });
    items[bounded].scrollIntoView({ block: 'nearest' });
  }

  /* ==================== Hover Tooltip ==================== */
  function showTooltipForState(stateObj, clientX, clientY) {
    const frameRect = el.geoMapFrame.getBoundingClientRect();
    const giCount = getGiCount(stateObj);
    const topExport = stateObj.exports?.[0]?.item || '';

    el.mapTooltip.innerHTML = `
      <span class="map-tooltip-name">${escapeHtml(stateObj.name)}</span>
      <span class="map-tooltip-meta">
        <span class="region-dot" style="background-color:${getRegionDot(stateObj.region)}"></span>
        <span>${escapeHtml(stateObj.region)} · ${stateObj.specialties.length} items · ${giCount} GI</span>
      </span>
      ${topExport ? `<span class="map-tooltip-export">Top Export: ${escapeHtml(topExport)}</span>` : ''}
    `;
    el.mapTooltip.hidden = false;

    const tipW = el.mapTooltip.offsetWidth || 200;
    const tipH = el.mapTooltip.offsetHeight || 72;
    let left = clientX - frameRect.left + 14;
    let top = clientY - frameRect.top - tipH - 10;

    if (left + tipW > frameRect.width - 8) left = clientX - frameRect.left - tipW - 12;
    if (left < 8) left = 8;
    if (top < 8) top = clientY - frameRect.top + 16;

    el.mapTooltip.style.transform = `translate(${left}px, ${top}px)`;
  }

  function hideTooltip() {
    el.mapTooltip.hidden = true;
  }

  /* ==================== Drawer ==================== */
  function parsePriceRange(str) {
    if (!str || typeof str !== 'string') return null;
    const nums = str.replace(/,/g, '').match(/\d+/g);
    if (!nums || nums.length === 0) return null;
    const values = nums.map(Number).filter((n) => Number.isFinite(n) && n > 0);
    if (values.length === 0) return null;
    const min = values[0];
    const max = values.length > 1 ? Math.max(...values) : min;
    return { min, max };
  }

  function formatInr(amount) {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }

  function computeDrawerBudget() {
    let minTotal = 0;
    let maxTotal = 0;
    let counted = 0;
    for (const item of state.shoppingList) {
      const parsed = parsePriceRange(item.priceRange);
      if (parsed) {
        minTotal += parsed.min;
        maxTotal += parsed.max;
        counted++;
      }
    }
    if (counted === 0) return null;
    return { minTotal, maxTotal, counted };
  }

  function renderDrawer() {
    const total = state.shoppingList.length;
    const checkedCount = state.shoppingList.filter((i) => i.checked).length;

    if (total === 0) {
      el.drawerStats.textContent = '0 items saved';
      el.drawerBody.innerHTML = `<div class="drawer-empty">
        <div class="drawer-empty-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
            <path d="M3 6h18"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <h3>Your list is empty</h3>
        <p>Tap <strong>Add to List</strong> on any GI-tagged or regional specialty to build your personalized India shopping itinerary.</p>
      </div>`;
      if (el.drawerBudget) el.drawerBudget.hidden = true;
      el.copyChecklistBtn.disabled = true;
      if (el.whatsappChecklistBtn) el.whatsappChecklistBtn.disabled = true;
      el.clearCheckedBtn.disabled = true;
      el.clearAllBtn.disabled = true;
      return;
    }

    el.drawerStats.textContent = `${total} ${total === 1 ? 'item' : 'items'} saved · ${checkedCount} checked off`;
    const budget = computeDrawerBudget();
    if (el.drawerBudget && el.drawerBudgetValue) {
      if (budget) {
        el.drawerBudget.hidden = false;
        el.drawerBudgetValue.textContent =
          budget.minTotal === budget.maxTotal
            ? formatInr(budget.minTotal)
            : `${formatInr(budget.minTotal)} – ${formatInr(budget.maxTotal)}`;
      } else {
        el.drawerBudget.hidden = true;
      }
    }
    el.copyChecklistBtn.disabled = false;
    if (el.whatsappChecklistBtn) el.whatsappChecklistBtn.disabled = false;
    el.clearCheckedBtn.disabled = checkedCount === 0;
    el.clearAllBtn.disabled = false;

    const groups = new Map();
    for (const item of state.shoppingList) {
      if (!groups.has(item.stateId)) {
        groups.set(item.stateId, {
          stateId: item.stateId,
          stateName: item.stateName,
          items: [],
        });
      }
      groups.get(item.stateId).items.push(item);
    }

    el.drawerBody.innerHTML = Array.from(groups.values())
      .map((group) => {
        const itemsHtml = group.items
          .map((item) => {
            const checkboxId = `chk-${item.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
            return `<li class="drawer-item${item.checked ? ' is-checked' : ''}">
              <input type="checkbox" class="drawer-checkbox" id="${escapeHtml(checkboxId)}" data-check-id="${escapeHtml(item.id)}" ${item.checked ? 'checked' : ''}>
              <div class="drawer-item-content">
                <label class="drawer-item-name" for="${escapeHtml(checkboxId)}">${escapeHtml(item.name)}</label>
                <div class="drawer-item-meta">
                  <span class="drawer-item-cat">${escapeHtml(item.category)}</span>
                  ${item.giTagged ? '<span class="drawer-item-gi">GI-Tagged</span>' : ''}
                  ${item.priceRange ? `<span>${escapeHtml(item.priceRange)}</span>` : ''}
                  ${item.samplePlace ? `<span class="drawer-item-place">${escapeHtml(item.samplePlace)}</span>` : ''}
                </div>
              </div>
              <button type="button" class="drawer-remove-btn" data-remove-id="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}" title="Remove">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                </svg>
              </button>
            </li>`;
          })
          .join('');

        return `<div class="drawer-state-group">
          <button type="button" class="drawer-state-heading" data-jump-state="${escapeHtml(group.stateId)}">
            <span>${escapeHtml(group.stateName)}</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
            </svg>
          </button>
          <ul class="drawer-items-list">${itemsHtml}</ul>
        </div>`;
      })
      .join('');
  }

  function formatChecklistText() {
    const groups = new Map();
    for (const item of state.shoppingList) {
      if (!groups.has(item.stateName)) groups.set(item.stateName, []);
      groups.get(item.stateName).push(item);
    }

    const sections = ['Sourced in India — My Shopping List'];
    for (const [stateName, items] of groups.entries()) {
      sections.push('', stateName);
      for (const item of items) {
        const mark = item.checked ? '[x]' : '[ ]';
        const tags = [item.category, item.giTagged ? 'GI-Tagged' : 'Regional'];
        if (item.priceRange) tags.push(item.priceRange);
        const placeSuffix = item.samplePlace ? ` — e.g., ${item.samplePlace}` : '';
        sections.push(`${mark} ${item.name} (${tags.join(', ')})${placeSuffix}`);
      }
    }
    const budget = computeDrawerBudget();
    if (budget) {
      const rangeStr =
        budget.minTotal === budget.maxTotal
          ? formatInr(budget.minTotal)
          : `${formatInr(budget.minTotal)} – ${formatInr(budget.maxTotal)}`;
      sections.push('', `Estimated Trip Budget (${budget.counted} priced ${budget.counted === 1 ? 'item' : 'items'}): ${rangeStr}`);
    }
    return sections.join('\n');
  }

  async function copyChecklist() {
    if (state.shoppingList.length === 0) return;
    const text = formatChecklistText();
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      el.copyChecklistBtn.classList.add('is-copied');
      el.copyChecklistLabel.textContent = 'Copied!';
      showToast('Checklist copied to clipboard');
      clearTimeout(state.copyTimer);
      state.copyTimer = setTimeout(() => {
        el.copyChecklistBtn.classList.remove('is-copied');
        el.copyChecklistLabel.textContent = 'Copy Checklist';
      }, 2000);
    } else {
      showToast('Could not copy automatically.');
    }
  }

  function shareChecklistWhatsApp() {
    if (state.shoppingList.length === 0) return;
    const text = `${formatChecklistText()}\n\nExplore on Sourced in India: https://elusive567.github.io/sourced-in-india/`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp share…');
  }

  function openDrawer() {
    if (state.drawerOpen) return;
    state.drawerOpen = true;
    state.lastFocusedElement = document.activeElement;
    el.drawerBackdrop.hidden = false;
    el.shoppingDrawer.setAttribute('aria-hidden', 'false');
    el.openDrawerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      el.drawerBackdrop.classList.add('is-open');
      el.shoppingDrawer.classList.add('is-open');
      el.closeDrawerBtn.focus();
    });
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    el.drawerBackdrop.classList.remove('is-open');
    el.shoppingDrawer.classList.remove('is-open');
    el.shoppingDrawer.setAttribute('aria-hidden', 'true');
    el.openDrawerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    setTimeout(() => {
      if (!state.drawerOpen) el.drawerBackdrop.hidden = true;
    }, 260);

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  /* ==================== Buyer's Field Guide Modal ==================== */
  function renderGuideBody() {
    if (!el.guideBody) return;
    if (state.guideTab === 'authenticity') {
      el.guideBody.innerHTML = `<div class="guide-grid">
        ${AUTHENTICITY_TESTS.map(
          (item) => `<article class="guide-card">
            <span class="guide-test-label">${escapeHtml(item.label)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.body)}</p>
          </article>`
        ).join('')}
      </div>`;
      return;
    }

    if (state.guideTab === 'emporiums') {
      el.guideBody.innerHTML = `<div class="guide-grid">
        ${OFFICIAL_SEALS.map(
          (seal) => `<article class="guide-card">
            <span class="guide-test-label">${escapeHtml(seal.label)}</span>
            <h3>${escapeHtml(seal.title)}</h3>
            <p>${escapeHtml(seal.body)}</p>
          </article>`
        ).join('')}
      </div>
      <p class="guide-section-title">Official State &amp; Government Emporiums (Click to jump)</p>
      <div class="emporium-grid">
        ${EMPORIUMS.map(
          (emp) => `<div class="emporium-card-wrap">
            <button type="button" class="emporium-btn" data-guide-state="${escapeHtml(emp.stateId)}">
              <span class="emporium-name">${escapeHtml(emp.name)}</span>
              <span class="emporium-state">Explore ${escapeHtml(emp.stateLabel)} &rarr;</span>
            </button>
            ${emp.storeUrl ? `<a href="${escapeHtml(emp.storeUrl)}" target="_blank" rel="noopener noreferrer" class="emporium-store-link" title="Open ${escapeHtml(emp.name)} official online store">Store ↗</a>` : ''}
          </div>`
        ).join('')}
      </div>`;
      return;
    }

    if (state.guideTab === 'seasons') {
      el.guideBody.innerHTML = SEASONS_CALENDAR.map(
        (sec) => `<section class="season-section">
          <h3 class="season-heading">${escapeHtml(sec.heading)}</h3>
          <p class="guide-subtitle">${escapeHtml(sec.summary)}</p>
          <div class="season-pills">
            ${sec.pills
              .map(
                (pill) => `<button type="button" class="season-jump-pill" data-guide-query="${escapeHtml(pill.query)}">${escapeHtml(pill.label)}</button>`
              )
              .join('')}
          </div>
        </section>`
      ).join('');
      return;
    }

    if (state.guideTab === 'customs') {
      el.guideBody.innerHTML = `<div class="guide-grid">
        <article class="guide-card guide-card--ok">
          <h3>Legal &amp; Easy to Carry</h3>
          <ul class="customs-list">
            ${CUSTOMS_OK.map((c) => `<li><strong>${escapeHtml(c.name)}</strong> ${escapeHtml(c.detail)}</li>`).join('')}
          </ul>
        </article>
        <article class="guide-card guide-card--warn">
          <h3>Strictly Restricted / Illegal</h3>
          <ul class="customs-list">
            ${CUSTOMS_RESTRICTED.map((c) => `<li><strong>${escapeHtml(c.name)}</strong> ${escapeHtml(c.detail)}</li>`).join('')}
          </ul>
        </article>
      </div>
      <p class="guide-section-title">Airline &amp; Luggage Packing Tips</p>
      <div class="guide-card">
        <ul class="customs-list">
          ${PACKING_TIPS.map((t) => `<li>&bull; ${escapeHtml(t)}</li>`).join('')}
        </ul>
      </div>`;
    }
  }

  function setGuideTab(tab) {
    state.guideTab = tab;
    if (el.guideModal) {
      el.guideModal.querySelectorAll('[data-guide-tab]').forEach((btn) => {
        const active = btn.dataset.guideTab === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
    renderGuideBody();
  }

  function openGuide() {
    if (state.guideOpen || !el.guideModal) return;
    if (state.drawerOpen) closeDrawer();
    state.guideOpen = true;
    state.lastFocusedElement = document.activeElement;
    renderGuideBody();
    el.guideBackdrop.hidden = false;
    el.guideModal.setAttribute('aria-hidden', 'false');
    el.openGuideBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      el.guideBackdrop.classList.add('is-open');
      el.guideModal.classList.add('is-open');
      el.closeGuideBtn?.focus();
    });
  }

  function closeGuide() {
    if (!state.guideOpen || !el.guideModal) return;
    state.guideOpen = false;
    el.guideBackdrop.classList.remove('is-open');
    el.guideModal.classList.remove('is-open');
    el.guideModal.setAttribute('aria-hidden', 'true');
    el.openGuideBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!state.guideOpen) el.guideBackdrop.hidden = true;
    }, 240);
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  /* ==================== Photo Lightbox Modal ==================== */
  function openLightbox(url, title, meta) {
    if (!url || !el.photoLightbox || !el.lightboxImg) return;
    state.lightboxOpen = true;
    state.lastFocusedElement = document.activeElement;
    el.lightboxImg.src = url;
    el.lightboxImg.alt = title || '';
    if (el.lightboxTitle) el.lightboxTitle.textContent = title || '';
    if (el.lightboxMeta) el.lightboxMeta.textContent = meta || '';
    el.lightboxBackdrop.hidden = false;
    el.photoLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      el.lightboxBackdrop.classList.add('is-open');
      el.photoLightbox.classList.add('is-open');
      el.closeLightboxBtn?.focus();
    });
  }

  function closeLightbox() {
    if (!state.lightboxOpen || !el.photoLightbox) return;
    state.lightboxOpen = false;
    el.lightboxBackdrop.classList.remove('is-open');
    el.photoLightbox.classList.remove('is-open');
    el.photoLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!state.lightboxOpen) {
        el.lightboxBackdrop.hidden = true;
        if (el.lightboxImg) el.lightboxImg.src = '';
      }
    }, 220);
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.toast.classList.remove('is-visible');
    }, 2400);
  }

  function renderMobileQuickBar(results) {
    if (!el.mobileStateSelect || !el.mobileJumpBtn || state.statesData.length === 0) return;
    if (el.mobileStateSelect.options.length !== state.statesData.length) {
      const sorted = [...state.statesData].sort((a, b) => a.name.localeCompare(b.name));
      el.mobileStateSelect.innerHTML = sorted
        .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${s.specialties.length})</option>`)
        .join('');
    }
    el.mobileStateSelect.value = state.selectedStateId;
    const isCrossSearch = state.filters.query.trim() !== '' && !state.searchScopeStateId;
    if (isCrossSearch) {
      const totalHits = results ? results.totalItems : 0;
      el.mobileJumpBtn.textContent = `Results (${totalHits}) ↓`;
    } else {
      const current = state.statesData.find((s) => s.id === state.selectedStateId);
      const count = current ? current.specialties.length : 0;
      el.mobileJumpBtn.textContent = current ? `View ${count} ${count === 1 ? 'item' : 'items'} ↓` : 'Jump ↓';
    }
  }

  function renderAll({ autoSelectMatch = false } = {}) {
    const results = computeFilteredResults();

    if (autoSelectMatch && results.matchingStates.length > 0) {
      const currentMatched = results.matchMap.get(state.selectedStateId)?.matched;
      if (!currentMatched) {
        state.selectedStateId = results.matchingStates[0].id;
        state.showAllInSelectedState = false;
        state.stateTab = 'all';
        markExplored(state.selectedStateId);
      }
    }

    renderFilterControls();
    renderFilterSummary(results);
    renderMobileQuickBar(results);
    renderGeoLegend();
    renderTileLegend();
    renderGeoMap(results);
    renderTileMap(results);
    renderStateList(results);
    renderDetailPanel(results);
    renderShoppingBadge();
    renderExploredBadge();
    renderDrawer();
    syncUrlFromState();
  }

  function bindEvents() {
    // Search input + suggestions
    el.searchInput.addEventListener('focus', () => openSuggestions());
    el.searchInput.addEventListener('input', (event) => {
      state.filters.query = event.target.value;
      state.searchScopeStateId = null;
      state.showAllInSelectedState = false;
      buildSuggestions(state.filters.query);
      if (!state.suggestionsOpen) openSuggestions();
      renderAll({ autoSelectMatch: true });
    });

    el.searchInput.addEventListener('keydown', (event) => {
      if (!state.suggestionsOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        openSuggestions();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        highlightSuggestion(state.suggestionIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        highlightSuggestion(state.suggestionIndex - 1);
      } else if (event.key === 'Enter') {
        if (state.suggestionsOpen && state.suggestionIndex >= 0) {
          event.preventDefault();
          const fn = state.suggestionActions[state.suggestionIndex];
          if (fn) fn();
        } else {
          event.preventDefault();
          state.searchScopeStateId = null;
          state.stateTab = 'all';
          closeSuggestions();
          renderAll({ autoSelectMatch: true });
          if (window.innerWidth < 1024) {
            el.detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      } else if (event.key === 'Escape') {
        closeSuggestions();
      }
    });

    el.searchSuggestions.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-sug-idx]');
      if (!btn) return;
      const fn = state.suggestionActions[Number(btn.dataset.sugIdx)];
      if (fn) fn();
    });

    document.addEventListener('click', (event) => {
      if (!el.searchFieldWrapper.contains(event.target)) {
        closeSuggestions();
      }
    });

    el.clearSearchBtn.addEventListener('click', () => {
      state.filters.query = '';
      state.searchScopeStateId = null;
      el.searchInput.value = '';
      state.showAllInSelectedState = false;
      closeSuggestions();
      renderAll({ autoSelectMatch: true });
    });

    el.resetFiltersBtn.addEventListener('click', () => resetFilters());
    el.clearTrailBtn.addEventListener('click', () => {
      state.filters.trail = null;
      state.showAllInSelectedState = false;
      renderAll();
    });

    // Filter controls
    el.regionFilters.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-region]');
      if (!btn) return;
      state.filters.region = btn.dataset.region;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    el.categoryFilters.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-category]');
      if (!btn) return;
      state.filters.category = btn.dataset.category;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    el.giOnlyToggle.addEventListener('click', () => {
      state.filters.giOnly = !state.filters.giOnly;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    if (el.trailSelect) {
      el.trailSelect.addEventListener('change', () => {
        state.filters.trail = el.trailSelect.value || null;
        state.showAllInSelectedState = false;
        state.stateTab = 'all';
        renderAll({ autoSelectMatch: true });
      });
    }

    // Surprise Me + 3-way view toggle + lens toggle
    el.surpriseBtn.addEventListener('click', surpriseMe);
    el.viewGeoBtn.addEventListener('click', () => setViewMode('geo'));
    el.viewTileBtn.addEventListener('click', () => setViewMode('tile'));
    el.viewListBtn.addEventListener('click', () => setViewMode('list'));

    el.lensToggle.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-lens]');
      if (!btn) return;
      setMapLens(btn.dataset.lens);
    });

    // Zoom controls
    el.zoomInBtn.addEventListener('click', () => {
      state.zoomLevel = Math.min(2.2, Number((state.zoomLevel + 0.35).toFixed(2)));
      applyZoom();
    });
    el.zoomOutBtn.addEventListener('click', () => {
      state.zoomLevel = Math.max(1, Number((state.zoomLevel - 0.35).toFixed(2)));
      applyZoom();
    });
    el.zoomResetBtn.addEventListener('click', () => {
      state.zoomLevel = 1;
      applyZoom();
    });

    // SVG Map interactions (click, keyboard, hover tooltip)
    el.indiaSvgMap.addEventListener('click', (event) => {
      const target = event.target.closest('[data-state-id]');
      if (!target) return;
      selectState(target.dataset.stateId, { scrollToDetail: true });
    });

    el.indiaSvgMap.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target.closest('[data-state-id]');
      if (!target) return;
      event.preventDefault();
      selectState(target.dataset.stateId, { scrollToDetail: true });
    });

    el.indiaSvgMap.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const target = event.target.closest('[data-state-id]');
      if (!target) {
        hideTooltip();
        return;
      }
      const stateObj = state.statesData.find((s) => s.id === target.dataset.stateId);
      if (stateObj) showTooltipForState(stateObj, event.clientX, event.clientY);
    });

    el.indiaSvgMap.addEventListener('pointerleave', hideTooltip);

    // Legend region filter toggle (both SVG & Tile legends)
    [el.geoLegend, el.tileLegend].forEach((container) => {
      container.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-legend-region]');
        if (!btn) return;
        const targetRegion = btn.dataset.legendRegion;
        state.filters.region = state.filters.region === targetRegion ? 'All' : targetRegion;
        state.showAllInSelectedState = false;
        renderAll({ autoSelectMatch: true });
      });
    });

    // Tile map & State List clicks
    el.tileMap.addEventListener('click', (event) => {
      const tile = event.target.closest('button[data-state-id]');
      if (!tile) return;
      selectState(tile.dataset.stateId, { scrollToDetail: true });
    });

    el.stateList.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-state-id]');
      if (!btn) return;
      selectState(btn.dataset.stateId, { scrollToDetail: true });
    });

    function stepMatchingState(delta) {
      const ids = state.matchingStateIds;
      if (!ids.length) return;
      const idx = ids.indexOf(state.selectedStateId);
      const nextIdx = idx === -1 ? (delta > 0 ? 0 : ids.length - 1) : (idx + delta + ids.length) % ids.length;
      selectState(ids[nextIdx], { scrollToDetail: false });
    }

    el.matchStateSelect.addEventListener('change', () => {
      const val = el.matchStateSelect.value;
      if (val === '__all__') {
        state.searchScopeStateId = null;
        state.stateTab = 'all';
        renderAll();
      } else if (val) {
        state.searchScopeStateId = val;
        selectState(val, { scrollToDetail: false });
      }
    });

    el.matchPrevBtn.addEventListener('click', () => stepMatchingState(-1));
    el.matchNextBtn.addEventListener('click', () => stepMatchingState(1));

    // Detail panel interactions
    el.stateDetail.addEventListener('click', (event) => {
      const jumpCardBtn = event.target.closest('button[data-jump-state-card]');
      if (jumpCardBtn) {
        const targetId = jumpCardBtn.dataset.jumpStateCard;
        state.searchScopeStateId = targetId;
        selectState(targetId, { scrollToDetail: false });
        return;
      }

      const saveBtn = event.target.closest('button[data-save-state][data-save-name]');
      if (saveBtn) {
        const stateObj = state.statesData.find((s) => s.id === saveBtn.dataset.saveState);
        const spec = stateObj?.specialties.find((sp) => sp.name === saveBtn.dataset.saveName);
        if (stateObj && spec) toggleShoppingItem(stateObj, spec);
        return;
      }

      const descTrigger = event.target.closest('[data-desc-toggle]');
      if (descTrigger) {
        if (descTrigger.tagName !== 'BUTTON' && window.getSelection()?.toString()) {
          return;
        }
        const wrap = descTrigger.closest('.specialty-desc-wrap');
        const p = wrap?.querySelector('.specialty-description');
        const btn = wrap?.querySelector('.desc-more-btn');
        if (p) {
          const expanded = p.classList.toggle('is-expanded');
          if (btn) {
            btn.setAttribute('aria-expanded', String(expanded));
            btn.textContent = expanded ? 'Show less ▴' : 'Read more ▾';
          }
        }
        return;
      }

      const lightboxBtn = event.target.closest('button[data-lightbox-url]');
      if (lightboxBtn) {
        openLightbox(
          lightboxBtn.dataset.lightboxUrl,
          lightboxBtn.dataset.lightboxTitle,
          lightboxBtn.dataset.lightboxMeta
        );
        return;
      }

      const tabBtn = event.target.closest('button[data-state-tab]');
      if (tabBtn) {
        state.stateTab = tabBtn.dataset.stateTab;
        renderDetailPanel();
        return;
      }

      const quickBtn = event.target.closest('button[data-quick-search]');
      if (quickBtn) {
        applySearchQuery(quickBtn.dataset.quickSearch);
        showToast(`Searching India for "${quickBtn.dataset.quickSearch}"`);
        return;
      }

      const actionBtn = event.target.closest('button[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;
      if (action === 'reset-all') {
        resetFilters();
      } else if (action === 'reset-local-controls') {
        state.stateTab = 'all';
        state.budget = 'all';
        syncUrlFromState();
        renderDetailPanel();
      } else if (action === 'share-view') {
        shareCurrentView();
      } else if (action === 'toggle-show-all') {
        state.showAllInSelectedState = !state.showAllInSelectedState;
        renderDetailPanel();
      }
    });

    el.stateDetail.addEventListener('change', (event) => {
      const target = event.target;
      if (!target || !target.dataset) return;
      if (target.dataset.control === 'budget') {
        state.budget = target.value;
        syncUrlFromState();
        renderDetailPanel();
      } else if (target.dataset.control === 'sort') {
        state.sortBy = target.value;
        syncUrlFromState();
        renderDetailPanel();
      }
    });

    // Drawer events
    el.openDrawerBtn.addEventListener('click', openDrawer);
    el.closeDrawerBtn.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);

    // Photo Lightbox modal events
    if (el.closeLightboxBtn) el.closeLightboxBtn.addEventListener('click', closeLightbox);
    if (el.lightboxBackdrop) el.lightboxBackdrop.addEventListener('click', closeLightbox);

    // Buyer's Field Guide modal events
    if (el.openGuideBtn) el.openGuideBtn.addEventListener('click', openGuide);
    if (el.closeGuideBtn) el.closeGuideBtn.addEventListener('click', closeGuide);
    if (el.guideBackdrop) el.guideBackdrop.addEventListener('click', closeGuide);
    if (el.guideModal) {
      el.guideModal.addEventListener('click', (event) => {
        const tabBtn = event.target.closest('button[data-guide-tab]');
        if (tabBtn) {
          setGuideTab(tabBtn.dataset.guideTab);
          return;
        }
        const empBtn = event.target.closest('button[data-guide-state]');
        if (empBtn) {
          const targetStateId = empBtn.dataset.guideState;
          closeGuide();
          selectState(targetStateId, { scrollToDetail: true });
          return;
        }
        const seasonBtn = event.target.closest('button[data-guide-query]');
        if (seasonBtn) {
          const query = seasonBtn.dataset.guideQuery;
          closeGuide();
          applySearchQuery(query);
          showToast(`Showing "${query}" across India`);
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (state.lightboxOpen) {
        closeLightbox();
      } else if (state.guideOpen) {
        closeGuide();
      } else if (state.drawerOpen) {
        closeDrawer();
      }
    });

    el.drawerBody.addEventListener('change', (event) => {
      const checkbox = event.target.closest('input[data-check-id]');
      if (!checkbox) return;
      toggleItemChecked(checkbox.dataset.checkId);
    });

    el.drawerBody.addEventListener('click', (event) => {
      const removeBtn = event.target.closest('button[data-remove-id]');
      if (removeBtn) {
        removeItemById(removeBtn.dataset.removeId);
        return;
      }
      const jumpBtn = event.target.closest('button[data-jump-state]');
      if (jumpBtn) {
        const stateId = jumpBtn.dataset.jumpState;
        closeDrawer();
        selectState(stateId, { scrollToDetail: true });
      }
    });

    el.copyChecklistBtn.addEventListener('click', copyChecklist);
    if (el.whatsappChecklistBtn) {
      el.whatsappChecklistBtn.addEventListener('click', shareChecklistWhatsApp);
    }
    if (el.mobileStateSelect) {
      el.mobileStateSelect.addEventListener('change', () => {
        const val = el.mobileStateSelect.value;
        if (val) selectState(val, { scrollToDetail: true });
      });
    }
    if (el.mobileJumpBtn) {
      el.mobileJumpBtn.addEventListener('click', () => {
        el.detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    el.clearCheckedBtn.addEventListener('click', clearCheckedItems);
    el.clearAllBtn.addEventListener('click', clearAllItems);
  }

  async function init() {
    state.shoppingList = loadShoppingList();
    state.exploredIds = loadExplored();
    bindEvents();
    renderShoppingBadge();
    renderDrawer();

    try {
      const [specRes, mapRes] = await Promise.all([
        fetch(DATA_URL, { cache: 'no-cache' }),
        fetch(MAP_URL, { cache: 'no-cache' }),
      ]);
      if (!specRes.ok) throw new Error(`HTTP ${specRes.status} loading ${DATA_URL}`);
      if (!mapRes.ok) throw new Error(`HTTP ${mapRes.status} loading ${MAP_URL}`);

      const [data, mapData] = await Promise.all([specRes.json(), mapRes.json()]);
      if (!Array.isArray(data) || data.length === 0) throw new Error('Specialties dataset is empty.');

      state.statesData = data;
      state.mapData = mapData;
      applyUrlParams();
      if (!state.statesData.some((s) => s.id === state.selectedStateId)) {
        state.selectedStateId = state.statesData[0].id;
      }
      state.exploredIds.add(state.selectedStateId);

      renderCatalogStats();
      renderAll();
    } catch (error) {
      el.catalogStats.textContent = 'Dataset unavailable';
      el.workspace.hidden = true;
      el.loadError.hidden = false;
      el.loadError.innerHTML = `<strong>Unable to load atlas datasets.</strong> If you opened <code>index.html</code> directly via <code>file://</code>, serve the folder over HTTP (for example: <code>python3 -m http.server 8000</code>).<br><small>${escapeHtml(error.message)}</small>`;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
