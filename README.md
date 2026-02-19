# NexusStore — Product Cards Challenge

Responsive product card layout built with HTML, CSS and vanilla JavaScript.  
No frameworks, no dependencies.

## Structure

```
acadia-ps/
├── products.json ← Single source of truth for all product data
├── splash.html ← Animated splash/loading screen
├── index.html ← Product grid (main page)
├── cart.html ← Cart + mock payment UI
├── styles.css ← All styles (tokens → components → responsive)
├── app.js ← Product page interactions
└── cart.js ← Cart page interactions
```

## Features

- **Splash screen**: animated logo + progress bar, auto-redirects after 2 s
- **Mobile-first** responsive grid: 1 col → 2 col (≥768 px) → 3 col (≥1024 px)
- **Search/filter**: debounced, case-insensitive, with result count and empty state
- **Add to Cart**: toggles button text/style, persists to `localStorage`
- **Add Sample Product**: dynamically inserts a new card with full JS support
- **Cart page**: quantity controls, remove items, re-calculates totals
- **Payment UI**: tabs: Card (with brand detection + validation), Pix (QR), Boleto
- **Mock payment**: simulates async processing + success/failure modal (85 % success)
- **Product data**: loaded from `products.json` via `fetch()`; `featured: true` renders the initial grid, remaining items feed "Add Sample Product"
- **Toast notifications**: non-intrusive feedback throughout
- **Accessibility**: `aria-*`, `role`, `aria-live`, visible focus, SR-only labels

> **Note:** `fetch()` requires an HTTP server (opening `index.html` via `file://` will not work).
> Always use `python3 -m http.server` locally or deploy to GitHub Pages.

## Run locally

```bash
cd acadia-ps
python3 -m http.server 8080
# Open http://localhost:8080/splash.html
```