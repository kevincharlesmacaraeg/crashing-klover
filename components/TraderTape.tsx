"use client";

import type { Order } from "@/lib/tape";
import { money } from "@/lib/format";

function OrderRow({ o, fresh }: { o: Order; fresh: boolean }) {
  const outcomeColor = o.outcome === "YES" ? "#ff6b6b" : "#57ff8f";
  return (
    <div
      className={`flex items-center gap-2 py-1 text-[10.5px] whitespace-nowrap ${
        fresh ? "rowin" : ""
      }`}
      style={{
        borderBottom: "1px solid var(--line-soft)",
        background: o.whale ? "rgba(255,180,84,0.06)" : "transparent",
      }}
    >
      <span className="tnum shrink-0" style={{ color: "var(--dim)" }}>
        {o.time}
      </span>
      <span
        className="shrink-0 truncate"
        style={{ color: "var(--muted)", maxWidth: 92 }}
      >
        {o.handle}
      </span>
      <span
        className="shrink-0 font-semibold"
        style={{ color: o.action === "BUY" ? "var(--ink)" : "var(--muted)" }}
      >
        {o.action}
      </span>
      <span className="shrink-0 font-bold" style={{ color: outcomeColor }}>
        {o.outcome}
      </span>
      <span className="shrink-0 font-semibold">{o.memberName}</span>
      <span className="tnum ml-auto shrink-0 pl-2" style={{ color: "var(--ink)" }}>
        {money(o.amount)}
      </span>
      <span className="tnum shrink-0" style={{ color: "var(--muted)" }}>
        @ {o.priceCents}¢
      </span>
      {o.whale ? (
        <span
          className="shrink-0 font-bold text-[9px] px-1"
          style={{ color: "#ffb454", border: "1px solid #ffb45455" }}
        >
          ● WHALE
        </span>
      ) : null}
    </div>
  );
}

export function TraderTape({ tape }: { tape: Order[] }) {
  return (
    <div className="panel">
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: "1px solid var(--line)" }}
      >
        <span className="eyebrow" style={{ color: "var(--accent)" }}>
          ORDER FLOW
        </span>
        <span className="eyebrow">LIVE TAPE</span>
      </div>
      <div className="px-3 term-scroll overflow-x-auto" style={{ maxHeight: 236, overflowY: "auto" }}>
        {tape.length === 0 ? (
          <div className="py-3 text-[10.5px]" style={{ color: "var(--dim)" }}>
            awaiting order flow…
          </div>
        ) : (
          tape.map((o, i) => <OrderRow key={o.id} o={o} fresh={i === 0} />)
        )}
      </div>
    </div>
  );
}
