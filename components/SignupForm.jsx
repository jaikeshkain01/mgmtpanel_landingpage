"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckIcon, ArrowRightIcon, ShieldIcon } from "./Icons";
import {
  PLANS,
  clampMonths,
  clampAppUsers,
  premiumCycle,
  generateAppUsernames,
  DEMO_APP_USER_DAYS,
  FEATURE_OPTIONS,
  defaultFeatures,
} from "@/lib/plans";
import { registerCompany, startCheckout } from "@/lib/api";
import { PANEL_URL, IS_TESTING } from "@/lib/config";

// sessionStorage key holding the form while the user is away at Stripe Checkout.
const PENDING_KEY = "stackptt_pending_signup";

const EMPTY = {
  email: "",
  username: "",
  companyName: "",
  contactNumber: "",
  password: "",
  confirmPassword: "",
  billingCycle: "",
  features: defaultFeatures(),
};

/**
 * Dedicated, full-page signup form for a single plan (demo or premium).
 * A single elevated card: a living brand panel on the left and a refined,
 * animated input flow on the right. Motion is restrained and honours
 * prefers-reduced-motion (see globals.css "Premium motion layer").
 */
export default function SignupForm({ planId = "demo", initialCycle = null }) {
  const plan = PLANS[planId] || PLANS.demo;
  const isPremium = plan.id === "premium";
  const otherPlan = isPremium ? PLANS.demo : PLANS.premium;

  // Honour a ?cycle= choice from the pricing tile when it's a real cycle.
  const startCycle =
    plan.billingCycles?.some((c) => c.id === initialCycle)
      ? initialCycle
      : (plan.defaultCycle ?? "");

  const [form, setForm] = useState(() => ({
    ...EMPTY,
    billingCycle: startCycle,
    appUsers: plan.appUsers?.default ?? 1,
    features: defaultFeatures(),
  }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState(null);
  const [paid, setPaid] = useState(false);

  const selectedCycle = plan.billingCycles
    ? premiumCycle(form.billingCycle)
    : null;

  const update = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // App-user count, clamped to the plan's allowed range.
  const appUsersNum = clampAppUsers(plan, form.appUsers);
  const stepAppUsers = (delta) =>
    setForm((f) => ({
      ...f,
      appUsers: clampAppUsers(plan, (Number(f.appUsers) || 0) + delta),
    }));

  const toggleFeature = (key) =>
    setForm((f) => ({
      ...f,
      features: { ...f.features, [key]: !f.features[key] },
    }));

  const validate = () => {
    const e = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) e.email = "Email is required";
    else if (!emailRe.test(form.email.trim())) e.email = "Enter a valid email";

    if (!form.username.trim()) e.username = "Username is required";
    else if (form.username.trim().length < 3)
      e.username = "At least 3 characters";

    if (!form.companyName.trim()) e.companyName = "Company name is required";

    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "At least 6 characters";

    if (form.confirmPassword !== form.password)
      e.confirmPassword = "Passwords do not match";

    if (plan.billingCycles && !selectedCycle) {
      e.billingCycle = "Choose a billing cycle";
    }

    if (isPremium && plan.appUsers) {
      const n = Number(form.appUsers);
      if (!Number.isInteger(n) || n < plan.appUsers.min)
        e.appUsers = `Enter at least ${plan.appUsers.min}`;
      else if (n > plan.appUsers.max)
        e.appUsers = `Up to ${plan.appUsers.max} on this plan`;
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Build the registration payload from a form snapshot (current or restored).
  const payloadFrom = (f) => ({
    email: f.email.trim(),
    username: f.username.trim(),
    companyName: f.companyName.trim(),
    password: f.password,
    contactNumber: f.contactNumber.trim(),
    plan: plan.id,
    subscriptionMonths: plan.billingCycles
      ? clampMonths(plan, premiumCycle(f.billingCycle).months)
      : 1,
    appUsers: clampAppUsers(plan, f.appUsers),
    features: f.features,
  });

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);

    // Premium → Stripe Checkout (test mode). Stash the form so we can finish
    // registration when the user returns from the hosted payment page, then
    // redirect the browser to Stripe.
    if (isPremium) {
      try {
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(form));
      } catch {
        /* private-mode / storage disabled — cancel path just won't prefill */
      }
      const co = await startCheckout({
        plan: plan.id,
        cycle: form.billingCycle,
        email: form.email.trim(),
      });
      if (co.ok) {
        window.location.href = co.url;
        return; // leaving the page; keep the spinner up
      }
      setServerError(co.error);
      setSubmitting(false);
      return;
    }

    // Demo → register directly (free, no payment).
    const res = await registerCompany(payloadFrom(form));
    setSubmitting(false);
    if (res.ok) setResult(true);
    else setServerError(res.error);
  };

  // Handle the redirect back from Stripe Checkout (?checkout=success|cancel).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (!checkout) return;

    // Clean the query so a refresh doesn't re-fire this.
    window.history.replaceState({}, "", window.location.pathname);

    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
    } catch {
      /* ignore */
    }

    if (checkout === "cancel") {
      if (saved) setForm(saved); // restore what they typed so they can retry
      setServerError("Payment was cancelled — you can try again when ready.");
      return;
    }

    if (checkout === "success") {
      sessionStorage.removeItem(PENDING_KEY);
      if (saved) setForm(saved); // so the success screen shows their details
      setPaid(true);
      setResult(true);
      // Best-effort: create the account now that payment succeeded. In
      // production you'd reconcile this with a Stripe webhook instead.
      if (saved) {
        registerCompany(payloadFrom(saved)).catch(() => {});
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div className="premium-card grid overflow-hidden rounded-[28px] border border-border/70 bg-white lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
        <BrandPanel plan={plan} otherPlan={otherPlan} isPremium={isPremium} />

        {/* Form / success side */}
        <div className="relative p-6 sm:p-9 lg:p-10">
          {result ? (
            <SuccessView plan={plan} form={form} paid={paid} />
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="reveal" style={{ "--delay": "60ms" }}>
                <h1 className="text-[1.7rem] font-extrabold leading-tight tracking-tight text-dark sm:text-3xl">
                  {isPremium
                    ? "Create your Premium account"
                    : "Start your free demo"}
                </h1>
                <p className="mt-1.5 text-sm text-muted">
                  Set up your company and app users on StackPTT.
                </p>
              </div>

              {/* Mobile-only plan switch (brand panel is hidden on mobile) */}
              <Link
                href={`/signup/${otherPlan.id}`}
                className="reveal group mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-primary-dark lg:hidden"
                style={{ "--delay": "120ms" }}
              >
                Switch to {otherPlan.shortName}
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>

              {/* Premium: billing cycle — modern switch, moved to the top */}
              {plan.billingCycles && (
                <div className="reveal mt-5" style={{ "--delay": "170ms" }}>
                  <span className="mb-2 block text-sm font-bold text-dark">
                    Billing cycle
                  </span>
                  <div
                    role="tablist"
                    aria-label="Billing cycle"
                    className="relative grid grid-cols-2 rounded-full bg-surface p-1 ring-1 ring-inset ring-border"
                  >
                    {plan.billingCycles.find((c) => c.id === "annually")
                      ?.badge && (
                      <span className="bob absolute -top-2.5 right-2 z-20 rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-dark shadow-md shadow-black/10">
                        {
                          plan.billingCycles.find((c) => c.id === "annually")
                            .badge
                        }
                      </span>
                    )}
                    {/* sliding pill */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-1 left-1 rounded-full bg-white shadow-sm ring-1 ring-border/70 transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.5,1)] ${
                        form.billingCycle === "annually"
                          ? "translate-x-full"
                          : "translate-x-0"
                      }`}
                      style={{ width: "calc(50% - 0.25rem)" }}
                    />
                    {plan.billingCycles.map((c) => {
                      const active = form.billingCycle === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => update("billingCycle", c.id)}
                          className={`relative z-10 rounded-full py-2 text-sm font-bold transition-colors duration-200 ${
                            active ? "text-primary" : "text-muted hover:text-dark"
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>

                  {selectedCycle && (
                    <div className="mt-3 flex flex-wrap items-end gap-x-2 gap-y-1">
                      <span className="text-2xl font-extrabold tracking-tight tabular-nums text-dark">
                        {selectedCycle.price}
                      </span>
                      <span className="pb-0.5 text-xs text-muted">
                        {selectedCycle.priceNote}
                      </span>
                      {selectedCycle.fullPrice && (
                        <span className="pb-0.5 text-xs tabular-nums text-muted/70 line-through">
                          {selectedCycle.fullPrice}
                        </span>
                      )}
                      {selectedCycle.save && (
                        <span className="mb-0.5 rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-accent-dark">
                          {selectedCycle.save}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-1.5 text-xs text-muted">
                    {selectedCycle?.helper} App users stay active
                    {selectedCycle
                      ? ` ~${clampMonths(plan, selectedCycle.months) * 30} days`
                      : ""}
                    .
                  </p>
                  {errors.billingCycle && (
                    <p className="mt-1 text-xs font-semibold text-red-500">
                      {errors.billingCycle}
                    </p>
                  )}
                </div>
              )}

              {/* Number of app users to provision — premium only (demo is a
                  fixed cap) */}
              {isPremium && plan.appUsers && (
                <div className="reveal mt-5" style={{ "--delay": "185ms" }}>
                  <label
                    htmlFor="appUsers"
                    className="mb-2 block text-sm font-bold text-dark"
                  >
                    Number of app users
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center rounded-xl border border-border bg-surface/60 p-1">
                      <button
                        type="button"
                        onClick={() => stepAppUsers(-1)}
                        disabled={appUsersNum <= plan.appUsers.min}
                        aria-label="Decrease app users"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-xl font-bold leading-none text-dark transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        −
                      </button>
                      <input
                        id="appUsers"
                        name="appUsers"
                        type="number"
                        inputMode="numeric"
                        min={plan.appUsers.min}
                        max={plan.appUsers.max}
                        value={form.appUsers}
                        onChange={(e) => update("appUsers", e.target.value)}
                        onBlur={() => update("appUsers", appUsersNum)}
                        className="num-input w-14 border-0 bg-transparent text-center text-lg font-extrabold text-dark outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => stepAppUsers(1)}
                        disabled={appUsersNum >= plan.appUsers.max}
                        aria-label="Increase app users"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-xl font-bold leading-none text-dark transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-xs text-muted">{plan.appUsers.helper}</p>
                  </div>

                  {form.companyName.trim() && (
                    <p className="mt-2 text-xs text-muted">
                      We&apos;ll create{" "}
                      <span className="font-semibold text-dark">
                        {generateAppUsernames(form.companyName, 1)[0]}
                      </span>
                      {appUsersNum > 1 && (
                        <>
                          {" … "}
                          <span className="font-semibold text-dark">
                            {
                              generateAppUsernames(
                                form.companyName,
                                appUsersNum,
                              )[appUsersNum - 1]
                            }
                          </span>
                        </>
                      )}
                      .
                    </p>
                  )}
                  {errors.appUsers && (
                    <p className="mt-1 text-xs font-semibold text-red-500">
                      {errors.appUsers}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6 space-y-5">
                <div className="reveal" style={{ "--delay": "190ms" }}>
                  <Field
                    label="Work email"
                    name="email"
                    type="email"
                    placeholder="you@company.com"
                    value={form.email}
                    error={errors.email}
                    onChange={update}
                    autoComplete="email"
                  />
                </div>

                <div
                  className="reveal grid gap-5 sm:grid-cols-2"
                  style={{ "--delay": "230ms" }}
                >
                  <Field
                    label="Username"
                    name="username"
                    placeholder="admin_user"
                    value={form.username}
                    error={errors.username}
                    onChange={update}
                    autoComplete="username"
                  />
                  <Field
                    label="Company name"
                    name="companyName"
                    placeholder="Acme Corp"
                    value={form.companyName}
                    error={errors.companyName}
                    onChange={update}
                  />
                </div>

                <div
                  className="reveal grid gap-5 sm:grid-cols-2"
                  style={{ "--delay": "270ms" }}
                >
                  <Field
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={form.password}
                    error={errors.password}
                    onChange={update}
                    autoComplete="new-password"
                  />
                  <Field
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    error={errors.confirmPassword}
                    onChange={update}
                    autoComplete="new-password"
                  />
                </div>

                <div className="reveal" style={{ "--delay": "350ms" }}>
                  <Field
                    label="Contact number (optional)"
                    name="contactNumber"
                    placeholder="+91 98765 43210"
                    value={form.contactNumber}
                    error={errors.contactNumber}
                    onChange={update}
                    autoComplete="tel"
                  />
                </div>

                {/* Feature toggles — mirror the panel's Create New Sub User form */}
                <fieldset className="reveal" style={{ "--delay": "390ms" }}>
                  <legend className="mb-2 block text-sm font-bold text-dark">
                    Features
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {FEATURE_OPTIONS.map((f) => {
                      const on = !!form.features[f.key];
                      return (
                        <button
                          key={f.key}
                          type="button"
                          role="switch"
                          aria-checked={on}
                          onClick={() => toggleFeature(f.key)}
                          className={`pill inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
                            on
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-white text-muted hover:border-primary/40 hover:text-dark"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full transition-all duration-300 ${
                              on
                                ? "scale-100 bg-primary text-white"
                                : "scale-0 bg-transparent text-transparent"
                            }`}
                          >
                            <CheckIcon className="h-2.5 w-2.5" />
                          </span>
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    Choose which push-to-talk capabilities this account can use.
                  </p>
                </fieldset>
              </div>

              {serverError && (
                <div className="reveal mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-600">
                  {serverError}
                </div>
              )}

              <div className="reveal" style={{ "--delay": "430ms" }}>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`cta-shine mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-extrabold shadow-lg transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${
                    isPremium
                      ? "bg-accent text-dark shadow-accent/25 hover:bg-accent-dark"
                      : "bg-primary text-white shadow-primary/25 hover:bg-primary-dark"
                  }`}
                >
                  {submitting ? (
                    <>
                      <span className="spinner" />{" "}
                      {isPremium ? "Processing…" : "Creating account…"}
                    </>
                  ) : isPremium ? (
                    <>
                      Proceed to payment
                      <ArrowRightIcon className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Create {plan.shortName} account
                      <ArrowRightIcon className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="mt-3.5 text-center text-xs text-muted">
                  Already have an account?{" "}
                  <a
                    href={PANEL_URL}
                    className="font-bold text-primary transition-colors hover:text-primary-dark hover:underline"
                  >
                    Log in
                  </a>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Living brand panel: layered gradient, ambient floating orbs, a slowly
 * panning grid, and a staggered feature list. Hidden on mobile.
 */
function BrandPanel({ plan, otherPlan, isPremium }) {
  return (
    <aside className="hero-gradient relative hidden overflow-hidden p-8 text-white lg:block xl:p-10">
      {/* ambient orbs */}
      <div
        className="orb orb-1 -left-10 top-10 h-48 w-48"
        style={{ background: "rgba(59,120,198,0.6)" }}
        aria-hidden="true"
      />
      <div
        className="orb orb-2 -right-8 bottom-16 h-56 w-56"
        style={{ background: "rgba(255,193,7,0.28)" }}
        aria-hidden="true"
      />
      <div className="hero-grid grid-pan absolute inset-0" aria-hidden="true" />

      <div className="relative flex h-full flex-col">
        <span
          className={`reveal inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${
            isPremium ? "bg-accent text-dark" : "bg-white/10 text-accent"
          }`}
          style={{ "--delay": "80ms" }}
        >
          {plan.shortName} plan
        </span>

        <h2
          className="reveal mt-6 text-[2rem] font-extrabold leading-tight tracking-tight"
          style={{ "--delay": "140ms" }}
        >
          {plan.name}
        </h2>
        <p
          className="reveal mt-2 text-sm text-white/70"
          style={{ "--delay": "180ms" }}
        >
          {plan.tagline}
        </p>

        <div
          className="reveal mt-7 flex items-end gap-2"
          style={{ "--delay": "220ms" }}
        >
          <span className="text-[2.75rem] font-extrabold leading-none tracking-tight">
            {plan.price}
          </span>
          <span className="pb-1.5 text-sm text-white/60">
            {plan.priceNote}
          </span>
        </div>

        <ul className="mt-8 space-y-3.5">
          {plan.features.map((f, i) => (
            <li
              key={f}
              className="reveal flex items-start gap-3 text-sm"
              style={{ "--delay": `${280 + i * 70}ms` }}
            >
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                <CheckIcon className="h-3 w-3" />
              </span>
              <span className="text-white/85">{f}</span>
            </li>
          ))}
        </ul>

        <div
          className="reveal mt-auto space-y-4 pt-8"
          style={{ "--delay": "640ms" }}
        >
          <div className="flex items-center gap-2 text-xs text-white/55">
            <ShieldIcon className="h-3.5 w-3.5 text-accent" />
            <span>Encrypted &amp; secure — your data stays yours.</span>
          </div>
          <Link
            href={`/signup/${otherPlan.id}`}
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-white/80 transition-colors hover:text-accent"
          >
            Need {otherPlan.shortName} instead?
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  value,
  error,
  onChange,
  autoComplete,
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-bold text-dark">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(name, e.target.value)}
        data-error={error ? "true" : "false"}
        className={`field w-full rounded-xl border bg-surface/60 px-3.5 py-2.5 text-sm outline-none placeholder:text-muted/60 ${
          error ? "border-red-400" : "border-border"
        }`}
      />
      {error && (
        <p className="mt-1 text-xs font-semibold text-red-500">{error}</p>
      )}
    </div>
  );
}

function SuccessView({ plan, form, paid = false }) {
  const cycle = plan.billingCycles ? premiumCycle(form.billingCycle) : null;
  return (
    <div className="flex min-h-[28rem] flex-col items-center justify-center text-center">
      <div className="success-pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
        <CheckIcon className="h-9 w-9" />
      </div>

      {paid && (
        <span className="reveal mt-5 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-green-700">
          <CheckIcon className="h-3.5 w-3.5" />
          Payment successful
        </span>
      )}

      <h1
        className="reveal mt-6 text-2xl font-extrabold tracking-tight text-dark"
        style={{ "--delay": "120ms" }}
      >
        {paid ? "You're all set!" : "Account created!"}
      </h1>
      <p
        className="reveal mt-2 text-sm text-muted"
        style={{ "--delay": "180ms" }}
      >
        Your company{" "}
        <span className="font-bold text-dark">{form.companyName}</span> is set up
        on the {plan.name} plan.
      </p>

      {plan.id === "demo" && !IS_TESTING && (
        <p
          className="reveal mt-3 rounded-lg bg-surface px-3.5 py-2.5 text-xs font-semibold text-muted"
          style={{ "--delay": "220ms" }}
        >
          We&apos;ve emailed your login link and username to{" "}
          <span className="text-dark">{form.email}</span>.
        </p>
      )}

      <div
        className="reveal mt-5 w-full max-w-sm rounded-xl bg-surface p-4 text-left"
        style={{ "--delay": "260ms" }}
      >
        <p className="text-xs leading-relaxed text-muted">
          Log in to the management panel to create your app users and assign them
          to talkgroups.
          {plan.id === "demo"
            ? ` On the demo, app users stay active for ${DEMO_APP_USER_DAYS} days.`
            : cycle
              ? ` On Premium (${cycle.label.toLowerCase()} billing), app users are activated for ${cycle.months} month${
                  cycle.months > 1 ? "s" : ""
                } per cycle.`
              : ""}
        </p>
      </div>

      <div
        className="reveal mt-6 w-full max-w-sm space-y-3"
        style={{ "--delay": "300ms" }}
      >
        {IS_TESTING && (
          <a
            href={PANEL_URL}
            className="cta-shine block w-full rounded-xl bg-primary px-5 py-3 text-center text-base font-extrabold text-white shadow-lg shadow-primary/25 transition-colors hover:bg-primary-dark"
          >
            Go to Panel
          </a>
        )}
        <Link
          href="/"
          className={`block w-full rounded-xl px-5 py-3 text-center text-base font-extrabold transition-colors ${
            IS_TESTING
              ? "border border-border bg-white text-dark hover:bg-surface"
              : "cta-shine bg-primary text-white shadow-lg shadow-primary/25 hover:bg-primary-dark"
          }`}
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
