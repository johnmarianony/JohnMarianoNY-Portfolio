/** A value whose first token is a number, with its symbols and the rest left intact. */
export type NumericLead = {
  prefix: string;
  digits: string;
  suffix: string;
  target: number;
  decimals: number;
  commas: boolean;
};

const LEADING = /^([^0-9]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/;

/**
 * Split a display string into a leading number and the untouched remainder.
 * "Phase 1" and "Eight weeks" stay null so they are not counted.
 */
export function splitLeadingNumber(value: string): NumericLead | null {
  const match = value.match(LEADING);
  if (!match) return null;
  const prefix = match[1] ?? "";
  if (/[A-Za-z]/.test(prefix)) return null;
  const digits = match[2] ?? "";
  const suffix = match[3] ?? "";
  const commas = digits.includes(",");
  const decimals = digits.includes(".") ? (digits.split(".")[1]?.length ?? 0) : 0;
  const target = Number(digits.replace(/,/g, ""));
  if (!Number.isFinite(target)) return null;
  return { prefix, digits, suffix, target, decimals, commas };
}

export function formatCount(lead: NumericLead, progress: number): string {
  if (progress >= 1) return lead.digits;
  const current = lead.target * progress;
  if (lead.decimals > 0) {
    const fixed = current.toFixed(lead.decimals);
    if (!lead.commas) return fixed;
    const [whole, fraction] = fixed.split(".");
    return `${Number(whole).toLocaleString("en-US")}.${fraction}`;
  }
  const rounded = Math.round(current);
  return lead.commas ? rounded.toLocaleString("en-US") : String(rounded);
}

export function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

/**
 * 0 when the element's top meets the bottom of the viewport.
 * 1 when the element's center reaches the vertical middle.
 * Clamped, so it holds at the ends and never overshoots.
 */
export function scrollCountProgress(rect: DOMRect, viewportHeight: number) {
  const height = rect.height;
  const center = rect.top + height / 2;
  const start = viewportHeight + height / 2;
  const end = viewportHeight * 0.5;
  const span = start - end;
  if (span <= 0) return 1;
  const raw = (start - center) / span;
  return easeOutCubic(Math.min(1, Math.max(0, raw)));
}

export type CountNode = {
  el: HTMLElement;
  lead: NumericLead;
  track?: HTMLElement;
  onProgress?: (eased: number) => void;
};

/** Scroll-linked counts. rAF-throttled so iOS Safari does not drop frames. */
export function bindScrollCounts(nodes: CountNode[]) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;

  const paint = () => {
    frame = 0;
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    const finalOnly = reduce.matches;
    for (const node of nodes) {
      const eased = finalOnly
        ? 1
        : scrollCountProgress((node.track ?? node.el).getBoundingClientRect(), viewport);
      node.el.textContent = formatCount(node.lead, eased);
      node.onProgress?.(eased);
    }
  };

  const request = () => {
    if (frame) return;
    frame = requestAnimationFrame(paint);
  };

  paint();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  window.visualViewport?.addEventListener("scroll", request, { passive: true });
  window.visualViewport?.addEventListener("resize", request);
  reduce.addEventListener("change", request);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
    window.visualViewport?.removeEventListener("scroll", request);
    window.visualViewport?.removeEventListener("resize", request);
    reduce.removeEventListener("change", request);
  };
}
