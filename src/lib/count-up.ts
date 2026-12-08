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

export const COUNT_MS = 2200;

export function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

export function animateCount(
  nodes: { el: HTMLElement; lead: NumericLead }[],
  duration = COUNT_MS,
) {
  let frame = 0;
  for (const { el, lead } of nodes) {
    el.textContent = formatCount(lead, 0);
  }
  const started = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - started) / duration);
    const eased = easeOutCubic(t);
    for (const { el, lead } of nodes) {
      el.textContent = formatCount(lead, eased);
    }
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
