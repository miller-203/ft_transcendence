# Frontend page map

Start at `../main.jsx`, which renders `App.jsx`. `App.jsx` checks the session and renders `router.jsx`. The router maps each URL to a page below.

## Login and registration

`auth/LoginPage.jsx` and `auth/RegisterPage.jsx` use the shared shell in `auth/components/AuthPageLayout.jsx`.

- `AuthPageLayout` draws the common page frame and promo panel.
- Each page holds its own fields, state and `handleSubmit` function.
- Both pages validate with `../../utils/schemas/auth.js` and send their own `fetch` request to the backend.
- `AvatarPicker` stays in `components/features/auth` because the profile page also uses it.

## Admin

`admin/AdminPage.jsx` joins the admin screen together.

- `admin/components/` contains the dashboard sections, dialogs and table pieces.
- `admin/hooks/useAdminData.js` loads overview and users data and handles updates.
- It uses the shared `api/admin.js` request helper. The profile page also uses this helper to load another user's profile.

## Home and legal pages

- `home/HomePage.jsx` contains the landing page sections; its illustration is in `home/components/`.
- `legal/PrivacyPolicyPage.jsx` and `legal/TermsOfServicePage.jsx` provide their content to the shared `legal/LegalPage.jsx` layout.

## Reading order

For any page, follow this path: `router.jsx` → page component → page-local components or hook → shared API, UI or utility modules. Related files live beside their page; modules used by more than one page stay in the shared folders under `src`.
