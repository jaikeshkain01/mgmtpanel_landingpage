"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient WebGL object behind the hero: a faceted, slowly rotating icosahedron
 * wrapped in a drifting particle field, lit in the brand's blue + gold. It
 * parallaxes to the pointer and its rotation/scale is driven by page scroll.
 *
 * Vanilla three.js (no react-three-fiber) to keep the dependency light and
 * avoid SSR/reconciler concerns — everything is set up in useEffect, so it is
 * strictly client-side. Degrades to nothing if WebGL or motion is unavailable.
 */
export default function Hero3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer, scene, camera, frame, THREE;
    let disposed = false;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollY = window.scrollY;

    const onPointer = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    const onResize = () => {
      if (!renderer || !camera) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    (async () => {
      try {
        THREE = await import("three");
      } catch {
        return;
      }
      if (disposed || !host) return;

      const w = host.clientWidth;
      const h = host.clientHeight || 600;

      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch {
        return; // no WebGL context
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
      camera.position.z = 6.2;

      const group = new THREE.Group();
      scene.add(group);

      // --- core: faceted icosahedron with a bright wireframe overlay ---
      const geo = new THREE.IcosahedronGeometry(2.1, 1);
      const core = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: 0x3b78c6,
          transparent: true,
          opacity: 0.14,
        }),
      );
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geo),
        new THREE.LineBasicMaterial({
          color: 0x8fc0ff,
          transparent: true,
          opacity: 0.55,
        }),
      );
      group.add(core, wire);

      // --- vertex glow points sitting on the icosahedron ---
      const vtxPoints = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          color: 0xffc107,
          size: 0.13,
          transparent: true,
          opacity: 0.9,
        }),
      );
      group.add(vtxPoints);

      // --- ambient particle field around it ---
      const COUNT = 1300;
      const positions = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        // shell distribution: random direction, radius 3.2–7
        const r = 3.2 + Math.pow((i % 97) / 97, 0.5) * 3.8;
        const theta = i * 2.399963; // golden angle
        const phi = Math.acos(1 - (2 * (i + 0.5)) / COUNT);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      const fieldGeo = new THREE.BufferGeometry();
      fieldGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );
      const field = new THREE.Points(
        fieldGeo,
        new THREE.PointsMaterial({
          color: 0xbcd6f5,
          size: 0.035,
          transparent: true,
          opacity: 0.7,
        }),
      );
      scene.add(field);

      host.classList.add("ready");

      const clock = new THREE.Clock();
      const render = () => {
        const t = clock.getElapsedTime();
        // ease pointer
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;

        const scrollF = scrollY / (window.innerHeight || 1);

        if (!reduce) {
          group.rotation.y = t * 0.18 + pointer.x * 0.5 + scrollF * 0.8;
          group.rotation.x = t * 0.09 + pointer.y * 0.35;
          field.rotation.y = t * 0.02;
          field.rotation.x = -t * 0.015;
        } else {
          group.rotation.y = 0.6;
          group.rotation.x = 0.2;
        }

        // scroll: object gently sinks + shrinks as you scroll past the hero
        const s = Math.max(0.7, 1 - scrollF * 0.25);
        group.scale.setScalar(s);
        group.position.y = -scrollF * 1.2;

        camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.04;
        camera.position.y += (-pointer.y * 0.4 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        if (!disposed) frame = requestAnimationFrame(render);
      };
      render();

      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
      scene?.traverse((o) => {
        o.geometry?.dispose?.();
        if (Array.isArray(o.material))
          o.material.forEach((m) => m.dispose?.());
        else o.material?.dispose?.();
      });
    };
  }, []);

  return <div ref={hostRef} className="hero-canvas" aria-hidden="true" />;
}
