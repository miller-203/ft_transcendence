# ft_transcendence

## Browser compatibility

Cross-browser checks were run on 20 December 2026 at 390 × 844 (mobile) and 1280 × 900 (desktop):

| Browser | Version | Checks |
| --- | --- | --- |
| Google Chrome | 154.0.8037.97 | Public and authenticated routes; profile editing; friends; teacher course and lesson creation; attachment upload/preview/removal; lesson completion; API key create/revoke; admin overview and user editing |
| Microsoft Edge | 159.0.4402.72 | Same authenticated feature flows and responsive checks as Chrome |
| Firefox | 162.0.1 | Same authenticated feature flows and responsive checks as Chrome |
| Playwright WebKit | 27.2 | Same authenticated feature flows and responsive checks as Chrome; WebKit is a Safari-engine approximation, not a test in Safari itself |

All listed routes and flows completed without JavaScript page errors or browser-console warnings/errors. No horizontal overflow was observed at the tested viewport sizes. The checks covered the main public and authenticated user paths, including backend-backed changes; they do not exercise every possible input, third-party OAuth provider, or browser/OS combination. Safari itself was unavailable because the test environment is Linux, so Safari-specific behavior remains unverified. WebKit checks provide additional coverage but are not a substitute for running Safari on macOS.

## Design system

LearnHub has a custom design system with shared color and typography tokens, reusable UI components, and an inline SVG icon wrapper. See [frontend/DESIGN_SYSTEM.md](frontend/DESIGN_SYSTEM.md) for the palette, component catalogue, and usage examples.
