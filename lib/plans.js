/**
 * Subscription plan definitions.
 *
 * DEMO    — free trial, hard cap of 5 app users, app users active for 15 days.
 * PREMIUM — paid MONTHLY subscription. The customer chooses how many app users
 *           they need and how many months to activate them for. App users are
 *           active for the purchased period and expire if the plan isn't
 *           renewed (activated per month).
 *
 * `appUsers` describes the limits the signup form enforces on the
 * "number of app users" field. `subscription` (premium only) describes the
 * monthly-billing period selector.
 */

export const DEMO_MAX_APP_USERS = 5;
export const DEMO_APP_USER_DAYS = 15; // demo app users expire after 15 days
export const PREMIUM_MIN_APP_USERS = 1;
export const PREMIUM_MAX_APP_USERS = 500; // sane upper bound for the form
export const DAYS_PER_MONTH = 30; // billing month length used for expiry math
export const PREMIUM_MIN_MONTHS = 1;
export const PREMIUM_MAX_MONTHS = 36;

export const CURRENCY = "₹";
export const PREMIUM_PRICE_PER_MONTH = 2000; // flat rate, per month, per subscription
// Yearly plans are charged for fewer months than they grant — the difference
// is the "months free" incentive to pay annually. Pay 10, get 12.
export const PREMIUM_ANNUAL_MONTHS_CHARGED = 10;

const inr = (n) => `${CURRENCY}${n.toLocaleString("en-IN")}`;

const ANNUAL_FULL = PREMIUM_PRICE_PER_MONTH * 12; // undiscounted yearly total
const ANNUAL_PRICE = PREMIUM_PRICE_PER_MONTH * PREMIUM_ANNUAL_MONTHS_CHARGED;
const ANNUAL_FREE_MONTHS = 12 - PREMIUM_ANNUAL_MONTHS_CHARGED;
const ANNUAL_SAVE_PCT = Math.round((1 - ANNUAL_PRICE / ANNUAL_FULL) * 100);

/**
 * The two billing cycles offered on the Premium plan. Each maps to a number of
 * months so the existing expiry math (months × 30 days) keeps working — the
 * yearly discount only affects price, not how long app users stay active.
 */
export const PREMIUM_BILLING_CYCLES = [
  {
    id: "monthly",
    label: "Monthly",
    months: 1,
    price: inr(PREMIUM_PRICE_PER_MONTH),
    priceNote: "per month",
    fullPrice: null,
    save: null,
    badge: null,
    helper: "Billed every month.",
  },
  {
    id: "annually",
    label: "Yearly",
    months: 12,
    price: inr(ANNUAL_PRICE),
    priceNote: "per year",
    fullPrice: inr(ANNUAL_FULL),
    save: `Save ${ANNUAL_SAVE_PCT}%`,
    badge: `${ANNUAL_FREE_MONTHS} months free`,
    helper: `Billed once a year — ${ANNUAL_FREE_MONTHS} months free.`,
  },
];

export const PREMIUM_DEFAULT_CYCLE = "monthly";

/** Look up a billing cycle by id, falling back to the default. */
export function premiumCycle(cycleId) {
  return (
    PREMIUM_BILLING_CYCLES.find((c) => c.id === cycleId) ||
    PREMIUM_BILLING_CYCLES.find((c) => c.id === PREMIUM_DEFAULT_CYCLE)
  );
}

