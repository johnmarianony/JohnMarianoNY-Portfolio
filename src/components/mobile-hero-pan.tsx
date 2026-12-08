"use client";

import { useEffect, useRef } from "react";

const MOBILE = "(max-width: 767px)";
const STOPS = [
  { t: 0, x: 99, y: 0 },
  { t: 0.5, x: 50, y: 40 },
  { t: 1, x: 0, y: 100 },
] as const;

const OPACITY_START = 0.82;
const OPACITY_END = 0.4;
const INTRO_MS = 2200;

function easeOutCubic(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  return 1 - (1 - t) ** 3;
}

function opacityAt(progress: number) {
  const t = easeOutCubic(progress);
  const value = OPACITY_START + (OPACITY_END - OPACITY_START) * t;
  return Math.min(OPACITY_START, Math.max(OPACITY_END, value)).toFixed(3);
}

function positionAt(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  let index = 1;
  while (index < STOPS.length - 1 && STOPS[index].t < clamped) index += 1;
  const from = STOPS[index - 1];
  const to = STOPS[index];
  const span = to.t - from.t || 1;
  const mix = easeOutCubic((clamped - from.t) / span);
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
    const introAt = performance.now();
    let frame = 0;

    const apply = () => {
      frame = 0;
      const header = document.querySelector(".hdr--home");
      if (!mobile.matches || reduce.matches) {
        map.style.setProperty("--li-pos", "99% 0%");
        map.style.setProperty("--li-y", "0px");
        map.style.setProperty("--li-opacity", "0.65");
        if (header) header.classList.toggle("is-solid", mobile.matches && hero.getBoundingClientRect().bottom <= 72);
        return;
      }
      const rect = hero.getBoundingClientRect();
      const scrolled = Math.max(-rect.top, 0);
      const range = Math.max(hero.offsetHeight - window.innerHeight * 0.35, 1);
      const progress = Math.min(scrolled / range, 1);
      const maxShift = Math.max(hero.offsetHeight - map.offsetHeight, 0);
      const shift = Math.min(scrolled * 0.9, maxShift);
      const intro = easeOutCubic(Math.min(1, (performance.now() - introAt) / INTRO_MS));
      const resting = positionAt(progress).split(" ");
      const restX = Number.parseFloat(resting[0]);
      const restY = Number.parseFloat(resting[1]);
      const x = 58 + (restX - 58) * intro;
      const y = 22 + (restY - 22) * intro;
      const restOpacity = Number.parseFloat(opacityAt(progress));
      const opacity = 0.42 + (restOpacity - 0.42) * intro;
      map.style.setProperty("--li-pos", `${x.toFixed(2)}% ${y.toFixed(2)}%`);
      map.style.setProperty("--li-y", `${(shift * intro).toFixed(1)}px`);
      map.style.setProperty("--li-opacity", opacity.toFixed(3));
      if (header) header.classList.toggle("is-solid", rect.bottom <= 72);
      if (intro < 1) frame = requestAnimationFrame(apply);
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
