"use client";

import { memberById, statusFor } from "@/lib/config";
import type { MemberState } from "@/lib/engine";
import { cents, compact, money, pct } from "@/lib/format";
import { Sparkline } from "./Sparkline";
import { colorFor } from "./ui";

export function MemberCard({
  state,
  rank,
  mounted,
  onBet,
}: {
  state: MemberState;
  rank: number;
  mounted: boolean;
  onBet: (name: string) => void;
}) {
  const cfg = memberById(state.id);
  const status = statusFor(state.p);
  const color = colorFor(state.p);
  const delta = state.p - state.prevP;
  const up = delta >= 0;
  // Up is bad (red), down is good (green).
  const deltaColor = Math.abs(delta) < 0.05 ? "#85858f" : up ? "#ff4d4d" : "#57ff8f";
  const arrow = Math.abs(delta) < 0.05 ? "→" : up ? "▲" : "▼";

  return (
    <div
      className="panel px-3.5 py-3"
      style={{
        borderColor: status === "STABLE" ? "var(--line)" : color + "55",
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] tnum" style={{ color: "var(--dim)" }}>
              0{rank}
            </span>
            <span className="text-[15px] font-bold tracking-wide truncate">
              {cfg.name}
            </span>
          </div>
          <div className="eyebrow mt-0.5">{cfg.role}</div>
          <div className="mt-1 text-[10px]" style={{ color: "var(--muted)" }}>
            Will {cfg.name} crash out today?
          </div>
        </div>

        <div className="text-right shrink-0">
          <div
            className="text-[30px] leading-none font-extrabold tnum"
            style={{ color }}
          >
            {mounted ? pct(state.p) : pct(state.p)}
          </div>
          <div
            className="text-[11px] mt-1 tnum flex items-center justify-end gap-1"
            style={{ color: deltaColor }}
          >
            <span>{arrow}</span>
            <span>{Math.abs(delta).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span
            className="text-[10px] font-semibold tracking-[0.14em] px-1.5 py-0.5 self-start"
            style={{ color, background: color + "1a", border: `1px solid ${color}44` }}
          >
            {status}
          </span>
          <span className="text-[10px] tnum" style={{ color: "var(--muted)" }}>
            YES {mounted ? cents(state.p) : cents(state.p)} · NO{" "}
            {cents(100 - state.p)}
          </span>
        </div>
        <div style={{ opacity: mounted ? 1 : 0.4 }}>
          <Sparkline data={state.history} color={color} />
        </div>
      </div>

      <div
        className="mt-2.5 pt-2 flex items-center justify-between text-[10px]"
        style={{ borderTop: "1px solid var(--line-soft)", color: "var(--muted)" }}
      >
        <span className="tnum">
          Vol {money(state.volume)} · {compact(state.traders)} traders
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          onClick={() => onBet(cfg.name)}
          className="text-[12px] font-bold py-1.5 border transition-colors active:scale-[0.99]"
          style={{ color: "#57ff8f", borderColor: "#57ff8f55", background: "#57ff8f10" }}
        >
          BUY YES
        </button>
        <button
          onClick={() => onBet(cfg.name)}
          className="text-[12px] font-bold py-1.5 border transition-colors active:scale-[0.99]"
          style={{ color: "#ff6b6b", borderColor: "#ff4d4d44", background: "#ff4d4d10" }}
        >
          BUY NO
        </button>
      </div>
    </div>
  );
}
