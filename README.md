# Sourced in India

An interactive, client-side regional shopping and craft atlas for India built with **plain HTML, CSS, and vanilla JavaScript** — zero external frameworks, build steps, or backend services.

Explore **33 Indian states and union territories**, discover Geographical Indication (GI) tagged textiles, handicrafts, spices, teas, jewelry, and wellness traditions, look up authentic markets and government emporiums directly on Google Maps, and save items to a persistent shopping checklist.

## Features

- **Stylized 9×9 Tile Map & State List Toggle** — Color-coded by region using natural-dye inspired pigments, with instant switching to an alphabetical State List view.
- **Cross-India Search & Filtering** — Live search across state names, items, descriptions, buying tips, and markets, paired with region filter pills, category filter chips, and a **GI-Tagged Only** toggle.
- **Curated State Detail Cards** — Displays GI heritage badges, practical authenticity and buying tips, and direct **Open in Google Maps** links opening in a new tab.
- **Persistent Shopping List Drawer** — Save or remove any specialty to *My India Shopping List*, check items off, jump back to any state, and copy the entire checklist as clean formatted text with one click. Persisted in `localStorage` under the key `sourcedInIndiaList`.
- **Editorial Block-Print Aesthetic** — Parchment canvas (`#FBF7F0`), terracotta accent (`#C25232`), deep indigo ink (`#1F2A37`), hairline borders, subtle paper grain, `Playfair Display` headings, and `DM Sans` body typography.
- **Mobile-Friendly** — Stacks the explorer and detail views cleanly on tablets and phones with full-height drawer navigation.

## File Structure

```text
sourced-in-india/
├── index.html            # App shell, search/filter bar, map/list toggle, detail panel & drawer
├── styles.css            # Warm editorial block-print design system & responsive layouts
├── app.js                # Client-side state, filtering, rendering & localStorage checklist
├── data/
│   └── specialties.json  # Curated dataset of 33 Indian states & UTs
├── .gitlab-ci.yml        # GitLab Pages static deployment pipeline
└── README.md             # Setup & data contribution guide
```

## Running Locally

Because `app.js` loads `data/specialties.json` via `fetch()`, serve the folder over a local HTTP server instead of opening `index.html` directly via `file://`:

```bash
# Python 3
python3 -m http.server 8000

# or Node.js
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Deploying to GitLab Pages

This repository includes a `.gitlab-ci.yml` configured for **GitLab Pages**. Once pushed to GitLab on the default branch (`main`), the `pages` job copies the static assets (`index.html`, `styles.css`, `app.js`, `README.md`, and `data/`) into `public/` and publishes the site automatically.

## How to Edit `data/specialties.json`

`data/specialties.json` is a top-level JSON array of state/UT objects. No code changes are required when adding new states, specialties, or shops — just keep valid JSON and follow the schema below.

### Valid Values

- **`region`** (must be one of):
  - `"North"`, `"West"`, `"Central"`, `"East"`, `"South"`, `"Northeast"`
- **`category`** (must be one of):
  - `"Textiles"`, `"Handicrafts"`, `"Spices & Food"`, `"Tea & Coffee"`, `"Jewelry"`, `"Beauty & Wellness"`
- **`giTagged`**: `true` or `false`
- **`gridPos`**: `{ "row": 1..9, "col": 1..9 }` (1-indexed, must be unique per state/UT)

### 1. Adding a New State or Union Territory

Pick an unused `(row, col)` cell in the 9×9 grid:

```text
Col:   1     2     3     4     5     6     7     8     9
Row 1: ·     ·     ·    [JK]  [LA]   ·     ·     ·     ·
Row 2: ·     ·    [PB]  [HP]  [UK]   ·     ·     ·     ·
Row 3: ·     ·    [HR]  [DL]  [UP]  [SK]   ·    [AR]   ·
Row 4: ·    [RJ]  [MP]  [BR]  [WB]   ·    [AS]  [NL]   ·
Row 5: [GJ] [MH]  [CG]  [JH]  [OD]   ·    [ML]  [MN]   ·
Row 6: ·    [GA]  [TS]  [AP]   ·     ·    [TR]  [MZ]   ·
Row 7: ·    [KA]  [TN]  [PY]   ·     ·     ·     ·     ·
Row 8: ·    [KL]   ·     ·     ·     ·     ·     ·     ·
Row 9: ·     ·     ·     ·     ·     ·     ·    [AN]   ·
```

*(Note: cells `(7,1)–(8,1)` and `(7,5)–(8,6)` hold the cartographic water labels for the Arabian Sea and Bay of Bengal.)*

Append a new object to the JSON array:

```json
{
  "id": "lakshadweep",
  "code": "LD",
  "name": "Lakshadweep",
  "region": "South",
  "tagline": "Coconut-shell crafts, tuna delicacies & coral-island textiles",
  "gridPos": { "row": 9, "col": 1 },
  "specialties": [
    {
      "name": "Island Coconut-Husk Coir Craft",
      "category": "Handicrafts",
      "giTagged": false,
      "description": "Hand-twisted coir mats, woven baskets, and coastal home decor crafted from sun-cured island coconut husk.",
      "buyingTip": "Look for tightly braided golden coir fibers with neat cotton-bound edges.",
      "places": [
        {
          "name": "Kavaratti Craft Cooperative",
          "type": "Local Cooperative",
          "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Kavaratti+Island+Market+Lakshadweep+India"
        }
      ]
    }
  ]
}
```

### 2. Adding a Specialty to an Existing State

Find the state entry by its `id` and append a new object inside its `"specialties"` array:

```json
{
  "name": "Kota Doria Sarees",
  "category": "Textiles",
  "giTagged": true,
  "description": "Feather-light handwoven cotton-silk sarees distinguished by airy square checks called khat.",
  "buyingTip": "Hold the weave to sunlight to see crisp uniform square khat grid checks woven on a pit loom.",
  "places": [
    {
      "name": "Kaithoon Weavers Village (Kota)",
      "type": "Craft Village",
      "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Kaithoon+Kota+Doria+Weavers+Rajasthan+India"
    }
  ]
}
```

### 3. Adding a Shop, Market, or Emporium

Inside any specialty's `"places"` array, add a new object with a properly URL-encoded Google Maps search URL:

```json
{
  "name": "Kripal Kumbh (Bani Park)",
  "type": "Artisan Studio",
  "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Kripal+Kumbh+Jaipur+Rajasthan+India"
}
```

Replace spaces with `+` (or use `encodeURIComponent`) after `https://www.google.com/maps/search/?api=1&query=`.

### Quick Validation Command

Before committing changes to `data/specialties.json`, verify valid JSON syntax and check for duplicate coordinates:

```bash
node -e "
const data = require('./data/specialties.json');
const coords = new Set();
for (const s of data) {
  const key = s.gridPos.row + ',' + s.gridPos.col;
  if (coords.has(key)) throw new Error('Duplicate gridPos ' + key + ' at ' + s.id);
  coords.add(key);
}
console.log('Valid:', data.length, 'states & UTs,', coords.size, 'unique tiles');
"
```
