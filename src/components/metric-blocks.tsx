"use client";

import { useEffect, useRef } from "react";
import type { CaseMetric } from "@/content/cases";
import { animateCount, splitLeadingNumber } from "@/lib/count-up";

const THRESHOLD = 0.35;

export function MetricBlocks({ metrics }: { metrics: CaseMetric[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = metrics.flatMap((metric, index) => {
      const lead = splitLeadingNumber(metric.value);
      const el = valueRefs.current[index];
      return lead && el ? [{ el, lead }] : [];
    });
    if (nodes.length === 0) return;

    let cancel = () => {};
    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (played || !entries.some((entry) => entry.isIntersecting)) return;
        played = true;
        observer.disconnect();
        cancel = animateCount(nodes);
      },
      { threshold: THRESHOLD },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [metrics]);

  return (
    <section className="stats" aria-label="Key metrics" ref={rootRef}>
      <div className="wrap">
        {metrics.map((metric, index) => {
          const lead = splitLeadingNumber(metric.value);
          return (
            <div key={metric.value + metric.label} className="stat">
              <b>
                {lead ? (
                  <>
                    <span className="sr-only">{metric.value}</span>
                    <span aria-hidden="true">
                      {lead.prefix}
                      <span
                        ref={(node) => {
                          valueRefs.current[index] = node;
                        }}
                      >
                        {lead.digits}
                      </span>
                      {lead.suffix}
                    </span>
                  </>
                ) : (
                  metric.value
                )}
              </b>
              <span>{metric.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function OutcomeList({ items }: { items: string[] }) {
  const rootRef = useRef<HTMLUListElement>(null);
  const valueRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = items.flatMap((item, index) => {
      const lead = splitLeadingNumber(item);
      const el = valueRefs.current[index];
      return lead && el ? [{ el, lead }] : [];
    });
    if (nodes.length === 0) return;

    let cancel = () => {};
    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (played || !entries.some((entry) => entry.isIntersecting)) return;
        played = true;
        observer.disconnect();
        cancel = animateCount(nodes);
      },
      { threshold: THRESHOLD },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [items]);

  return (
    <ul className="list ticks" ref={rootRef}>
      {items.map((item, index) => {
        const lead = splitLeadingNumber(item);
        return (
          <li key={item}>
            {lead ? (
              <>
                <span className="sr-only">{item}</span>
                <span aria-hidden="true">
                  {lead.prefix}
                  <span
                    ref={(node) => {
                      valueRefs.current[index] = node;
                    }}
                  >
                    {lead.digits}
                  </span>
                  {lead.suffix}
                </span>
              </>
            ) : (
              item
            )}
          </li>
        );
      })}
    </ul>
  );
}
