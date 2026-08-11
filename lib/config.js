/**
 * Runtime configuration for the landing page.
 *
 * NEXT_PUBLIC_* vars are inlined into the client bundle at build time.
 * This app is now SELF-CONTAINED: signups POST to its own Next.js API route
 * (`/api/register/company`), which owns the MySQL connection. So the API base
 * defaults to the same origin (`/api`) — no separate Express backend needed.
 * Override in .env.local only if you host the API elsewhere.
 */

// Base URL of the signup API. Same-origin by default (this app's own routes).
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

// Where the "Log in" / post-signup links should send the user (the panel).
export const PANEL_URL =
  process.env.NEXT_PUBLIC_PANEL_URL || "http://172.236.185.234:4000";

export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@stackiot.tech";

// When true, welcome emails are bypassed and the signup success screen shows a
// direct "Go to Panel" button instead of pointing users to their email.
export const IS_TESTING = process.env.NEXT_PUBLIC_IS_TESTING === "true";
