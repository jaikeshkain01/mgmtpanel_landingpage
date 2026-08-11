import { API_BASE_URL } from "./config";
import { PLANS, appUserValidDays } from "./plans";

/**
 * Register a new company against the existing StackPTT backend.
 *
 * Backend contract (routes/register.js -> POST /api/register/company):
 *   { username, password, display_name, type, contact_number, email, plan, ...features }
 *   -> creates a row in `companyusers`. The backend derives `issubscrived`
 *      (demo=0 / premium=1) and `Total_Apps` (demo=10 / premium=unlimited) from
 *      `plan`; the app-user count is NOT chosen at signup.
 *
 * @returns {Promise<{ok: boolean, status: number, message?: string, error?: string}>}
 */
export async function registerCompany({
  email,
  username,
  companyName,
  password,
  contactNumber = "",
  plan = "demo",
  subscriptionMonths = 1,
  appUsers = 1,
  features = {},
}) {
  const planDef = PLANS[plan] || PLANS.demo;
  const isMonthly = planDef.billing === "monthly";
  // Demo -> fixed 15 days. Premium -> months purchased × 30 days (activated
  // per month; expires if not renewed).
  const validDays = appUserValidDays(planDef, subscriptionMonths);

  const payload = {
    // --- fields the backend understands today ---
    username,
    password,
    display_name: companyName,
    type: "Administrator", // becomes UserRole; admins can create app users
    contact_number: contactNumber,
    // --- extra context ---
    email,
    plan, // backend maps -> issubscrived (demo=0 / premium=1) + Total_Apps
    // How many app users the customer wants to provision (chosen at signup).
    app_user_count: appUsers,
    // Billing & expiry: both plans' app users expire.
    billing_period: isMonthly ? "monthly" : "trial",
    subscription_months: isMonthly ? (subscriptionMonths || 1) : null,
    app_user_valid_days: validDays,
    // Feature toggles -> backend `user_features`. Sent FLAT (top-level), the
    // same shape the panel's own create form uses
    // (client/src/pages/company/subAgentCreate.jsx: { ...formData, ...features }).
    grp_call: !!features.grp_call,
    priv_call: !!features.priv_call,
    enc: !!features.enc,
    live_gps: !!features.live_gps,
    geo_fence: !!features.geo_fence,
    chat: !!features.chat,
  };

  let res;
  try {
    res = await fetch(`${API_BASE_URL}/register/company`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload),
    });
  } catch (networkErr) {
    return {
      ok: false,
      status: 0,
      error: "Could not reach the server. Please try again in a moment.",
    };
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* backend may send a plain string; ignore parse errors */
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: data.error || data.auth || "Registration failed. Please try again.",
    };
  }

  return {
    ok: true,
    status: res.status,
    message: data.message || "Company registered successfully",
  };
}

/**
 * Start a Stripe Checkout Session (test mode) for the Premium plan and return
 * its hosted-checkout URL. The caller redirects the browser to `url`.
 *
 * @returns {Promise<{ok: boolean, url?: string, error?: string}>}
 */
export async function startCheckout({
  plan = "premium",
  cycle = "monthly",
  email = "",
}) {
  let res;
  try {
    res = await fetch(`/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, cycle, email }),
    });
  } catch {
    return { ok: false, error: "Could not reach the payment server." };
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    return {
      ok: false,
      error: data.error || "Could not start checkout. Please try again.",
    };
  }
  return { ok: true, url: data.url };
}
