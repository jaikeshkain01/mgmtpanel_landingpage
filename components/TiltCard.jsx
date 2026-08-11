"use client";

import { useRef } from "react";

/**
 * Pointer-reactive 3D tilt wrapper. Tracks the cursor across the card and maps
 * it to a small rotateX/rotateY (via CSS vars consumed by `.tilt`), with a
 * glare highlight that follows the pointer. Falls back to a static card under
 * reduced-motion (CSS neutralises the transform). Children that should lift
 * off the surface can use the `tilt-inner` class.
 */
export default function TiltCard({ className = "", children, max = 7 }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0..1
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(px - 0.5) * 2 * max}deg`);
    el.style.setProperty("--ry", `${(0.5 - py) * 2 * max}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={`tilt ${className}`}
    >
      {children}
    </div>
  );
}
