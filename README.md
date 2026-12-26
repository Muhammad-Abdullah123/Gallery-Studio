# Gallery Studio — Immersive Visual Gallery

Gallery Studio is a dark emerald editorial photography platform crafted with semantic HTML5, modern CSS3, and vanilla ES6+ JavaScript. Built around a Dark Emerald + Mint palette (`#06110E`, `#0C1F1A`, `#10B981`, `#6EE7B7`, `#F2FBF7`, `#96B5AA`), it showcases **50 unique local plates** (10 per category across 5 themed collections) with aurora ambiance, floating particles, live search across titles/categories/tags, sorting, persistent `localStorage` favorites, and a fullscreen lightbox with zoom, pan, and conditional downloads.

## Features

- **Immersive Hero Section**: Animated aurora gradient layers, floating light particle `<canvas>` powered by `requestAnimationFrame`, glowing gradient CTAs, and an animated 3-photo collage.
- **5 Categories + Favorites (50 Unique Plates)**:
  - `All Images` (50)
  - `Favorites` (saved via `localStorage`)
  - `Nature & Landscapes` (10)
  - `Architecture & Cities` (10)
  - `Wildlife & Animals` (10)
  - `Travel & Adventure` (10)
  - `Art & Abstract` (10)
- **Live Search & Sorting**: Case-insensitive search across **title, category, and tags**, paired with **Newest first**, **Oldest first**, and **Alphabetical (A–Z)** sorting plus friendly empty states.
- **Favorites Persistence**: Toggle favorite hearts from either gallery cards or the fullscreen lightbox; saved IDs persist across page refreshes using `localStorage` with safe error handling.
- **Fullscreen Lightbox Viewer**: Previous/Next buttons, counter (`1 / 50`), title, description, tags, EXIF details, **zoom controls (`100%`–`300%`) + click-to-zoom + drag-pan**, **conditional download button** (only shown for permitted open-license plates), keyboard shortcuts (`ArrowRight`, `ArrowLeft`, `Escape`, `+`, `-`), outside-click close, and body scroll locking.
- **Animations & Accessibility**: Shimmer skeleton loaders, staggered card entrances, scroll-reveal sections, neon hover borders, lazy loading, graceful broken-image fallback surfaces, semantic HTML landmarks, and `prefers-reduced-motion` support.
- **Responsive Across All Breakpoints**: Tuned for `320px`, `375px`, `768px`, `1024px`, `1440px`, and `1920px` displays with zero horizontal overflow.

## Project Structure

```text
gallery-studio/
├── index.html                  # Semantic HTML5 layout & fullscreen lightbox dialog
├── css/
│   ├── animations.css          # Aurora drift, collage float, skeletons & scroll reveals
│   └── style.css               # Dark Emerald + Mint theme, responsive grid & lightbox styling
├── js/
│   ├── aurora-canvas.js        # Live aurora ribbon & floating particle field module
│   ├── gallery-data.js         # 50 structured photo records across 5 categories
│   ├── gallery-logic.js        # Pure filtering, sorting, favorites, & navigation logic
│   ├── gallery-logic.test.ts   # Unit tests via node:test
│   └── script.js               # DOM controller, skeletons, zoom/pan & localStorage sync
├── src/assets/images/
│   └── plates/                 # 50 unique locally bundled high-resolution JPG plates
└── README.md
```

## Running Locally & Testing

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

Run unit tests:
```bash
npx --yes tsx --test js/gallery-logic.test.ts
```

Build for production:
```bash
npm run build
```

## Verification Summary

- Verified all 5 categories contain 10 unique records (50 unique IDs and image files).
- Verified live title/category/tag search, Newest/Oldest/Alphabetical sorting, empty state recovery, `localStorage` favorites persistence across reloads, lightbox zoom/pan, conditional download visibility, keyboard navigation, responsive layout across `320px`–`1920px`, and zero console errors.
