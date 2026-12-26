# Sourced in India

An interactive, client-side **36-state & UT regional craft, GI, produce, and global export atlas** for India built with **plain HTML, CSS, and vanilla JavaScript** — zero external frameworks, build steps, or backend services.

Explore **all 28 Indian states and 8 union territories** on a real interactive SVG map of India, dive into **530 individual specialties** (**294 GI-tagged** and **236 non-GI regional icons**) across **9 clean single-word categories** (`Textiles`, `Handicrafts`, `Spices`, `Food`, `Tea`, `Coffee`, `Jewelry`, `Beauty`, `Wellness`), complete with **town/village origin labels (`originCity`)**, **960px Wikimedia Commons photography**, click-to-zoom lightbox, harvest seasons, global export dossiers, curated Craft Trails including **Small-Town Gems** & **Online & Amazon Picks**, **Budget & Sort controls**, **Shareable URL deep links**, **Open Graph / Twitter social cards & JSON-LD**, an essential **Buyer's Field Guide**, and a persistent shopping checklist with **Trip Budget Estimator** & **WhatsApp sharing**.

## Features

- **Interactive Geographic India Map (`India Map`)** — Real SVG boundaries for all 28 states & 8 union territories with clickable margin callouts for smaller UTs (`CH`, `DL`, `DN`, `GA`, `PY`, `LD`, `AN`, `SK`), hover tooltips showing top exports, zoom controls (`+`, `−`, `1×`), a distinct 6-color mineral palette, and a **Map Lens** toggle between **Region** colors and **GI Density** choropleth.
- **Mobile Quick-Jump Bar** — On mobile & tablet screens (`< 1024px`), a compact state dropdown + **`<State> (N) ↓`** button appears right above the map so visitors can jump straight to any state's specialty cards in one tap.
- **Explorer Switcher** — Switch seamlessly between **India Map**, alphabetical **State List**, and a compact 9×9 **Tile Grid** icon button.
- **Visual-First 2-Column Gallery & Click-to-Zoom Lightbox** — Every specialty card represents one distinct item with a crisp **`960px` Wikimedia Commons** hero photo (`imageUrl` / `imageAlt`), overlay `Category`/`GI`/`+ List` controls, `originCity` town label, 2-line description, collapsible **`Buying tip ▾`**, and a compact **`Shop:`** pill strip (`Google Maps`, **deep-linked official emporiums**, and `Amazon ↗`).
- **Deep-Linked Verified Emporiums** — Official state & national craft portals (`GiTAGGED`, `Tribes India`, `Purbashree`, `Boyanika`, `Co-optex`, `Poompuhar`, `Biswa Bangla`) open straight to live-verified search results for the specialty keyword.
- **Budget Filter, Sort & Shareable URL Deep Links** — Filter any state by price (`All Budgets`, `Under ₹500`, `Under ₹2,000`, `₹5,000+`), sort by `Featured`, `GI-Tagged First`, `Price: Low → High`, or `Price: High → Low`, and share exact views via URL query params (`?state=tamil-nadu&cat=Handicrafts&q=...`) with one click on **`Share`**.
- **Buyer's Field Guide Modal** — One click from the header opens four practical tabs: **Authenticity Tests** (incl. bazaar haggling & commission-trap tips), **Seals & Emporiums** (15 official state/national emporiums), **Harvest Calendar** (seasonal produce & craft-fair jump pills), and **Customs & Packing**.
- **Live Precision-First Search & Smart Suggestions Dropdown** — Focus the search bar for curated GI, regional, produce, and export suggestions, or type for precision-first results across **States & UTs**, **Specialties**, **Small Towns/Origin Cities**, and **Produces & Global Exports**.
- **Curated Craft & Export Trails** — Filter India along eight thematic journeys: *Silk Route*, *Spice & Tea Trail*, *Global Export Icons*, *Block Prints & Dyes*, *Metal, Stone & Clay*, *Travel Gifts (< ₹1,500)*, *Online & Amazon Picks*, and *Small-Town Gems*.
- **Collapsible Produces & Exports Dossier** — Starts collapsed so specialty cards appear above the fold; expands to show clickable **What It Produces** tags, **Key Global Exports**, and **Famous Craft & Trade Hubs**.
- **Interactive Discovery** — **"Surprise Me"** jumps to a random unexplored state/UT, and the header tracks your atlas progress (`Explored X / 36` saved in `localStorage` under `sourcedInIndiaExplored`).
- **Persistent Shopping List Drawer, Trip Budget & WhatsApp Share** — Save or remove any specialty, check items off, jump directly to a state, view an automatic **Est. Trip Budget** (₹ min–max), copy the checklist, or share it directly via **WhatsApp**. Stored in `localStorage` under `sourcedInIndiaList`.
- **Rajasthani Deep Indigo Editorial Aesthetic** — Deep indigo Bagru block-print canvas (`#18305E`), frosted indigo cards, madder-terracotta accent (`#EA7548`), heritage gold GI badges (`#F5CF7E`), `Playfair Display` headings, and `DM Sans` body text.

