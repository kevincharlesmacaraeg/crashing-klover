"use client";

import { pct } from "@/lib/format";

export function VolatilityIndex({
  index,
  yesterday,
  mounted,
  onShare,
}: {
  index: number;
  yesterday: number;
  mounted: boolean;
  onShare: () => void;
}) {
  const delta = index - yesterday;
  const up = delta >= 0;
  const arrow = Math.abs(delta) < 0.05 ? "→" : up ? "▲" : "▼";
  const color = up ? "#ff6b6b" : "#57ff8f";

  return (
    <div className="panel px-4 py-3.5">
      <div className="flex items-start justify-between">
        <div>
          <div className="eyebrow">TODAY&apos;S BAND VOLATILITY INDEX</div>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-[44px] leading-none font-extrabold tnum">
              {pct(index)}
            </span>
            <span
              className="text-[13px] tnum mb-1 flex items-center gap-1"
              style={{ color }}
            >
              <span>{arrow}</span>
              <span>{Math.abs(delta).toFixed(1)}</span>
            </span>
          </div>
          <div className="text-[10px] mt-1.5" style={{ color: "var(--muted)" }}>
            mean crash-out probability · vs. yesterday {pct(yesterday)}
          </div>
        </div>
        <button
          onClick={onShare}
          className="text-[11px] font-bold px-3 py-2 border shrink-0 active:scale-[0.98] transition-transform"
          style={{
            color: "var(--bg)",
            background: "var(--accent)",
            borderColor: "var(--accent)",
          }}
        >
          SHARE
        </button>
      </div>
    </div>
  );
}
