# StackPTT Management Panel — Landing Page

A marketing + signup landing page for the **stackptt_web_mgmtpanel** project,
built with **Next.js (App Router) + React + Tailwind CSS v4**. Styling matches
the existing panel (Nunito font, `#3b78c6` primary blue, `#204161` navy,
`#ffc107` accent yellow, StackIOT logo).

It presents two subscription plans and a signup flow that registers a company
against the existing Express/MySQL backend:

- **Start a Demo** — free, up to **5 app users**, app users active for **15 days**.
- **Premium** — a **monthly subscription**: the customer chooses **how many app
  users** they need and **how many months** to activate them for. App users are
  active for the purchased period and expire if the plan isn't renewed.

App user accounts are named from the company name (e.g. `acme_corp_1`,
`acme_corp_2`, …) and previewed live in the signup form.

## Getting started

```bash
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

## Configuration (`.env.local`)

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the StackPTT Express API (before `/register`, `/auth`) | `http://127.0.0.1:8000/api` |
| `NEXT_PUBLIC_PANEL_URL` | Where "Log in" / post-signup links point (the panel SPA) | `http://127.0.0.1:8000/` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Support email in the footer | `support@stackiot.tech` |

## How signup maps to the backend

The form posts to the existing **public** route `POST /api/register/company`
(`routes/register.js`). Fields are mapped like so:

| Form field | Sent as | Notes |
| --- | --- | --- |
| Company name | `display_name` | → `companyusers.DisplayName` |
| Username | `username` | → `companyusers.Username` |
| Password | `password` | hashed server-side |
| — | `type: "Administrator"` | → `companyusers.UserRole` (admins can create app users) |
| Contact number | `contact_number` | optional |
| Email | `email` | **extra** — not persisted by the current backend (see below) |
| Plan | `plan` | **extra** — `"demo"` / `"premium"` |
| App user count | `app_user_count` | **extra** |
| (generated) | `app_usernames` | **extra** — `["acme_corp_1", ...]` |
| Subscription months (Premium) | `subscription_months` | **extra** — `1..36`; `null` for demo |
| — | `billing_period` | **extra** — `"monthly"` (Premium) / `"trial"` (Demo) |
| (computed) | `app_user_valid_days` | **extra** — Demo `15`; Premium `months × 30` |

## Backend changes needed for full persistence

The landing page collects everything, but the current backend only stores the
core company fields. To fully persist and provision, you'd want to:

1. **Store email** — ✅ **done.** `routes/register.js` now passes `email` to
   `queries/company.js` `createCompany()`, which INSERTs it. You must add the
   column to the DB manually:
   `ALTER TABLE companyusers ADD COLUMN email VARCHAR(255) NULL AFTER contact_number;`
   On demo signup the backend also emails the login link + username to the
   address (see the backend's `.env` `MAIL_*` / `PANEL_URL` settings).
2. **Store the app-user quota** — the panel already has `Total_Apps` on
   `companyusers` (defaults to 100). Set it from `app_user_count` at signup
   instead of the hardcoded default so the plan cap is enforced.
3. **Provision app users** — app users are created via `POST /user/app`, which
   requires an authenticated company session and a talkgroup. Either:
   - after registration, auto-login and loop `app_usernames` through the
     existing app-user creation, or
     (setting each app user's expiry from `app_user_valid_days` — 15 days for
     demo, `subscription_months × 30` for premium) once a default talkgroup
     exists. For premium, renew/extend expiry on each monthly payment.
4. **CORS** — because the landing page runs on a **different origin** than the
   API and the request uses cookies (`credentials: "include"`), the backend
   must send `Access-Control-Allow-Origin: <landing-page-origin>` (the exact
   origin, not `*`) and `Access-Control-Allow-Credentials: true`. If you instead
   serve this landing page from the **same origin** as the API, no CORS config
   is needed.

## Project structure

```
app/
  layout.js               Root layout, Nunito font, metadata
  page.js                 Landing page — sections link to /signup/*
  globals.css             Tailwind v4 theme + StackPTT palette
  signup/
    layout.js             Shared minimal chrome (logo header) for signup pages
    demo/page.js          Dedicated demo signup route  (/signup/demo)
    premium/page.js       Dedicated premium signup route (/signup/premium)
components/
  Navbar.jsx  Hero.jsx  Features.jsx  Pricing.jsx
  CtaBanner.jsx  Faq.jsx  Footer.jsx
  SignupForm.jsx          Per-plan signup form + backend call + success view
  Icons.jsx               Inline SVG icons
lib/
  config.js               Env-driven config (API URL, panel URL)
  plans.js                Plan definitions, app-username generation, clamping
  api.js                  registerCompany() — the backend call + field mapping
```

Each plan has its **own page** (`/signup/demo`, `/signup/premium`) rather than a
shared modal. `SignupForm` renders the plan-specific fields (Premium adds the
subscription-length selector) and links across to the sibling plan.

## Tech

- Next.js 16 (App Router) · React 19 · Tailwind CSS v4
- Nunito font self-hosted via `@fontsource-variable/nunito` (no build-time
  network dependency)