## File Structure

```text
sourced-in-india/
├── index.html            # App shell, OG/Twitter/JSON-LD metadata, mobile bar, map, modals & drawer
├── styles.css            # Rajasthani deep indigo block-print & frosted indigo editorial theme
├── app.js                # Vanilla JS atlas logic, SVG map, Buyer's Guide, deep links & WhatsApp share
├── assets/
│   ├── og-card.png                  # 1200×630 social preview card (Open Graph / Twitter)
│   └── rajasthani-indigo-print.svg  # Seamless Bagru/Dabu deep indigo block-print background tile
├── data/
│   ├── specialties.json  # All 36 states & UTs, produces, exports & 530 specialties w/ originCity
│   └── india-map.json    # Compact SVG boundary paths & UT callout anchors (36 territories)
├── scripts/
│   └── generate-seo-pages.mjs # Generates 36 static SEO state pages, sitemap.xml & robots.txt
├── states/               # Pre-rendered static SEO landing pages for all 36 states & UTs
├── sitemap.xml           # XML sitemap covering homepage + all 36 state guides
├── robots.txt            # Crawler directives referencing sitemap.xml
├── .gitlab-ci.yml        # GitLab Pages static deployment pipeline
└── README.md             # Setup & data contribution guide
```

## Running Locally

Because `app.js` fetches `data/specialties.json` and `data/india-map.json`, serve the directory over a local HTTP server instead of opening `index.html` via `file://`:

```bash
# Python 3
python3 -m http.server 8000

# or Node.js
npx serve .
```

Then open `http://localhost:8000`.

## Deploying to GitLab Pages

`.gitlab-ci.yml` is pre-configured for **GitLab Pages**. Pushing to the default branch copies `index.html`, `styles.css`, `app.js`, `README.md`, and the entire `data/` directory into `public/`.

## How to Edit `data/specialties.json`

Each object in the top-level JSON array represents one state or union territory:

