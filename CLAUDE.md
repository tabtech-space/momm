# Momm — AI Integration Guide (CLAUDE.md)

This document describes the **Momm** codebase so an AI assistant can integrate Figma designs via MCP, extend the design system, and produce consistent HTML/CSS/JS output. Momm is a static, Finsweet Client-First-inspired HTML/CSS starter. There is no React/Vue build step.

---

## 1. Project Overview

| Item | Value |
|------|-------|
| Type | Static marketing site / HTML starter |
| Repo | `https://github.com/tabtech-space/momm` |
| Root | `momm/` |
| Start command | `npm start` → `node serve.js` → `http://localhost:8080` |
| Build system | None — no bundler, no transpilation |
| Deployment | Vercel static (`vercel.json`) |

### Key files

```text
momm/
├── index.html              # Marketing homepage
├── style-guide.html        # Full token/class reference
├── components.html         # Button, card, form demos
├── naming.html             # Naming convention examples
├── licenses.html           # License notes
├── serve.js                # Static dev server (port 8080)
├── package.json            # npm scripts + devDeps only (jszip, playwright)
├── vercel.json             # Vercel static/GitHub deploy config
├── styles/
│   ├── momm.css            # Core tokens + reset + utilities + components
│   └── style-guide.css     # Page-specific/component demo styles
├── scripts/
│   ├── nav.js              # Mobile nav + work lightbox + instagram player
│   └── lenis.js            # Smooth-scroll initializer
└── assets/images/          # SVG assets only (PNG/JPG excluded by .gitignore)
```

---

## 2. Design System Structure

### 2.1 Token definitions

All design tokens live as **CSS custom properties** in the `:root` block at the top of `styles/momm.css`.

**File:** `styles/momm.css` (lines 3–122)

```css
:root {
  /* Colors */
  --color--primary-100: #e8eaf6;
  --color--primary-200: #c5cae9;
  --color--primary-500: #3f51b5;
  --color--primary-600: #3949ab;
  --color--primary-700: #303f9f;

  --color--neutral-100: #ffffff;
  --color--neutral-200: #f5f5f5;
  --color--neutral-300: #e0e0e0;
  --color--neutral-400: #9e9e9e;
  --color--neutral-500: #616161;
  --color--neutral-600: #424242;
  --color--neutral-700: #212121;

  --color--background-primary: var(--color--neutral-100);
  --color--background-secondary: var(--color--neutral-200);
  --color--text-primary: var(--color--neutral-700);
  --color--text-secondary: var(--color--neutral-500);
  --color--text-link: var(--color--primary-600);
  --color--border-primary: var(--color--neutral-300);

  /* Typography */
  --font-family--primary: Georgia, "Times New Roman", serif;
  --font-family--secondary: "Instrument Serif", Georgia, serif;
  --font-family--heading: "Instrument Serif", Georgia, serif;

  --font-size--huge: 6rem;        /* 96px */
  --font-size--xxlarge: 3.5rem;   /* 56px */
  --font-size--xlarge: 2.375rem;  /* 38px */
  --font-size--large: 1.75rem;    /* 28px */
  --font-size--medium: 1.25rem;   /* 20px */
  --font-size--regular: 1rem;     /* 16px */
  --font-size--small: 0.875rem;
  --font-size--tiny: 0.75rem;

  --line-height--tiny: 1.25;
  --line-height--small: 1.4;
  --line-height--regular: 1.32;
  --line-height--medium: 1.3;
  --line-height--large: 1.0;

  --font-weight--light: 300;
  --font-weight--normal: 400;
  --font-weight--medium: 500;
  --font-weight--semibold: 600;
  --font-weight--bold: 700;
  --font-weight--xbold: 800;

  /* Spacing */
  --spacing--xxtiny: 0.125rem;
  --spacing--xtiny: 0.25rem;
  --spacing--tiny: 0.5rem;
  --spacing--xxsmall: 0.75rem;
  --spacing--xsmall: 1rem;
  --spacing--small: 1.5rem;
  --spacing--medium: 2rem;
  --spacing--large: 2.5rem;
  --spacing--xlarge: 3rem;
  --spacing--xxlarge: 4rem;
  --spacing--huge: 5rem;
  --spacing--xhuge: 6rem;
  --spacing--xxhuge: 8rem;

  /* Containers */
  --container--small: 48rem;
  --container--medium: 64rem;
  --container--large: 82rem;

  /* Section padding */
  --section-padding--small: 3rem;
  --section-padding--medium: 5rem;
  --section-padding--large: 8rem;

  /* Radius */
  --radius--small: 0.25rem;
  --radius--medium: 0.5rem;
  --radius--large: 0.75rem;
  --radius--pill: 100px;

  /* Shadows */
  --shadow--small: 0 1px 2px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow--medium: 0 4px 6px rgba(0, 0, 0, 0.07), 0 10px 15px rgba(0, 0, 0, 0.1);
  --shadow--large: 0 10px 25px rgba(0, 0, 0, 0.1), 0 20px 40px rgba(0, 0, 0, 0.05);

  /* Dark mode */
  --color--dark-background-primary: #121212;
  --color--dark-background-secondary: #1e1e1e;
  --color--dark-text-primary: #f5f5f5;
  --color--dark-text-secondary: #b0b0b0;
  --color--dark-border-primary: #333333;

  /* Transitions */
  --transition--fast: 150ms ease;
  --transition--base: 250ms ease;
}
```

