"use client";

import { useEffect } from "react";

/**
 * Page-wide scroll effects, mounted once. Zero markup — it wires up:
 *   • reveal-on-scroll  — any [data-reveal] element fades/slides in when it
 *     enters the viewport (IntersectionObserver, one-shot).
 *   • parallax          — any [data-parallax="<speed>"] element gets a
 *     translateY proportional to its distance from viewport centre.
 *   • scroll progress   — scales .scroll-progress (0→1) across the page.
 *
 * All work is batched into a single rAF tick and honours reduced-motion.
 */
export default function ScrollFx() {
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // --- reveal on scroll ---
    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    let io;
    if (reduce) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
      );
      revealEls.forEach((el) => io.observe(el));
    }

    // --- parallax + scroll progress (single rAF loop) ---
    const parallaxEls = Array.from(
      document.querySelectorAll("[data-parallax]"),
    ).map((el) => ({ el, speed: parseFloat(el.dataset.parallax) || 0.15 }));
    const progressBar = document.querySelector(".scroll-progress");

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;

      if (progressBar) {
        const max = document.documentElement.scrollHeight - vh;
        const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        progressBar.style.setProperty("--progress", p.toFixed(4));
      }

      if (!reduce) {
        const mid = vh / 2;
        for (const { el, speed } of parallaxEls) {
          const rect = el.getBoundingClientRect();
          const delta = rect.top + rect.height / 2 - mid;
          el.style.setProperty("--parallax", `${(-delta * speed).toFixed(1)}px`);
        }
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
