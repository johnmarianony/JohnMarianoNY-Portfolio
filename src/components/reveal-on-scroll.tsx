"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Marks [data-reveal] nodes that are still below the fold so CSS can fade
 * them up on entry. Nodes already on screen stay as rendered. No-JS and
 * reduced-motion visitors never get the pending class, so copy stays visible.
 *
 * Reveal is tied to scroll, not only IntersectionObserver. A fast fling on
 * iOS Safari can skip the observer callback and leave a block at opacity 0,
 * which reads as a tall empty gap.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const pending: HTMLElement[] = [];
    const viewportHeight = () => window.visualViewport?.height ?? window.innerHeight;

    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      const vh = viewportHeight();
      if (rect.top < vh && rect.bottom > 0) {
        node.classList.add("is-shown");
      } else {
        node.classList.add("is-pending");
        pending.push(node);
      }
    }

    if (pending.length === 0) return;

    let frame = 0;
    const reveal = () => {
      frame = 0;
      const vh = viewportHeight();
      for (let index = pending.length - 1; index >= 0; index -= 1) {
        const node = pending[index];
        // Top has crossed the bottom of the screen, or the block was flung past.
        if (node.getBoundingClientRect().top < vh) {
          node.classList.add("is-in");
          pending.splice(index, 1);
        }
      }
    };

    const request = () => {
      if (frame) return;
      frame = requestAnimationFrame(reveal);
    };

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.visualViewport?.addEventListener("scroll", request, { passive: true });
    window.visualViewport?.addEventListener("resize", request);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      window.visualViewport?.removeEventListener("scroll", request);
      window.visualViewport?.removeEventListener("resize", request);
    };
  }, [pathname]);

  return null;
}