### 2.2 Token format / structure

- Tokens are **plain CSS variables**, not JSON/YAML.
- Naming pattern: `--category--name` or `--category--name-variant`.
  - Primitives: `--color--primary-600`, `--spacing--large`
  - Semantic: `--color--text-primary`, `--color--background-secondary`
- The design system uses **rem units** based on `html { font-size: 16px; }`.
- No token transformation system (Style Dictionary, Tailwind config, etc.) is in place.

### 2.3 How to add or change a token

1. Add the primitive value in `:root` of `styles/momm.css`.
2. Map it to a semantic variable if needed (e.g. `--color--text-accent`).
3. Add helper classes like `.text-color-accent` / `.background-color-accent` in the **Color helpers** section.

---

## 3. Component Library

### 3.1 Component architecture

Momm has **no JavaScript framework**. Components are:

- Plain HTML blocks with CSS classes.
- Components are defined in `styles/momm.css` and documented in `components.html` and `style-guide.html`.
- JavaScript behavior is written as small vanilla IIFE scripts, mostly in `scripts/nav.js`.

### 3.2 Available components

| Component | Key classes | Location |
|-----------|-------------|----------|
| Page wrapper | `.page-wrapper`, `.main-wrapper` | `momm.css` |
| Container | `.container-large`, `.container-medium`, `.container-small` | `momm.css` |
| Padding | `.padding-global`, `.padding-section-*` | `momm.css` |
| Navigation | `.nav`, `.nav_layout`, `.nav_menu`, `.nav_link`, `.nav_cta` | `momm.css` + `nav.js` |
| Footer | `.footer`, `.footer-component`, `.footer-top`, `.footer-bottom` | `momm.css` |
| Hero | `.section-hero`, `.hero-component`, `.hero-button` | `momm.css` |
| Brand cards | `.section-brand`, `.brand-component`, `.brand-card` | `momm.css` |
| Work / portfolio | `.section-work`, `.work-component`, `.history-detail-row`, `.work-lightbox_*` | `momm.css` + `nav.js` |
| Services marquee | `.section-services-marquee`, `.services-marquee-item` | `momm.css` |
| Testimonials | `.section-testimonial`, `.testimonial-component`, `.testimonial-card` | `momm.css` + Swiper |
| About | `.section-home-about`, `.home-about-component`, `.home-about-text` | `momm.css` |
| CTA | `.section-home-cta`, `.home-cta-inner` | `momm.css` |
| Contact | `.section-home-contact`, `.contact-component` | `momm.css` |
| Instagram marquee | `.section-home-instagram`, `.instagram-marquee`, `.instagram-video` | `momm.css` + `nav.js` |
| Buttons | `.button`, `.button-group` | `momm.css` |
| Forms | `.form_component`, `.form_input`, `.form_label` | `momm.css` |
| Cards | `.card`, `.card_image`, `.card_content` | `style-guide.css` |
| Feature cards | `.feature_card`, `.feature_icon` | `style-guide.css` |

