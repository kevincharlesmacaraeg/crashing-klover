"use client";

import type { AlertLine } from "@/lib/engine";

export function AlertsLog({ alerts }: { alerts: AlertLine[] }) {
  return (
    <div className="panel">
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <span className="eyebrow" style={{ color: "var(--accent)" }}>
          ALERTS
        </span>
        <span className="eyebrow">INCIDENT LOG</span>
      </div>
      <div
        className="px-3 term-scroll"
        style={{ maxHeight: 190, overflowY: "auto" }}
      >
        {alerts.length === 0 ? (
          <div className="py-3 text-[10.5px]" style={{ color: "var(--dim)" }}>
            no incidents logged this session.
          </div>
        ) : (
          alerts.map((a, i) => (
            <div
              key={`${a.time}-${i}`}
              className={`flex gap-2 py-1 text-[10.5px] ${i === 0 ? "rowin" : ""}`}
              style={{ borderBottom: "1px solid var(--line-soft)" }}
            >
              <span className="tnum shrink-0" style={{ color: "var(--dim)" }}>
                {a.time}
              </span>
              <span style={{ color: a.level === "up" ? "#ff6b6b" : "var(--muted)" }}>
                <span style={{ color: "var(--dim)" }}>ALERT —</span> {a.text}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
