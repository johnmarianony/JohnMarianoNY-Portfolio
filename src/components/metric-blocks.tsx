"use client";

import { useEffect, useRef } from "react";
import type { CaseMetric } from "@/content/cases";
import { bindScrollCounts, splitLeadingNumber } from "@/lib/count-up";

export function MetricBlocks({ metrics }: { metrics: CaseMetric[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<(HTMLElement | null)[]>([]);
  const trackRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const nodes = metrics.flatMap((metric, index) => {
      const lead = splitLeadingNumber(metric.value);
      const el = valueRefs.current[index];
      if (!lead || !el) return [];
      return [{ el, lead, track: trackRefs.current[index] ?? el }];
    });
    if (nodes.length === 0) return;
    return bindScrollCounts(nodes);
  }, [metrics]);

  return (
    <section className="stats" aria-label="Key metrics" ref={rootRef}>
      <div className="wrap">
        {metrics.map((metric, index) => {
          const lead = splitLeadingNumber(metric.value);
          return (
            <div
              key={metric.value + metric.label}
              className="stat"
              ref={(node) => {
                trackRefs.current[index] = node;
              }}
            >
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
  const trackRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const nodes = items.flatMap((item, index) => {
      const lead = splitLeadingNumber(item);
      const el = valueRefs.current[index];
      if (!lead || !el) return [];
      return [{ el, lead, track: trackRefs.current[index] ?? el }];
    });
    if (nodes.length === 0) return;
    return bindScrollCounts(nodes);
  }, [items]);

  return (
    <ul className="list ticks" ref={rootRef}>
      {items.map((item, index) => {
        const lead = splitLeadingNumber(item);
        return (
          <li
            key={item}
            ref={(node) => {
              trackRefs.current[index] = node;
            }}
          >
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