### 3.3 Page sections in `index.html`

| Section class | Purpose | Notable classes / data |
|---|---|---|
| `.section-hero` | Homepage hero | `.hero-component`, `.hero-shape`, `.hero-bottom-shape`, `.hero-button`, `.hero-button-group` |
| `.section-brand` | Brand cards grid | `.brand-component`, `.brand-grid`, `.brand-card`, `.brand-card_visual`, `.brand-card_bg` |
| `.section-logo` | Trusted-by marquee | `.logo-component`, `.logo-marquee`, `.logo-marquee-track` |
| `.section-work` | Work index hover list | `.work-component.is-hover-index`, `.history-detail-row` with `data-preview-image` / `data-video` |
| `.section-services-marquee` | Animated services marquee | `.services-marquee--right-to-left`, `.services-marquee--left-to-right`, `.services-marquee-item--blue/yellow/pink/orange` |
| `.section-testimonial` | Swiper testimonial slider | `.testimonial-slider`, `.testimonial-card`, `.testimonial-read-toggle` |
| `.section-home-about` | Scroll-reveal text | `#home-about-text`, `.home-about-text p` |
| `.section-home-hero-video` | Full-width video placeholder | `.home-hero-video-image` |
| `.section-home-cta` | CTA banner | `.home-cta-inner`, `.home-cta-image` |
| `.section-home-contact` | Contact / calendar | `.contact-component`, `.contact-calendar` |
| `.section-home-instagram` | Instagram marquee + inline video | `.instagram-marquee`, `.instagram-video` with `data-video` |
| `.footer` | Footer | `.footer-component`, `.footer-top`, `.footer-image`, `.footer-bottom`, `.footer-studio-text` |

### 3.4 Component markup anatomy

Every major section follows this exact nesting:

```html
<section class="section_name">
  <div class="padding-global padding-section-large">
    <div class="container-large">
      <div class="component_name">
        <!-- elements -->
      </div>
    </div>
  </div>
</section>
```

**Order:** `section → padding-global → container-* → component → elements`

### 3.5 Documentation pages

- `style-guide.html` — visual reference for tokens, spacing, typography, containers, grids.
- `components.html` — live demos of buttons, cards, forms, alerts.
- `naming.html` — naming rules and folder conventions.
- `README.md` — quick start, conventions, team workflow.

There is **no Storybook** or automated component test harness.

---

## 4. Frameworks & Libraries

### 4.1 UI framework

- **None.** The project is vanilla HTML, CSS, and JavaScript.
- No React, Vue, Svelte, or templating engine.

### 4.2 Styling libraries

- **None.** Plain CSS files.
- Inspired by Finsweet Client-First naming.
- Uses CSS custom properties for tokens.

### 4.3 External runtime libraries (loaded via CDN)

```html
<!-- Swiper slider (testimonials) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">
<script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>

<!-- Lenis smooth scroll -->
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js"></script>
```

### 4.4 Fonts

Google Fonts loaded via CSS import in `momm.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap');
```

- Primary/heading font stack: `"Instrument Serif", Georgia, serif`
- Body font stack: `Georgia, "Times New Roman", serif`

### 4.5 Build system / bundler

- **No bundler.** Files are served as-is by `serve.js`.
- `serve.js` is a minimal Node.js static file server on port `8080`.
- `npm run start` and `npm run serve` both run `node serve.js`.
- `make-starter.mjs` uses `jszip` to generate `momm-starter.zip` with the core starter files.

### 4.6 QA / automation scripts

Several Node scripts verify visual details using **Playwright**. They are not part of the build but are part of the workflow:

