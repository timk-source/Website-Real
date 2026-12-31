# OneFarm Website (`one-farm.net`)

A clean, fast, zero-build-step standalone website for the **OneFarm** app—designed for simple navigation and ready to wire directly into your mobile app's authentication and password-reset backend.

## Included Pages & Files

- `index.html` — Main landing page (Equipment, Fields, Livestock, Notes & Records, interactive record preview, FAQ).
- `login.html` — Unified app/web sign-in page (email + password, optional Google/Apple buttons).
- `forgot-password.html` — Request a password reset link by email.
- `reset-password.html` — Password reset landing page (`https://one-farm.net/reset-password?token=...`).
- `dashboard.html` — Protected account portal stub shown after login.
- `privacy.html` & `terms.html` — Placeholder legal pages ready for your finalized policy text.
- `js/auth-config.js` — **Single file** to connect your app's authentication API.
- `css/styles.css` — Responsive design system.
- `_redirects` & `vercel.json` — Clean URL routing (`/login`, `/reset-password`, `/forgot-password`, `/dashboard`).

## 1. Preview Locally

From the `onefarm-website` folder, run:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

By default, `js/auth-config.js` is in **Preview (`demo`) Mode**, so you can test the full login, account portal, forgot-password, and reset-password flows immediately without a backend.

## 2. Connect Your App's Login & Password Reset

Open `js/auth-config.js` and update `AUTH_CONFIG`:

1. Set `PROVIDER: "rest"` (or swap the method bodies with Firebase Auth / Supabase Auth SDK calls).
2. Set `API_BASE_URL` to your backend (e.g. `https://api.one-farm.net`).
3. Match `ENDPOINTS` (`login`, `forgotPassword`, `resetPassword`, `logout`, `me`) to your API routes.
4. Set `ENABLE_GOOGLE_SIGNIN` / `ENABLE_APPLE_SIGNIN` to `true` or `false` depending on what your app supports.
5. In your app's password-reset email template, point the reset button to:
   - Custom API: `https://one-farm.net/reset-password?token={{TOKEN}}&email={{EMAIL}}`
   - Firebase Auth: `https://one-farm.net/reset-password?oobCode={{CODE}}&mode=resetPassword`
   - Supabase Auth: `https://one-farm.net/reset-password` (automatically reads `#access_token=...&type=recovery`)

## 3. Deploy to `one-farm.net` (Free Static Hosting)

1. Push this folder to a GitHub repository (or drag-and-drop it into **Cloudflare Pages** or **Netlify**).
2. Deploy with **no build command** and publish directory `.` (the root of `onefarm-website`).
3. Add `one-farm.net` (and `www.one-farm.net`) as a custom domain in your host's dashboard and add the DNS records at your domain registrar. SSL/HTTPS is provisioned automatically.
