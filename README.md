# Pet Portrait — Photo Upload Page

Premium watercolor-style photo upload page for the personalized pet-portrait canvas store. Static site — no backend, no build step. Just HTML, CSS, and vanilla JS.

## Setup — Form Endpoint

The form submits via [FormSubmit](https://formsubmit.co/) AJAX (supports file attachments, no account required).

1. Open `assets/app.js` and find the config line at the top:

   ```js
   const ENDPOINT = "https://formsubmit.co/ajax/PLACEHOLDER@example.com";
   ```

2. Replace `PLACEHOLDER@example.com` with the email where you want uploads delivered (e.g. `you@yourdomain.com`).

3. On the **first submission** after changing the email, FormSubmit will send a confirmation email to that address — click the activation link. Subsequent submissions go through without confirmation.

### Alternative: Formspree

If you prefer [Formspree](https://formspree.io/):

```js
const ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";
```

No other code changes needed — the page sends a `FormData` POST with `Accept: application/json`, which both services accept. Update `FormData` field names only if your provider requires different keys (current fields: `order_number`, `pet_name`, `style`, `pet_breed`, `message`, `photo`).

### Fallback

If the POST fails entirely (network error, endpoint not yet activated), the page shows an inline message asking the customer to email their photo and order number directly to the store.

## Deployment

No build step. The publish directory is the repo root (`.`).

### Netlify Drop

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the entire `photo-upload` folder (or a zip of it).
3. Done — Netlify reads `netlify.toml` automatically (`publish = "."`, no build command).

### Netlify via Git

1. Push this folder to a GitHub repo.
2. In Netlify: **Add new site → Import an existing project** → connect the repo.
3. Build command: _(empty)_ · Publish directory: `.` — Netlify picks this up from `netlify.toml`.

### GitHub Pages

1. Push to GitHub.
2. Repo **Settings → Pages** → Source: **Deploy from a branch** → branch `main`, folder `/ (root)`.
3. The site will be live at `https://<user>.github.io/<repo>/` within a minute.

### Any Static Host

Upload the folder contents (including `assets/`) to any static host (Cloudflare Pages, Vercel, S3, etc.) with the document root set to the folder. No server config required — relative asset paths (`assets/styles.css`, `assets/app.js`, `assets/hero-demo.png`) work from any host root.

## Local Preview

```bash
cd photo-upload
python -m http.server 8123
# open http://localhost:8123/
```

Any static server works (`npx serve`, `php -S`, VS Code Live Server, etc.). The page needs to be served over HTTP for `fetch` to work; opening `index.html` via `file://` will render the page but form submission will be blocked by the browser.

## How It Works

- **Dropzone** (`#dropzone`) — click to open the file picker or drag-and-drop an image. Validates `image/*` and ≤ 10 MB, then shows a live preview (`#preview-image` via `URL.createObjectURL`) and adds the `has-file` class for styling.
- **Form** (`#upload-form`) — collects order number (`#order-number`, required), pet name (`#pet-name`, required), portrait style (`#style-select`: Watercolor / Cartoon / Memorial Classic), breed (`#pet-breed`, optional), and a message (`#message`, optional) alongside the photo.
- **Submit** (`#submit-btn`) — validates required fields + file presence with inline errors, then POSTs a `FormData` payload to the configured `ENDPOINT`. While in flight the form gets `is-uploading` (disables inputs, shows spinner). On success it switches to `is-success` and resets; on failure it shows `is-error` with a friendly retry / email-fallback message in `#form-status` (`aria-live="polite"`).
