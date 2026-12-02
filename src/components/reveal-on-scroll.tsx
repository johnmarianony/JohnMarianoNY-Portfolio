"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Marks [data-reveal] nodes that are still below the fold so CSS can fade
 * them up on entry. Nodes already on screen stay as rendered. No-JS and
 * reduced-motion visitors never get the pending class, so copy stays visible.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
    );

    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
      if (onScreen) {
        node.classList.add("is-shown");
      } else {
        node.classList.add("is-pending");
        observer.observe(node);
      }
    }

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
