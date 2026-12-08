"use client";

import { useEffect, useRef } from "react";
import type { CaseStat } from "@/content/cases";
import { bindScrollCounts, splitLeadingNumber } from "@/lib/count-up";

function isWordSuffix(suffix: string | undefined) {
  return Boolean(suffix && /^\s*[A-Za-z]/.test(suffix));
}

function visibleValue(stat: CaseStat) {
  return stat.display ?? `${stat.prefix ?? ""}${stat.value}${stat.suffix ?? ""}`;
}

export function StatBlocks({ stats }: { stats: CaseStat[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<(HTMLElement | null)[]>([]);
  const trackRefs = useRef<(HTMLElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const nodes = stats.flatMap((stat, index) => {
      const source = stat.display ?? String(stat.value);
      const lead = splitLeadingNumber(source);
      const el = valueRefs.current[index];
      const progress = stat.progress;
      if (!lead || !el) return [];
      return [
        {
          el,
          lead,
          track: trackRefs.current[index] ?? el,
          onProgress:
            typeof progress === "number"
              ? (eased: number) => {
                  const bar = barRefs.current[index];
                  if (bar) bar.style.width = `${progress * eased * 100}%`;
                }
              : undefined,
        },
      ];
    });
    if (nodes.length === 0) return;
    return bindScrollCounts(nodes);
  }, [stats]);

  return (
    <section className="stats" aria-label="Key results" ref={rootRef}>
      <div className="wrap">
        {stats.map((stat, index) => {
          const word = isWordSuffix(stat.suffix);
          const full = visibleValue(stat);
          const lead = splitLeadingNumber(stat.display ?? String(stat.value));
          return (
            <div
              key={`${stat.label}-${index}`}
              className="stat"
              ref={(node) => {
                trackRefs.current[index] = node;
              }}
            >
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
