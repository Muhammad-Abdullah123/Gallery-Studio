# Gallery Studio

A modern, responsive photography gallery built with **HTML5, CSS3, and vanilla JavaScript**. Gallery Studio brings a curated collection of 50 locally bundled images into an immersive browsing experience, with category discovery, live search, sorting, saved favorites, and a fullscreen image viewer.

<p align="center">
  <strong>Explore. Discover. Experience every image.</strong>
</p>

## Project Overview

Gallery Studio is a frontend project focused on visual presentation, smooth interactions, and responsive design. Its dark emerald interface combines an aurora-inspired animated hero with a clean image-browsing experience. The gallery runs on vanilla JavaScript rather than a frontend UI framework.

## Features

| Feature | Description |
| --- | --- |
| Image collection | Browse 50 locally bundled images across five categories. |
| Category filters | Explore Nature & Landscapes, Architecture & Cities, Wildlife & Animals, Travel & Adventure, and Art & Abstract. |
| Live search | Find images by title, category, or tags. |
| Sorting | Arrange results by newest, oldest, or alphabetical order. |
| Favorites | Save preferred images; selections persist in the current browser using `localStorage`. |
| Fullscreen lightbox | Open an image with previous/next navigation and image information. |
| Zoom and pan | Zoom into an image and drag to inspect it. |
| Keyboard controls | Navigate and close the lightbox without relying only on a mouse. |
| Responsive layout | Adapt the navigation and gallery layout to mobile, tablet, and desktop screens. |
| Motion-aware interface | Respect the user's `prefers-reduced-motion` setting. |
| Loading and error states | Display loading skeletons and graceful image fallbacks. |

## Technology Stack

- **HTML5** — semantic page structure and accessible controls
- **CSS3** — responsive layouts, theme styling, transitions, and animations
- **Vanilla JavaScript (ES modules)** — gallery data, rendering, filtering, sorting, favorites, and viewer interactions
- **Vite** — local development server and production build
- **Node.js test runner + tsx** — tests for the gallery logic module

> The current gallery interface is implemented with vanilla JavaScript. React and Tailwind-related packages remain in the starter dependency configuration but are not used to render the gallery UI.

## Project Structure

```text
Gallery-Studio/
├── index.html
├── css/
│   ├── animations.css
│   └── style.css
├── js/
│   ├── aurora-canvas.js
│   ├── gallery-data.js
│   ├── gallery-logic.js
│   ├── gallery-logic.test.ts
│   └── script.js
├── src/
│   └── assets/
│       └── images/
│           └── plates/          # Locally bundled gallery images
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### Main Modules

- `index.html` — page structure and gallery interface.
- `css/style.css` — visual theme, layout, responsive rules, and component styling.
- `css/animations.css` — animated visual effects and loading/reveal animations.
- `js/gallery-data.js` — image records and category information.
- `js/gallery-logic.js` — reusable search, filter, sort, favorite, and navigation logic.
- `js/script.js` — connects gallery logic to the DOM and handles user interactions.
- `js/aurora-canvas.js` — animated canvas effect used in the hero area.
- `js/gallery-logic.test.ts` — automated tests for gallery logic.

## Getting Started

### Prerequisites

- Node.js **20.19+** or **22.12+**
- npm (included with Node.js)

Check your installed versions:

```bash
node --version
npm --version
```

### 1. Clone the repository

```bash
git clone https://github.com/Muhammad-Abdullah123/Gallery-Studio.git
cd Gallery-Studio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite. The development server is configured to use port `3000`.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm test` | Run the gallery logic test suite. |
| `npm run build` | Generate the production build. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run the configured TypeScript check. |

### Production build

Run the checks and create the production bundle:

```bash
npm test
npm run lint
npm run build
```

The generated production files are placed in the `dist/` directory.

## Using the Gallery

1. Select a category to filter the collection.
2. Enter a title, category, or tag in the search field.
3. Choose a sorting option to change the result order.
4. Select an image card to open the fullscreen viewer.
5. Use the viewer controls to move between the currently displayed results.
6. Select the favorite control to save an image for later.

### Lightbox Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | View the previous or next image. |
| `Esc` | Close the lightbox. |
| `+` or `=` | Zoom in. |
| `-` | Zoom out. |

Click the image to toggle zoom. When zoomed in, drag the image to inspect different areas.

## Design and Accessibility Notes

- The interface uses a dark emerald visual direction with contrasting accent colors.
- Layouts adapt to different viewport sizes.
- Semantic HTML and visible focus styling support more accessible navigation.
- Reduced-motion preferences are considered by the animation styles.
- Keyboard shortcuts provide an alternative to pointer-based lightbox controls.

Accessibility should still be checked in real browsers, especially focus movement when opening and closing the lightbox and operation with keyboard-only navigation.

## Current Scope and Limitations

- Favorites are stored in the current browser only; they are not synced across devices.
- The project does not currently provide user accounts, remote image uploads, a database, or an administration dashboard.
- The download control depends on the downloadable flag in `js/gallery-data.js`. Confirm image permissions, license terms, and attribution requirements before enabling redistribution.
- Camera and location details are supplied as gallery metadata and should not be treated as verified EXIF information unless independently checked.
- The `.env.example` file is inherited project scaffolding; the current gallery interface does not require a Gemini API key.

## Recommended Verification

Before publishing changes, run:

```bash
npm test
npm run lint
npm run build
```

For visual changes, also verify:

- Mobile, tablet, and desktop layouts.
- Search, category filters, sorting, and favorites.
- Lightbox controls, zoom, pan, and keyboard navigation.
- Broken-image fallback behavior.
- Reduced-motion behavior and browser console output.

## Contributing

Contributions and constructive feedback are welcome.

1. Create a feature branch for your change.
2. Keep changes focused and follow the existing vanilla JavaScript structure.
3. Use clear names and small, reusable functions.
4. Run the relevant tests and production build.
5. Include a concise description and screenshots for visual changes when opening a pull request.

## License and Image Rights

No open-source license is currently declared for this repository. Unless a license is added, do not assume that the source code or bundled images are free to reuse. Check the rights and attribution requirements for each image before redistribution.

---

**Built as a frontend gallery project with a focus on visual storytelling, responsive experiences, and clean JavaScript architecture.**
