"use client";

import { useEffect, useRef } from "react";

const MOBILE = "(max-width: 767px)";
const STOPS = [
  { t: 0, x: 99, y: 0 },
  { t: 0.5, x: 50, y: 40 },
  { t: 1, x: 0, y: 100 },
] as const;

function positionAt(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  let index = 1;
  while (index < STOPS.length - 1 && STOPS[index].t < clamped) index += 1;
  const from = STOPS[index - 1];
  const to = STOPS[index];
  const span = to.t - from.t || 1;
  const mix = (clamped - from.t) / span;
  const x = from.x + (to.x - from.x) * mix;
  const y = from.y + (to.y - from.y) * mix;
  return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
}

/** Scroll-linked pan for the mobile hero map. Desktop never paints this node. */
export function MobileHeroPan() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = ref.current;
    if (!map) return;
    const hero = map.closest(".hero");
    if (!hero || !(hero instanceof HTMLElement)) return;
    const mobile = window.matchMedia(MOBILE);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const apply = () => {
      frame = 0;
      const header = document.querySelector(".hdr--home");
      if (header && mobile.matches) header.classList.toggle("is-solid", window.scrollY > 4);
      if (!mobile.matches || reduce.matches) {
        map.style.setProperty("--li-pos", "99% 0%");
        return;
      }
      const rect = hero.getBoundingClientRect();
      const range = map.offsetHeight || hero.offsetHeight || 1;
      const scrolled = Math.min(Math.max(-rect.top, 0), range);
      map.style.setProperty("--li-pos", positionAt(scrolled / range));
    };

    const request = () => {
      if (frame) return;
      frame = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    mobile.addEventListener("change", request);
    reduce.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      mobile.removeEventListener("change", request);
      reduce.removeEventListener("change", request);
    };
  }, []);

  return <div className="hero-map" ref={ref} aria-hidden="true" />;
}