| Script | Purpose |
|--------|---------|
| `footer-inspect.mjs` | Returns footer element geometry data |
| `qa-footer.mjs` | Basic footer layout checks |
| `verify-footer.mjs` | Detailed footer layout verification |
| `verify-footer-for-skill.mjs` | Empty placeholder file |
| `verify-inline-video.mjs` | Tests `.instagram-video` play/close behavior |
| `brand-hover-animated.mjs` | Captures brand-card hover animation frames |
| `smooth-marquee-check.mjs` | Captures marquee animation frames |
| `run-footer-check.cmd` / `.ps1` | Windows wrappers for footer checks |
| `run-qa-footer.cmd` | QA runner wrapper |

These scripts typically export a default `run(page, ui)` function. If you change footer class names, the verification scripts may fail.

---

## 5. Asset Management

### 5.1 Storage and referencing

Assets are stored under `assets/images/` and referenced with relative paths:

```html
<img src="assets/images/mom-hero.png" alt="" class="hero-shape">
```

SVG assets currently in the repo:

```text
assets/images/
├── Pixelart.svg
├── favicon.svg
├── icon1.svg … icon6.svg
└── representation-1.svg
```

### 5.2 Known asset gap ⚠️

The `.gitignore` file ignores raster images:

```gitignore
*.png
*.jpg
*.jpeg
instagram-*.png
```

Therefore `git clone` does **not** contain many images referenced by `index.html`, such as:

- `assets/images/mom-hero.png`
- `assets/images/swissbeauty.png`
- `assets/images/collegemantra.png`
- `assets/images/fatcat.png`
- `assets/images/Shubham.jpg`
- `assets/images/instagram-*.png`

**Integration rule:** when exporting assets from Figma, place them in `assets/images/` and either:

1. Remove the broad `*.png` / `*.jpg` rules from `.gitignore` (or scope them to temp/QA files), or
2. Add the specific asset filenames with `!assets/images/filename.png` exceptions.

### 5.3 Asset optimization

- No build-time optimization is configured.
- Because there is no bundler, images are served as-is.
- Recommended: optimize images manually before committing, or add a lightweight build step if the project grows.

### 5.4 CDN configuration

Third-party CDNs used:

- `cdn.jsdelivr.net` — Swiper, Lenis
- `fonts.googleapis.com` / `fonts.gstatic.com` — Instrument Serif font

Deployment via Vercel does not require any special CDN config.

---

## 6. Icon System

### 6.1 Storage

Icons are stored in two ways:

1. **Inline SVGs** directly in HTML markup (most common). The logo, navigation icons, arrows, and play buttons are inline.
2. **SVG files** in `assets/images/` for reusable icons:
   - `icon1.svg` … `icon6.svg`
   - `representation-1.svg`
   - `favicon.svg`

### 6.2 Usage patterns

Inline SVG example from `index.html`:

```html
<a href="#contact" class="nav_cta">
  <span>Let’s talk</span>
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4L4 12M12 10.6667V4H5.33333"
          stroke-width="1.33333"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="white"/>
  </svg>
</a>
```

External SVG example:

```html
<img src="assets/images/icon1.svg" alt="" class="services-marquee-icon">
```

### 6.3 Naming / sizing conventions

- Inline icons generally have explicit `width`/`height` attributes and use `display: block`.
- Helper classes for icon sizing:
  - `.icon-height-small` → `1rem`
  - `.icon-height-medium` → `1.5rem`
  - `.icon-height-large` → `2rem`
  - `.icon-1x1-small` → `1rem × 1rem`
  - `.icon-1x1-medium` → `1.5rem × 1.5rem`
  - `.icon-1x1-large` → `2rem × 2rem`

There is **no icon font** (no Font Awesome, Phosphor, etc.).

---

## 7. Styling Approach

### 7.1 CSS methodology

Momm is a hybrid of:

- **Finsweet Client-First** naming for layout and utilities.
- **BEM-like component naming** for component pieces: `component_name-element`.
- **Utility classes** for spacing, typography, colors, widths, grids.
- **State/modifier classes** prefixed with `.is-*` and `.has-*`.

### 7.2 Naming rules

