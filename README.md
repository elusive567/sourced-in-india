# Sourced in India

An interactive, client-side **36-state & UT regional craft, GI, produce, and global export atlas** for India built with **plain HTML, CSS, and vanilla JavaScript** — zero external frameworks, build steps, or backend services.

Explore **all 28 Indian states and 8 union territories** on a real interactive SVG map of India, dive into **239 curated specialties** (**151 GI-tagged** and **88 non-GI regional icons**), discover what every state produces and exports globally, follow curated Craft Trails including **Online & Amazon Picks**, and build a persistent shopping checklist with direct Google Maps and Amazon.in search links.

## Features

- **Interactive Geographic India Map (`India Map`)** — Real SVG boundaries for all 28 states & 8 union territories with clickable margin callouts for smaller UTs (`CH`, `DL`, `DN`, `GA`, `PY`, `LD`, `AN`, `SK`), hover tooltips showing top exports, zoom controls (`+`, `−`, `1×`), and a **Map Lens** toggle between **Region** colors and **GI Density** choropleth.
- **3-Way Explorer Switcher** — Switch seamlessly between **India Map**, a stylized 9×9 **Tile Map** (36 tiles), and an alphabetical **State List** displaying each state's top export and GI count.
- **Live Search & Smart Suggestions Dropdown** — Focus the search bar for curated GI, regional, produce, and export suggestions, or type for live grouped results across **States & UTs**, **Specialties**, and **Produces & Global Exports** (with full keyboard navigation).
- **Curated Craft & Export Trails** — Filter India along seven thematic journeys: *Silk Route*, *Spice & Tea Trail*, *Global Export Icons*, *Block Prints & Dyes*, *Metal, Stone & Clay*, *Travel Gifts (< ₹1,500)*, and *Online & Amazon Picks*.
- **Produces & Global Exports Dossier** — Every state displays clickable **What It Produces** tags (one click cross-searches India), structured **Key Global Exports** with destination markets, **Famous Craft & Trade Hubs**, and inline tabs (**All**, **GI-Tagged**, **Non-GI Regional**, **Global Exports**, **Online Picks**).
- **Local Bazaar + Online Links** — Every specialty links directly to authentic markets/emporiums via Google Maps, and high-demand online staples (`popularOnline: true`) include a quick **Search on Amazon.in** link alongside a **Popular Online** badge.
- **Interactive Discovery** — **"Surprise Me"** jumps to a random unexplored state/UT, and the header tracks your atlas progress (`Explored X / 36` saved in `localStorage` under `sourcedInIndiaExplored`).
- **Persistent Shopping List Drawer** — Save or remove any specialty, check items off, jump directly to a state, and copy the checklist (with GI/Regional status and indicative price ranges) with one click. Stored in `localStorage` under `sourcedInIndiaList`.
- **Modern Dark Editorial Aesthetic** — Deep obsidian canvas (`#0E1116`), elevated charcoal cards (`#161B22`), saffron-terracotta accent (`#E26D45`), crisp off-white typography (`#F3F4F6`), `Playfair Display` headings, and `DM Sans` body text.

## File Structure

```text
sourced-in-india/
├── index.html            # App shell, search suggestions, trails, 3-way map & drawer
├── styles.css            # Editorial block-print design system & responsive layouts
├── app.js                # Vanilla JS atlas logic, SVG map, lenses, trails & storage
├── data/
│   ├── specialties.json  # All 36 states & UTs, produces, exports & 239 specialties
│   └── india-map.json    # Compact SVG boundary paths & UT callout anchors (36 territories)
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
      "name": "Malabar & Tellicherry Black Pepper",
      "category": "Spices & Food",
      "giTagged": true,
      "popularOnline": true,
      "onlineQuery": "Tellicherry extra bold black pepper GI",
      "exportHighlight": "Iconic Spice Export — USA, EU & Japan",
      "priceRange": "₹280 – ₹980 / 250g",
      "trails": ["spice-tea", "global-exports", "amazon-bestsellers", "travel-gifts"],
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
- **`category`**: `"Textiles"`, `"Handicrafts"`, `"Spices & Food"`, `"Tea & Coffee"`, `"Jewelry"`, `"Beauty & Wellness"`
- **`trails`**: any subset of `"silk-route"`, `"spice-tea"`, `"global-exports"`, `"block-dye"`, `"metal-stone"`, `"travel-gifts"`, `"amazon-bestsellers"`
- **`giTagged`**: `true` (GI-registered heritage) or `false` (non-GI regional specialty)
- **`popularOnline`**: `true` or `false` (pair with concise `onlineQuery` when `true`)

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
- Always confirm store hours, seasonal harvest availability, and official GI / Silk Mark certifications locally.
