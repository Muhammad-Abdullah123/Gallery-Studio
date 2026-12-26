# Gallery Studio

A cinematic, responsive photography gallery built with semantic HTML, modern CSS, and vanilla JavaScript. Gallery Studio presents a curated collection of 50 locally bundled images across five visual categories, with fast client-side discovery and an immersive fullscreen viewer.

## Overview

Gallery Studio is designed as a polished frontend project: a dark emerald visual system, animated aurora-inspired ambience, responsive image layouts, and practical gallery interactions without a frontend framework.

### Highlights

- **50 curated images** organised into five collections.
- **Category filters** for Nature & Landscapes, Architecture & Cities, Wildlife & Animals, Travel & Adventure, and Art & Abstract.
- **Live search** across image titles, categories, and tags.
- **Sorting** by newest, oldest, and alphabetical order.
- **Saved favorites** persisted in the current browser with `localStorage`.
- **Fullscreen lightbox** with previous/next navigation, image details, zoom, and drag-to-pan.
- **Keyboard support** for lightbox navigation and closing.
- **Responsive layout** with mobile navigation and adaptive gallery cards.
- **Motion preferences** respected through `prefers-reduced-motion`.
- **Graceful image fallbacks**, lazy-loaded gallery images, and loading skeletons.

## Preview

The application starts at the root `index.html` entry point. Run it locally using the steps below to explore the complete experience.

## Tech Stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic page structure and accessible controls |
| CSS3 | Responsive layouts, visual theme, transitions, and animations |
| JavaScript (ES modules) | Gallery rendering, filtering, sorting, favorites, and lightbox interactions |
| Vite | Local development server and production build |
| Node.js test runner + tsx | Unit tests for framework-independent gallery logic |

The gallery itself is implemented with vanilla JavaScript. React and Tailwind-related packages remain in the Vite starter configuration but are not used to render the current gallery interface.

## Project Structure

```text
Gallery-Studio/
├── index.html                  # Main application markup
├── css/
│   ├── animations.css          # Aurora, reveal, and loading animations
│   └── style.css               # Theme, gallery layout, and responsive styles
├── js/
│   ├── aurora-canvas.js        # Animated hero canvas
│   ├── gallery-data.js         # Image records and category definitions
│   ├── gallery-logic.js        # Search, filtering, sorting, and favorites helpers
│   ├── gallery-logic.test.ts   # Unit tests for gallery logic
│   └── script.js               # DOM rendering and interaction controller
├── src/
│   └── assets/
│       └── images/
│           └── plates/         # 50 locally bundled JPG images
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Getting Started

### Requirements

- Node.js **20.19+** or **22.12+**
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (the project is configured to use port `3000`).

### Run the tests

```bash
npm test
```

### Create a production build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## How to Use

1. Choose a category to narrow the collection.
2. Search by a photo title, category name, or tag.
3. Change the sort order to explore the collection.
4. Select a gallery card to open the fullscreen viewer.
5. Use the viewer controls or keyboard arrows to move between the currently visible results.
6. Save images with the heart control. Favorites remain in the same browser until its site data is cleared.

### Lightbox Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Previous / next image |
| `Esc` | Close the lightbox |
| `+` or `=` | Zoom in |
| `-` | Zoom out |

Click the image to toggle zoom. When zoomed in, drag the image to inspect different areas.

## Notes & Limitations

- Favorites are stored locally in the browser; they are not synced between devices.
- The project does not currently include user accounts, image uploads, a remote database, or an administration dashboard.
- The download control is displayed only for records marked as downloadable in `js/gallery-data.js`. Before publishing or distributing the site, confirm that each downloadable image has the required usage rights and attribution.
- Camera and location details are gallery metadata supplied with the image records; they should not be treated as verified EXIF data unless independently confirmed.
- The `.env.example` file is inherited configuration scaffolding. The current gallery UI does not require a Gemini API key.

## Quality Checks

Run the automated gallery-logic tests and production build before submitting changes:

```bash
npm test
npm run build
```

For UI changes, also check the page at narrow mobile, tablet, and desktop widths; verify keyboard operation, reduced-motion behavior, image fallbacks, and browser-console output.

## Contributing

1. Create a feature branch.
2. Keep changes focused and consistent with the existing vanilla JavaScript architecture.
3. Run `npm test` and `npm run build`.
4. Describe the change and include screenshots for visual updates when opening a pull request.

## License

No repository license is currently declared. Contact the project owner before reusing the application code or bundled image assets.
