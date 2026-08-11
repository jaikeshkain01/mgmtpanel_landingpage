"use client";

import Link from "next/link";
import { ArrowRightIcon } from "./Icons";

export default function CtaBanner() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-5">
        <div
          data-reveal="scale"
          className="hero-gradient relative overflow-hidden rounded-3xl px-8 py-14 text-center shadow-xl md:px-16"
        >
          <div className="hero-grid grid-pan absolute inset-0" aria-hidden="true" />
          <div
            className="orb orb-1 -left-10 -top-10 h-56 w-56"
            style={{ background: "rgba(255,193,7,0.18)" }}
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Ready to put your team on push-to-talk?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-white/75">
              Spin up a free demo in under two minutes — no credit card, up to
              five app users on us.
            </p>
            <Link
              href="/signup/demo"
              className="cta-shine group mt-8 inline-flex items-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-base font-extrabold text-dark shadow-lg shadow-black/25 hover:bg-accent-dark"
            >
              Start your free demo
              <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
