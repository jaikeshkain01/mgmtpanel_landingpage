"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon } from "./Icons";
import { PLAN_LIST, PREMIUM_BILLING_CYCLES, premiumCycle } from "@/lib/plans";

export default function Pricing() {
  // Which billing cycle the Premium tile is previewing. Carried to signup.
  const [cycleId, setCycleId] = useState("monthly");
  const cycle = premiumCycle(cycleId);

  return (
    <section id="pricing" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <span
            data-reveal
            className="text-sm font-extrabold uppercase tracking-widest text-primary"
          >
            Simple plans
          </span>
          <h2
            data-reveal
            style={{ "--reveal-delay": "80ms" }}
            className="mt-3 text-3xl font-extrabold tracking-tight text-dark md:text-4xl"
          >
            Start free, upgrade when you grow
          </h2>
          <p
            data-reveal
            style={{ "--reveal-delay": "160ms" }}
            className="mt-4 text-base leading-relaxed text-muted"
          >
            Both plans include the full management panel. The only difference is
            how many app users you can provision.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
          {PLAN_LIST.map((plan, i) => {
            const isPremium = plan.id === "premium";
            // Premium price follows the toggle; demo is static.
            const price = isPremium ? cycle.price : plan.price;
            const priceNote = isPremium ? cycle.priceNote : plan.priceNote;
            const href = isPremium
              ? `/signup/premium?cycle=${cycleId}`
              : `/signup/${plan.id}`;

            return (
              <div
                key={plan.id}
                data-reveal={isPremium ? "right" : "left"}
                style={{ "--reveal-delay": `${i * 120}ms` }}
                className={`relative flex flex-col rounded-3xl border p-8 transition-all duration-300 hover:-translate-y-1.5 ${
                  isPremium
                    ? "border-primary bg-dark text-white shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30"
                    : "border-border bg-white text-dark shadow-sm hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                }`}
              >
                {isPremium && (
                  <span className="absolute -top-3 right-8 rounded-full bg-accent px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-dark">
                    Most popular
                  </span>
                )}

                <h3
                  className={`text-xl font-extrabold ${
                    isPremium ? "text-white" : "text-dark"
                  }`}
                >
                  {plan.name}
                </h3>
                <p
                  className={`mt-1 text-sm ${
                    isPremium ? "text-white/70" : "text-muted"
                  }`}
                >
                  {plan.tagline}
                </p>

                {/* Premium: modern Monthly / Yearly segmented switch */}
                {isPremium && (
                  <BillingToggle cycleId={cycleId} onChange={setCycleId} />
                )}

                <div className="mt-6 flex items-end gap-2">
                  <span className="text-4xl font-extrabold tabular-nums tracking-tight">
                    {price}
                  </span>
                  <span
                    className={`pb-1 text-sm ${
                      isPremium ? "text-white/60" : "text-muted"
                    }`}
                  >
                    {priceNote}
                  </span>
                </div>

                {/* Yearly savings: struck full price + save chip */}
                {isPremium && (
                  <div
                    className={`mt-2 flex h-6 items-center gap-2 transition-opacity duration-300 ${
                      cycle.fullPrice ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <span className="text-sm tabular-nums text-white/40 line-through">
                      {cycle.fullPrice || " "}
                    </span>
                    {cycle.save && (
                      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-extrabold text-accent">
                        {cycle.save}
                      </span>
                    )}
                  </div>
                )}

                <div
                  className={`mt-6 rounded-xl px-4 py-3 text-sm font-semibold ${
                    isPremium
                      ? "bg-white/10 text-accent"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  {plan.appUsers.helper}
                </div>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm">
                      <CheckIcon
                        className={`mt-0.5 h-4 w-4 flex-shrink-0 ${
                          isPremium ? "text-accent" : "text-primary"
                        }`}
                      />
                      <span className={isPremium ? "text-white/85" : "text-foreground"}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={href}
                  className={`cta-shine mt-8 block w-full rounded-xl px-5 py-3.5 text-center text-base font-extrabold ${
                    isPremium
                      ? "bg-accent text-dark shadow-lg shadow-accent/20 hover:bg-accent-dark"
                      : "bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-dark"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Modern segmented control for the Premium tile. A sliding accent pill tracks
 * the active option; sits on the dark card so it uses the white/10 track.
 */
function BillingToggle({ cycleId, onChange }) {
  const isYearly = cycleId === "annually";
  const yearly = PREMIUM_BILLING_CYCLES.find((c) => c.id === "annually");
  return (
    <div
      role="tablist"
      aria-label="Billing cycle"
      className="relative mt-6 grid grid-cols-2 rounded-full bg-white/10 p-1 ring-1 ring-inset ring-white/10"
    >
      {yearly?.badge && (
        <span className="bob absolute -top-2.5 right-2 z-20 rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-dark shadow-md shadow-black/20">
          {yearly.badge}
        </span>
      )}
      {/* sliding pill */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 rounded-full bg-accent shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.5,1)] ${
          isYearly ? "translate-x-full" : "translate-x-0"
        }`}
        style={{ width: "calc(50% - 0.25rem)" }}
      />
      {PREMIUM_BILLING_CYCLES.map((c) => {
        const active = c.id === cycleId;
        return (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(c.id)}
            className={`relative z-10 rounded-full py-1.5 text-sm font-bold transition-colors duration-200 ${
              active ? "text-dark" : "text-white/70 hover:text-white"
            }`}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
