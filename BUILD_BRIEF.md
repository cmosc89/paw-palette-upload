# BUILD_BRIEF — Pet Portrait Photo Upload Page

**Repo:** `C:\Users\gbmcr\shopify-hype\photo-upload\`
**Static site (no backend).** HTML + CSS + JS + deploy config. Pure frontend.

---

## Background

The user runs a personalized pet-portrait print-on-demand store on Shopify
(store: `u51z4k-31.myshopify.com`, Printful fulfillment, product "Canvas" —
16×20 and 11×14 gallery canvas, retail $54.99/$84.99). Customers buy a canvas,
then must **upload their pet's photo** so the owner can generate the watercolor
portrait (FLUX image pipeline) and attach it to the order in Printful.

This page is that upload step — and it's the brand's first real customer-facing
artifact. It must look **premium, warm, art-studio-like** — think Crown & Paw /
West & Willow level, not a generic form. The hero asset `assets/hero-demo.png`
(a watercolor golden retriever portrait) is the visual anchor.

**Design language:** watercolor pet-portrait brand. Cream/ivory paper background,
soft terracotta + deep teal accents, elegant serif display font (Fraunces or
Playfair Display) + friendly sans (Inter/Nunito Sans), organic rounded shapes,
subtle paint-texture feel, generous whitespace, soft shadows. Mobile-first —
most uploads happen on phones.

## Files & ownership (NO file overlap between agents)

| File | Owner | Purpose |
|---|---|---|
| `index.html` | **Claude Code** | Full page structure, semantic markup, all IDs per contract below, loads `styles.css` + `app.js`, links `assets/hero-demo.png` as hero image |
| `assets/styles.css` | **Claude Code** | Complete design system: variables, typography, layout, dropzone, form, responsive breakpoints, states (`.has-file`, `.is-uploading`, `.is-success`, `.is-error`) |
| `assets/app.js` | **Cursor CLI** | Dropzone (click + drag-drop), file validation, preview, form submit (fetch to configurable endpoint), success/error UI states |
| `README.md` | **Muse Code** | Setup: how to set the form endpoint (FormSubmit/Formspree), how to deploy (Netlify Drop / GitHub Pages / any static host), how to test locally |
| `netlify.toml` | **Muse Code** | Netlify static deploy config (basic; publish dir `.`, no build) |

`assets/hero-demo.png` already exists — do not regenerate or move it.

## DOM CONTRACT (critical — HTML and JS must agree EXACTLY)

IDs and classes are the interface between Claude's HTML and Cursor's JS. Do not
rename, add, or remove without updating the other side:

- `#upload-form` — the form element
- `#dropzone` — clickable/draggable upload zone; gets class `has-file` when a file is chosen
- `#file-input` — hidden `<input type="file" accept="image/*">` inside dropzone
- `#preview-image` — `<img>` preview of chosen photo (hidden until file chosen)
- `#order-number` — text input, required, placeholder "e.g. #1234"
- `#pet-name` — text input, required
- `#style-select` — select with EXACTLY these options/values:
  - `watercolor` → "Watercolor"
  - `cartoon` → "Cartoon"
  - `memorial` → "Memorial Classic"
- `#pet-breed` — text input, optional (placeholder "Optional — e.g. Golden Retriever")
- `#message` — textarea, optional ("Anything we should know?")
- `#submit-btn` — submit button
- `#form-status` — status area for success/error messages (aria-live="polite")
- Body/form classes toggled by JS: `is-uploading` (disable + spinner on button), `is-success` (show success panel), `is-error` (show error message)

## app.js behavior spec (Cursor)

1. Dropzone: click → open file picker; drag-over highlight; drop → accept. Validate: image/* only, ≤ 10MB.
2. On valid file: show `#preview-image` (URL.createObjectURL), add `has-file` to `#dropzone`.
3. Form submit: prevent default; validate `order-number` + `pet-name` non-empty + file present; show clear inline errors otherwise.
4. On submit: build `FormData` (fields: `order_number`, `pet_name`, `style`, `pet_breed`, `message`, `photo` = the file). POST to endpoint from config below. Toggle `is-uploading`; on success → `is-success` + reset form; on failure → `is-error` + friendly message.
5. Config at top of file:
   ```js
   const ENDPOINT = "https://formsubmit.co/ajax/PLACEHOLDER@example.com";
   ```
   (FormSubmit AJAX — supports file attachments. README explains replacing the email. Use `Accept: application/json`.)
6. Graceful fallback: if fetch fails entirely, show a message telling the customer to email the photo to the store address with their order number.

## Acceptance criteria (must all pass)

1. `node --check assets/app.js` exits 0.
2. `grep -c "formsubmit.co" assets/app.js` ≥ 1 (endpoint configured).
3. `index.html` contains ALL of: `#upload-form`, `#dropzone`, `#file-input`, `#preview-image`, `#order-number`, `#pet-name`, `#style-select`, `#submit-btn`, `#form-status`.
4. `#style-select` in `index.html` contains exactly the three options watercolor/cartoon/memorial.
5. `index.html` references `assets/styles.css` and `assets/app.js` with relative paths (works served from any static host root).
6. Serve locally: `cd photo-upload && python -m http.server 8123` → `curl -s -o /dev/null -w "%{http_code}" http://localhost:8123/` returns 200.
7. Page renders without console errors (verified via headless browser screenshot in review).

## Do NOT

- Do NOT touch `.env`, `refresh_token.sh`, `product_pet_portrait.json`, `demo-portrait.png` in the parent `shopify-hype\` dir.
- Do NOT add a backend/server code, Node packages, or build steps — this is a **zero-dependency static page**.
- Do NOT use CDN links that can break offline preview — Google Fonts CDN is allowed (graceful fallback fonts required).
- Do NOT hotlink external images — only `assets/hero-demo.png` and local assets.
- Do NOT include real email addresses or secrets in code — use the placeholder above.
- No frameworks, no Tailwind, no build tooling.

## Definition of done

A self-contained static folder (`index.html`, `assets/styles.css`, `assets/app.js`,
`README.md`, `netlify.toml`) that: renders a beautiful mobile-first upload page
matching the watercolor brand; accepts a photo + order info; submits via
FormSubmit AJAX with graceful failure fallback; passes all acceptance criteria;
and is deployable to any static host in under 2 minutes.
