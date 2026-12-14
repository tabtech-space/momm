# Momm

A drop-in HTML/CSS starter packaged as Momm, inspired by the Finsweet Client-First methodology.

---

## Quick Start

1.  Run the included static server:

    ```bash
    node serve.js
    ```

2.  Open [http://localhost:8080/](http://localhost:8080/)

Or simply open any `.html` file in your browser — the project has no build step.

---

## File Structure

```
momm/
├── index.html              # Marketing homepage
├── style-guide.html        # Full Momm class reference
├── components.html         # Button, card, form, alert demos
├── naming.html             # Naming rules + folder structure
├── licenses.html           # License + asset notes
├── serve.js                # Static dev server
├── README.md               # This file
├── styles/
│   ├── momm.css            # Core tokens + all utility classes
│   └── style-guide.css     # Page/component specific styles
└── scripts/
    └── nav.js              # Mobile hamburger menu
```

Copy `styles/momm.css` and `scripts/nav.js` into any new project to use the system immediately.

---

## Core Concepts

### Page wrapper

Every page sits inside `.page-wrapper`, and the main content sits inside `.main-wrapper`. This keeps the footer at the bottom even when content is short.

```html
<div class="page-wrapper">
  <nav class="nav">...</nav>
  <main class="main-wrapper">...</main>
  <footer class="footer">...</footer>
</div>
```

### Section anatomy

A typical section follows this exact nesting:

```html
<section class="section_hero">
  <div class="padding-global padding-section-large">
    <div class="container-large">
      <div class="hero_component">
        <!-- component contents -->
      </div>
    </div>
  </div>
</section>
```

Order: **section → padding-global → container-* → component_name → elements**

### Containers

| Class             | Max width |
| ----------------- | --------- |
| `.container-small`  | 48rem     |
| `.container-medium` | 64rem     |
| `.container-large`  | 80rem     |

### Global padding

`.padding-global` adds responsive horizontal padding:

- Desktop / Tablet: `2rem`
- Mobile: `1.5rem`

### Section padding

| Class                        | Value  |
| ---------------------------- | ------ |
| `.padding-section-small`       | 3rem   |
| `.padding-section-medium`      | 5rem   |
| `.padding-section-large`       | 8rem   |
| `.padding-section-top-small`   | top only |
| `.padding-section-bottom-*`    | bottom only |

---

## Spacing Scale

Use the same scale for margin, padding, and gap:

| Name       | Value  |
| ---------- | ------ |
| `xxtiny`   | 0.125rem |
| `xtiny`    | 0.25rem |
| `tiny`     | 0.5rem |
| `xxsmall`  | 0.75rem |
| `xsmall`   | 1rem |
| `small`    | 1.5rem |
| `medium`   | 2rem |
| `large`    | 2.5rem |
| `xlarge`   | 3rem |
| `xxlarge`  | 4rem |
| `huge`     | 5rem |
| `xhuge`    | 6rem |
| `xxhuge`   | 8rem |

### Available utility patterns

- `.margin-*`, `.margin-top-*`, `.margin-bottom-*`, `.margin-left-*`, `.margin-right-*`, `.margin-horizontal-*`, `.margin-vertical-*`
- `.padding-*`, `.padding-top-*`, `.padding-bottom-*`, `.padding-left-*`, `.padding-right-*`, `.padding-horizontal-*`, `.padding-vertical-*`
- `.gap-*`
- `.spacer-*`

Replace `*` with any name from the scale above.

---

## Typography

### Heading styles

- `.heading-style-h1` through `.heading-style-h6`

### Text sizes

- `.text-size-large`, `.text-size-medium`, `.text-size-regular`, `.text-size-small`, `.text-size-tiny`

### Text styles

- `.text-style-strikethrough`
- `.text-style-italic`
- `.text-style-muted`
- `.text-style-allcaps`
- `.text-style-nowrap`
- `.text-style-link`
- `.text-style-quote`
- `.text-style-1line`, `.text-style-2lines`, `.text-style-3lines`
- `.text-style-pretty`
- `.text-style-balance`

### Font weights

- `.text-weight-xbold`, `.text-weight-bold`, `.text-weight-semibold`, `.text-weight-medium`, `.text-weight-normal`, `.text-weight-light`

### Text alignment

- `.text-align-left`, `.text-align-center`, `.text-align-right`

### Color helpers

- `.text-color-primary`, `.text-color-secondary`, `.text-color-alternate`, `.text-color-inherit`
- `.background-color-primary`, `.background-color-secondary`, `.background-color-alternate`

---

## Grid System

### Column grids

- `.grid-1-column`
- `.grid-2-columns`
- `.grid-3-columns`
- `.grid-4-columns`

### Responsive grids

- `.grid-autofit` + `.grid-autofit-xsmall/small/medium/large`
- `.grid-autofill` + `.grid-autofill-xsmall/small/medium/large`

### Other

- `.grid-span-full`
- `.gap-0` through `.gap-xxhuge`

---

## Width Utilities

- `.max-width-full`, `.max-width-xxlarge`, `.max-width-xlarge`, `.max-width-large`, `.max-width-medium`, `.max-width-small`, `.max-width-xsmall`, `.max-width-xxsmall`
- `.width-full`
- Responsive variants: `.max-width-full-tablet`, `.max-width-full-mobile-landscape`, `.max-width-full-mobile-portrait`

---

## Buttons

```html
<div class="button-group">
  <button class="button is-primary">Primary</button>
  <button class="button is-secondary">Secondary</button>
  <button class="button is-tertiary">Tertiary</button>
</div>
```

Modifiers: `.is-primary`, `.is-secondary`, `.is-tertiary`, `.is-small`, `.is-large`, `.is-full`

---

## Forms

```html
<form class="form_component">
  <div class="form_field-wrapper">
    <label class="form_label" for="email">Email</label>
    <input class="form_input" id="email" type="email" placeholder="you@example.com">
  </div>
  <button class="button is-primary" type="submit">Submit</button>
</form>
```

Classes:

- `.form_component`
- `.form_field-wrapper`
- `.form_label`
- `.form_input`
- `.form_textarea`
- `.form_select`
- `.form_message-success`
- `.form_message-error`

---

## Rich Text

Wrap CMS or long-form content in `.text-rich-text` to get default spacing for headings, paragraphs, lists, blockquotes, and figures.

```html
<div class="text-rich-text">
  <h2>Heading</h2>
  <p>Paragraph with <a href="#">link</a>.</p>
  <ul>...</ul>
  <blockquote>...</blockquote>
  <figure>...</figure>
</div>
```

---

## Dark Mode

Add `.is-dark` to a section, or to `body`, to switch a section/page to dark colors.

```html
<section class="section_cta is-dark">
  ...
</section>
```

Dark mode is token-based and automatically adjusts text, backgrounds, borders, cards, forms, buttons, and the navigation menu.

---

## Mobile Navigation

Include the hamburger button + `scripts/nav.js` on every page:

```html
<nav class="nav">
  <div class="padding-global">
    <div class="container-large">
      <div class="nav_layout">
        <a href="index.html" class="nav_logo">Logo</a>
        <button class="nav_menu-button" aria-label="Toggle menu" aria-expanded="false">
          <span class="nav_menu-button-line"></span>
        </button>
        <ul class="nav_menu">...</ul>
      </div>
    </div>
  </div>
</nav>

<script src="scripts/nav.js"></script>
```

The menu collapses to a full-width dropdown on screens ≤ 767px.

---

## Naming Conventions

1. **section_name** — every major block: `.section_hero`, `.section_features`
2. **component_name-element** — elements inside a component: `.nav_logo`, `.nav_menu`, `.nav_link`
3. **Utility classes for spacing** — avoid custom one-off margins: `.margin-bottom-medium`, `.padding-top-large`
4. **Modifiers use `.is-*`** — `.is-primary`, `.is-current`, `.is-open`, `.is-dark`
5. **State hooks use `.is-*` or `.has-*`** — e.g. `.nav_menu.is-open`

See `naming.html` for a full example.

---

## How to Extend

### Adding a new color

1. Add a CSS custom property in `:root` of `styles/momm.css`.
2. Add semantic mappings if needed, e.g. `--color--text-accent`.
3. Optionally add helpers like `.text-color-accent` and `.background-color-accent`.

### Adding a new component

1. Create a wrapper class like `.component-name`.
2. Add child classes like `.component-name_title`, `.component-name_content`.
3. Keep spacing out of the component and apply utility classes in the HTML.
4. If the component needs unique visuals, add them to `styles/style-guide.css` or a new component stylesheet.

### Adding a new utility

1. Pick the right category in `styles/momm.css`.
2. Use the existing spacing or token variables.
3. Document it in `style-guide.html`.

---

## License

The source code is released under the MIT License. See `licenses.html` for details.