| Pattern | Example | Use |
|---------|---------|-----|
| Section | `.section-hero`, `.section-brand` | Major page block |
| Component | `.hero-component`, `.brand-component` | Wrapper inside container |
| Element | `.hero-button`, `.brand-card_title` | Child element |
| Utility | `.padding-top-large`, `.text-size-medium`, `.max-width-small` | Spacing, type, width |
| Modifier | `.is-primary`, `.is-dark`, `.is-open` | Variant or state |
| State hook | `.is-hovered`, `.is-playing` | JavaScript toggled |

### 7.3 Global styles

`styles/momm.css` contains:

1. Reset and base typography.
2. All design tokens in `:root`.
3. Utility classes for spacing, width, grid, typography, color.
4. All component CSS (nav, hero, brand, work, services, testimonials, footer, etc.).

`styles/style-guide.css` contains:

- Demo/component-specific styles (`feature_card`, `card`, `cta_component`, `sg_*` style-guide-only classes).
- Not required for production pages, but useful for documenting patterns.

### 7.4 Responsive design

Breakpoints are hard-coded in `momm.css`:

```css
@media (max-width: 991px) { /* tablet */ }
@media (max-width: 767px) { /* mobile landscape */ }
@media (max-width: 479px) { /* mobile portrait */ }
```

Also a single min-width breakpoint:

```css
@media (min-width: 768px) { /* desktop nav right */ }
```

Key responsive behaviors:

- `.grid-2/3/4-columns` collapse to 1 column at `479px`.
- `.nav_menu` becomes a full-width dropdown at `767px` and below.
- `.work-preview-panel` is hidden on tablet/mobile (`991px`).
- `.padding-global` shrinks from `2rem` to `1.5rem` (mobile) / `1rem` (small mobile).
- Section padding scales down on mobile via `:root` overrides at `479px`.

### 7.5 Dark mode

Dark mode is **section-level**, not OS-level. Add `.is-dark` to a section or `body`:

```html
<section class="section_cta is-dark">
  ...
</section>
```

Dark tokens are applied through descendant selectors in `momm.css`:

```css
.is-dark,
.is-dark .background-color-primary {
  color: var(--color--dark-text-primary);
  background-color: var(--color--dark-background-primary);
}
```

---

## 8. Project Structure

### 8.1 Overall organization

```text
momm/
├── *.html                 # Pages (flat)
├── styles/                # Global CSS
│   ├── momm.css           # Required everywhere
│   └── style-guide.css    # Optional demos/style-guide only
├── scripts/               # Vanilla JS
│   ├── nav.js             # Required for nav + lightboxes
│   └── lenis.js           # Optional smooth scroll
├── assets/images/         # Static images/icons
├── serve.js               # Dev server
├── vercel.json            # Deploy config
├── package.json           # Scripts + devDeps
├── make-starter.mjs       # Builds momm-starter.zip
└── momm-starter.zip       # Generated starter package
```

### 8.2 Feature organization pattern

Features are organized by **page section**, not by folder:

- The homepage (`index.html`) contains many sections: hero, brand, logo marquee, work, services marquee, testimonials, about, hero video, CTA, contact, instagram, footer.
- Each section has CSS in `styles/momm.css` grouped under a comment banner.
- Shared JS lives in `scripts/nav.js`.

**Example section CSS grouping:**

```css
/* ==============================
   BRAND SECTION
   ============================== */
.section-brand { ... }
.brand-component { ... }
.brand-card { ... }
```

### 8.3 Adding a new section from Figma

When integrating a Figma design:

1. Create a new section class: `.section_figma-name`.
2. Wrap with the standard page skeleton:
   ```html
   <section class="section_figma-name">
     <div class="padding-global padding-section-medium">
       <div class="container-large">
         <div class="figma-name_component">
           ...
         </div>
       </div>
     </div>
   </section>
   ```
3. Add component CSS in `styles/momm.css` under a new banner.
4. Use existing tokens (`--spacing--*`, `--color--*`, `--font-size--*`, etc.).
5. Add spacing with utility classes (`margin-bottom-medium`, `gap-large`) instead of custom margins.
6. Use existing buttons/forms if possible.
7. Add inline SVGs or place exported SVGs in `assets/images/`.
8. Reference raster assets with `assets/images/<name>.png` or `.jpg` and update `.gitignore` if needed.