export const PLANS = {
  demo: {
    id: "demo",
    name: "Start a Demo",
    shortName: "Demo",
    tagline: "Kick the tyres, free",
    price: "Free",
    priceNote: `${DEMO_APP_USER_DAYS}-day trial`,
    accent: "primary",
    appUsers: {
      fixed: false,
      min: 1,
      max: DEMO_MAX_APP_USERS,
      default: DEMO_MAX_APP_USERS,
      editable: true,
      helper: `Up to ${DEMO_MAX_APP_USERS} app users, active for ${DEMO_APP_USER_DAYS} days.`,
    },
    features: [
      `Up to ${DEMO_MAX_APP_USERS} app users`,
      `App users active for ${DEMO_APP_USER_DAYS} days`,
      "Full management panel access",
      "Group & private calling",
      "Live GPS tracking",
    ],
    cta: "Start free demo",
  },
  premium: {
    id: "premium",
    name: "Premium",
    shortName: "Premium",
    tagline: "Scale to your whole fleet",
    price: inr(PREMIUM_PRICE_PER_MONTH),
    priceNote: "per month",
    accent: "accent",
    billing: "monthly",
    appUsers: {
      fixed: false,
      min: PREMIUM_MIN_APP_USERS,
      max: PREMIUM_MAX_APP_USERS,
      default: 25,
      editable: true,
      helper: "Choose your app users and your billing cycle.",
    },
    subscription: {
      min: PREMIUM_MIN_MONTHS,
      max: PREMIUM_MAX_MONTHS,
      default: 1,
      helper: "App users stay active for the months you purchase.",
    },
    billingCycles: PREMIUM_BILLING_CYCLES,
    defaultCycle: PREMIUM_DEFAULT_CYCLE,
    features: [
      "Choose your app user count",
      "Monthly or annual billing",
      "App users active while subscribed",
      "Encryption, geo-fencing & recording",
      "Priority support & SLA",
    ],
    cta: "Get Premium",
  },
};

export const PLAN_LIST = [PLANS.demo, PLANS.premium];

/**
 * PTT feature toggles offered at signup. `key` matches the backend's
 * `user_features` columns (grp_call, priv_call, enc, live_gps, geo_fence,
 * chat) so the payload maps straight through. Order mirrors the panel's
 * "Create New Sub User" form.
 */
export const FEATURE_OPTIONS = [
  { key: "grp_call", label: "Group Call" },
  { key: "priv_call", label: "Private Call" },
  { key: "enc", label: "Encryption" },
  { key: "live_gps", label: "Live GPS" },
  { key: "geo_fence", label: "Geo-Fence" },
  { key: "chat", label: "Chat" },
];

/** Default feature selections for a new signup (all enabled). */
export const defaultFeatures = () =>
  FEATURE_OPTIONS.reduce((acc, f) => ({ ...acc, [f.key]: true }), {});

/**
 * Given a company name and a count, produce the auto-generated app user
 * names. The panel convention is app accounts scoped under the company, so we
 * slugify the company name and suffix an index — e.g. "Acme Corp" -> acme_corp_1.
 */
export function slugifyCompany(companyName) {
  return (companyName || "company")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "company";
}

export function generateAppUsernames(companyName, count) {
  const base = slugifyCompany(companyName);
  const n = Math.max(0, Number(count) || 0);
  return Array.from({ length: n }, (_, i) => `${base}_${i + 1}`);
}

/** Clamp an app-user count to the plan's allowed range. */
export function clampAppUsers(plan, value) {
  const { min, max } = plan.appUsers;
  let n = Math.floor(Number(value));
  if (Number.isNaN(n)) n = plan.appUsers.default;
  return Math.min(max, Math.max(min, n));
}

/** Clamp a subscription length (in months) to the plan's allowed range. */
export function clampMonths(plan, value) {
  if (!plan.subscription) return null;
  const { min, max, default: def } = plan.subscription;
  let n = Math.floor(Number(value));
  if (Number.isNaN(n)) n = def;
  return Math.min(max, Math.max(min, n));
}

/**
 * How long the plan's app users stay active, in days.
 *   demo    -> fixed 15 days
 *   premium -> months purchased × 30 days
 */
export function appUserValidDays(plan, months) {
  if (plan.id === "demo") return DEMO_APP_USER_DAYS;
  const m = clampMonths(plan, months) || PREMIUM_MIN_MONTHS;
  return m * DAYS_PER_MONTH;
}
