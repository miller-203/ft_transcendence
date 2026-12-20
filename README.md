# ft_transcendence

## Run with HTTPS

Prerequisite: Docker Engine with the Docker Compose plugin.

1. Copy `.env.example` to `.env`.
2. Replace the PostgreSQL password, backend JWT/session/admin values, and Google OAuth placeholders. For Google sign-in, authorize `https://localhost/api/auth/google/callback` as a redirect URI in Google Cloud.
3. Start the whole app with one command:

   ```sh
   docker compose up --build -d
   ```

4. Open `https://localhost`. Caddy creates a local certificate for localhost and redirects HTTP to HTTPS. The old `http://localhost:5173` address also redirects to `https://localhost`. The browser must trust Caddy's local root certificate. Export it with:

   ```sh
   docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt /tmp/learnhub-caddy-root.crt
   ```

   On Debian or Ubuntu, add it to the system trust store with:

   ```sh
   sudo install -m 0644 /tmp/learnhub-caddy-root.crt /usr/local/share/ca-certificates/learnhub-caddy.crt
   sudo update-ca-certificates
   ```

   Firefox may require importing it in Firefox's certificate settings. Caddy documents the local trust setup in its [Automatic HTTPS guide](https://caddyserver.com/docs/automatic-https).

For a public deployment, set `SITE_ADDRESS` in the root `.env` to a domain whose DNS points to the server and whose ports 80 and 443 can reach Caddy. Set the matching Google OAuth redirect URI to `https://<domain>/api/auth/google/callback`. Caddy will provision and renew a publicly trusted certificate automatically when the domain and network requirements are met.

## Browser compatibility

Cross-browser checks were run on 20 December 2026 at 390 × 844 (mobile) and 1280 × 900 (desktop):

| Browser | Version | Checks |
| --- | --- | --- |
| Google Chrome | 159.0.8154.112 | Latest Stable smoke check: login/register, legal and public API routes, protected-route redirects, HTTP-to-HTTPS redirect, mobile and desktop overflow, no console warnings/errors |
| Google Chrome | 154.0.8037.97 | Authenticated flows: profile editing; friends; teacher course and lesson creation; attachment upload/preview/removal; lesson completion; API key create/revoke; admin overview and user editing |
| Microsoft Edge | 159.0.4402.72 | Same authenticated feature flows and responsive checks as Chrome |
| Firefox | 162.0.1 | Same authenticated feature flows and responsive checks as Chrome |
| Playwright WebKit | 27.2 | Same authenticated feature flows and responsive checks as Chrome; WebKit is a Safari-engine approximation, not a test in Safari itself |

All listed routes and flows completed without JavaScript page errors or browser-console warnings/errors. No horizontal overflow was observed at the tested viewport sizes. The checks covered the main public and authenticated user paths, including backend-backed changes; they do not exercise every possible input, third-party OAuth provider, or browser/OS combination. Safari itself was unavailable because the test environment is Linux, so Safari-specific behavior remains unverified. WebKit checks provide additional coverage but are not a substitute for running Safari on macOS.

## Design system

LearnHub has a custom design system with shared color and typography tokens, reusable UI components, and an inline SVG icon wrapper. See [frontend/DESIGN_SYSTEM.md](frontend/DESIGN_SYSTEM.md) for the palette, component catalogue, and usage examples.