---

## 9. JavaScript Conventions

### 9.1 Script files

- `scripts/lenis.js` — initializes Lenis smooth scroll and exposes `window.mommLenis`.
- `scripts/nav.js` — three IIFE modules:
  1. Mobile hamburger menu + anchor smooth-scroll.
  2. Work hover index + video lightbox.
  3. Instagram inline video player.

### 9.2 Inline scripts in `index.html`

Some page-specific behaviors are written as inline `<script>` tags at the bottom of `index.html`:

- **Testimonial read more** — `.testimonial-read-toggle` toggles `.testimonial-quote-more.is-open`.
- **Home about scroll reveal** — `#home-about-text p` sets an inline `--progress` custom property to drive a gradient text color reveal on scroll.
- **Instagram marquee clone** — duplicates `.instagram-marquee-group` children to create an infinite-loop marquee.

When integrating a new page section that needs JS, prefer adding a small IIFE either in `scripts/nav.js` (if reusable) or as a new dedicated script file loaded at the end of the page.

### 9.3 Data attributes for JS hooks

The work section uses `data-preview-image` and `data-video`:

```html
<div class="history-detail-row"
     data-preview-image="assets/images/mom-video.png"
     data-video="https://www.youtube.com/embed/UANxBhfxWxU">
  ...
</div>
```

The Instagram player uses `data-video`:

```html
<div class="instagram-video" data-video="https://www.youtube.com/embed/VIDEO_ID">
  ...
</div>
```

### 9.4 State classes for JS

- `.is-open` — mobile nav menu, lightbox modal.
- `.is-active` — work preview panel.
- `.is-playing` — inline video player.
- `.is-hovered` — work row hover state.
- `.is-dark` — dark mode section.
- `.is-revealed` — scroll-driven about text reveal.

---

## 10. MCP / Figma Integration Checklist

When using MCP to pull a Figma design into this codebase:

- [ ] Read existing tokens in `styles/momm.css` and reuse them before inventing new values.
- [ ] Match Figma colors to the closest token; add new tokens only when necessary.
- [ ] Use the spacing scale (`xxtiny` → `xxhuge`) for margins, padding, and gaps.
- [ ] Build sections with the standard wrapper: `.padding-global` → `.container-large` → `.component_name`.
- [ ] Export icons as inline SVG or place SVG files in `assets/images/`.
- [ ] Export images to `assets/images/` and ensure `.gitignore` does not ignore them.
- [ ] Prefer existing components (`.button`, `.form_input`, `.card`, `.feature_card`) over custom CSS.
- [ ] Add new component CSS to `styles/momm.css`, grouped under a clear comment banner.
- [ ] Test locally with `npm start` and verify no 404s in the browser console.
- [ ] For dark sections, wrap the new section with `.is-dark` and verify contrast against dark tokens.
- [ ] Keep the page responsive; add/adjust media queries at `991px`, `767px`, and `479px`.
- [ ] If adding interactive behavior, write a small IIFE in `scripts/nav.js` or a new `.js` file loaded after `nav.js`.
- [ ] Do not introduce a bundler unless explicitly requested; keep the static-file workflow.

---

## 11. Common Pitfalls

1. **Missing images after clone** — `.gitignore` excludes `*.png`/`*.jpg`. Always check `assets/images/` and the browser console for 404s.
2. **Custom margins** — avoid one-off margins. Use `.margin-*` / `.padding-*` utilities.
3. **Breaking mobile nav** — keep `.nav_menu-button`, `.nav_menu`, and `.nav_link` classes intact if reusing the nav.
4. **Lenis anchor links** — same-page anchors should rely on `nav.js` so Lenis handles smooth scrolling.
5. **Dark mode scope** — dark tokens only apply inside `.is-dark`, not via `prefers-color-scheme`.
6. **Large SVG asset** — `assets/images/icon1.svg` is ~1.5 MB (base64-embedded raster inside SVG). Consider replacing it with a true optimized SVG or a compressed raster asset.

---

*Generated for AI assistant context. Keep this file in sync when the design system or project structure changes.*
