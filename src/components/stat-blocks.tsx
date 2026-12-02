"use client";

import { useEffect, useRef } from "react";
import type { CaseStat } from "@/content/cases";
import { animateCount, easeOutCubic, splitLeadingNumber, COUNT_MS } from "@/lib/count-up";

const THRESHOLD = 0.35;

function isWordSuffix(suffix: string | undefined) {
  return Boolean(suffix && /^\s*[A-Za-z]/.test(suffix));
}

function visibleValue(stat: CaseStat) {
  return stat.display ?? `${stat.prefix ?? ""}${stat.value}${stat.suffix ?? ""}`;
}

export function StatBlocks({ stats }: { stats: CaseStat[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<(HTMLElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = stats.flatMap((stat, index) => {
      const source = stat.display ?? String(stat.value);
      const lead = splitLeadingNumber(source);
      const el = valueRefs.current[index];
      return lead && el ? [{ el, lead }] : [];
    });

    let cancelCount = () => {};
    let frame = 0;
    let played = false;

    const paintBars = (eased: number) => {
      stats.forEach((stat, index) => {
        const bar = barRefs.current[index];
        if (bar && typeof stat.progress === "number") {
          bar.style.width = `${stat.progress * eased * 100}%`;
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (played || !entries.some((entry) => entry.isIntersecting)) return;
        played = true;
        observer.disconnect();
        cancelCount = animateCount(nodes);
        paintBars(0);
        const started = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - started) / COUNT_MS);
          paintBars(easeOutCubic(t));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: THRESHOLD },
    );

    observer.observe(root);
    return () => {
      observer.disconnect();
      cancelCount();
      cancelAnimationFrame(frame);
    };
  }, [stats]);

  return (
    <section className="stats" aria-label="Key results" ref={rootRef}>
      <div className="wrap">
        {stats.map((stat, index) => {
          const word = isWordSuffix(stat.suffix);
          const full = visibleValue(stat);
          const lead = splitLeadingNumber(stat.display ?? String(stat.value));
          return (
            <div key={`${stat.label}-${index}`} className="stat">
              <b>
                {lead ? (
                  <>
                    <span className="sr-only">{full}</span>
                    <span aria-hidden="true">
                      {stat.display ? lead.prefix : (stat.prefix ?? "")}
                      <span
                        ref={(node) => {
                          valueRefs.current[index] = node;
                        }}
                      >
                        {stat.display ? lead.digits : stat.value}
                      </span>
                      {stat.display ? (
                        lead.suffix
                      ) : word ? (
                        <small>{stat.suffix?.trim()}</small>
                      ) : (
                        (stat.suffix ?? "")
                      )}
                    </span>
                  </>
                ) : (
                  full
                )}
              </b>
              <span>{stat.label}</span>
              {typeof stat.progress === "number" ? (
                <div className="bar" aria-hidden="true">
                  <i
                    ref={(node) => {
                      barRefs.current[index] = node;
                    }}
                    style={{ width: `${stat.progress * 100}%` }}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
