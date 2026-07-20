"use client";

import { activeVariableNames } from "./useMarket";

export function ConditionsTicker({ active }: { active: string[] }) {
  const names = activeVariableNames(active);
  const label = names.length
    ? names
    : ["NO CONDITIONS DETECTED — NOMINAL"];
  // Duplicate the sequence so the marquee loops seamlessly at -50%.
  const seq = [...label, ...label];

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-stretch">
        <div
          className="shrink-0 px-3 py-2 text-[10px] font-semibold tracking-[0.14em] flex items-center"
          style={{
            color: "var(--accent)",
            borderRight: "1px solid var(--line)",
            background: "var(--panel-2)",
          }}
        >
          CONDITIONS
        </div>
        <div className="relative overflow-hidden py-2 flex-1">
          <div className="marquee-track">
            {seq.map((n, i) => (
              <span
                key={i}
                className="text-[11px] mx-4"
                style={{ color: "var(--muted)" }}
              >
                <span style={{ color: "var(--dim)" }}>◇</span>&nbsp;&nbsp;{n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