```json
{
  "id": "kerala",
  "code": "KL",
  "name": "Kerala",
  "type": "State",
  "capital": "Thiruvananthapuram",
  "region": "South",
  "tagline": "Tellicherry pepper, Kasavu cottons, Aranmula mirrors & Ayurveda",
  "gridPos": { "row": 8, "col": 2 },
  "produces": ["Malabar black pepper, cardamom & vanilla", "..."],
  "exports": [
    {
      "item": "Malabar Black Pepper, Cardamom & Spice Oils",
      "markets": "USA, EU, Japan, Middle East",
      "note": "Kochi has anchored the world's spice-extract trade for millennia."
    }
  ],
  "craftHubs": ["Kochi (Mattancherry)", "Balaramapuram", "Aranmula"],
  "specialties": [
    {
      "name": "Malabar Tellicherry Black Pepper",
      "originCity": "Thalassery",
      "category": "Spices",
      "giTagged": true,
      "popularOnline": true,
      "onlineQuery": "Tellicherry extra bold black pepper GI",
      "exportHighlight": "Iconic Spice Export — USA, EU & Japan",
      "priceRange": "₹280 – ₹980 / 250g",
      "bestSeason": "Dec – Feb (Harvest)",
      "imageUrl": "https://thumb.wikimedia.org/...",
      "imageAlt": "Malabar Tellicherry Black Pepper — Kerala",
      "trails": ["spice-tea", "global-exports", "amazon-bestsellers", "travel-gifts", "small-town-gems"],
      "description": "Sun-cured vine-ripened peppercorns...",
      "buyingTip": "Choose dense dark-brown Tellicherry Extra Bold peppercorns...",
      "places": [
        {
          "name": "Jew Town Spice Warehouses (Mattancherry)",
          "type": "Historic Spice Port",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Jew+Town+Spice+Market+Mattancherry+Kochi+Kerala+India"
        }
      ]
    }
  ]
}
```

### Valid Values

- **`region`**: `"North"`, `"West"`, `"Central"`, `"East"`, `"South"`, `"Northeast"`
- **`category`**: `"Textiles"`, `"Handicrafts"`, `"Spices"`, `"Food"`, `"Tea"`, `"Coffee"`, `"Jewelry"`, `"Beauty"`, `"Wellness"`
- **`trails`**: any subset of `"silk-route"`, `"spice-tea"`, `"global-exports"`, `"block-dye"`, `"metal-stone"`, `"travel-gifts"`, `"amazon-bestsellers"`, `"small-town-gems"`
- **`originCity`**: town, village, or district name (searchable and shown on card meta lines)
- **`giTagged`**: `true` (GI-registered heritage) or `false` (non-GI regional specialty)
- **`popularOnline`**: `true` or `false` (pair with concise `onlineQuery` when `true`)
- **`bestSeason`**: `"Year-round"` or a concise harvest/buying window string (e.g., `"Oct – Nov (Harvest)"`)
- **`imageUrl` / `imageAlt`**: Wikimedia Commons / Wikipedia thumbnail HTTPS URL and descriptive alt text

### 9×9 Tile Map Grid (All 36 States & UTs)

```text
Col:   1     2     3     4     5     6     7     8     9
Row 1: ·     ·     ·    [JK]  [LA]   ·     ·     ·     ·
Row 2: ·    [PB]  [CH]  [HP]  [UK]   ·     ·     ·     ·
Row 3: ·     ·    [HR]  [DL]  [UP]  [SK]   ·    [AR]   ·
Row 4: ·    [RJ]  [MP]  [BR]  [WB]   ·    [AS]  [NL]   ·
Row 5: [GJ] [MH]  [CG]  [JH]  [OD]   ·    [ML]  [MN]   ·
Row 6: [DN] [GA]  [TS]  [AP]   ·     ·    [TR]  [MZ]   ·
Row 7: ·    [KA]  [TN]  [PY]   ·     ·     ·     ·     ·
Row 8: ·    [KL]   ·     ·     ·     ·     ·     ·     ·
Row 9: [LD]  ·     ·     ·     ·     ·     ·    [AN]   ·
```

*(Cells `(7,1)–(8,1)` and `(7,5)–(8,6)` hold cartographic water labels in the Tile Map view.)*

## Attribution & License Notes

- Geographic boundary paths in `data/india-map.json` are simplified from [DataMeet](https://projects.datameet.org/maps/) / [covid19india](https://github.com/covid19india/covid19india-react) India state & UT TopoJSON (MIT License).
- Specialty thumbnail photos are sourced from [Wikimedia Commons](https://commons.wikimedia.org/) / Wikipedia PageImages under their respective Creative Commons / public domain licenses.
- Always confirm store hours, seasonal harvest availability, customs restrictions, and official GI / Silk Mark certifications locally.
