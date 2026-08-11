"use client";

import Link from "next/link";
import { ArrowRightIcon } from "./Icons";
import Hero3D from "./Hero3D";
import { DEMO_MAX_APP_USERS } from "@/lib/plans";

export default function Hero() {
  return (
    <section
      id="top"
      className="hero-gradient relative overflow-hidden"
    >
      <div className="hero-grid grid-pan absolute inset-0" aria-hidden="true" />

      {/* WebGL 3D object behind the content */}
      <Hero3D />

      {/* ambient orbs for depth */}
      <div
        className="orb orb-1 -left-16 top-24 h-72 w-72"
        style={{ background: "rgba(59,120,198,0.5)" }}
        aria-hidden="true"
        data-parallax="0.06"
      />
      <div
        className="orb orb-2 -right-10 top-40 h-80 w-80"
        style={{ background: "rgba(255,193,7,0.16)" }}
        aria-hidden="true"
        data-parallax="0.1"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-28 md:pt-36">
        <div className="mx-auto max-w-3xl text-center">
          <span
            data-reveal
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-accent backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Push-to-Talk, managed
          </span>

          <h1
            data-reveal
            style={{ "--reveal-delay": "80ms" }}
            className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white md:text-6xl"
          >
            Run your entire{" "}
            <span className="bg-gradient-to-r from-accent to-[#ffe083] bg-clip-text text-transparent">
              push-to-talk fleet
            </span>{" "}
            from one panel
          </h1>

          <p
            data-reveal
            style={{ "--reveal-delay": "160ms" }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg"
          >
            StackPTT Management Panel lets you provision companies, app users,
            dispatchers and radios in minutes. Start with a free demo for up to{" "}
            {DEMO_MAX_APP_USERS} app users, or go Premium and choose exactly how
            many your team needs.
          </p>

          <div
            data-reveal
            style={{ "--reveal-delay": "240ms" }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link
              href="/signup/demo"
              className="cta-shine group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-base font-extrabold text-dark shadow-lg shadow-black/25 hover:bg-accent-dark"
            >
              Start a free demo
              <ArrowRightIcon className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/signup/premium"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-base font-bold text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-white/10"
            >
              Explore Premium
            </Link>
          </div>

          <p
            data-reveal
            style={{ "--reveal-delay": "300ms" }}
            className="mt-4 text-sm text-white/55"
          >
            No credit card required for the demo.
          </p>
        </div>

        <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4 border-t border-white/10 pt-8 text-center">
          {[
            { k: "5", v: "app users free" },
            { k: "6+", v: "PTT features" },
            { k: "24/7", v: "fleet control" },
          ].map((s, i) => (
            <div
              key={s.v}
              data-reveal
              style={{ "--reveal-delay": `${380 + i * 90}ms` }}
            >
              <dt className="text-3xl font-extrabold text-white md:text-4xl">
                {s.k}
              </dt>
              <dd className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/55 md:text-sm">
                {s.v}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* fade into the next section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-b from-transparent to-surface"
        aria-hidden="true"
      />
    </section>
  );
}
