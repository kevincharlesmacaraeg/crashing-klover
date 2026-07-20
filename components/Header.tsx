"use client";

import { useEffect, useState } from "react";
import { hms } from "@/lib/engine";

export function Header({ dateStr }: { dateStr: string }) {
  const [clock, setClock] = useState<string>("--:--:--");

  useEffect(() => {
    setClock(hms());
    const t = setInterval(() => setClock(hms()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header
      className="pt-4 pb-3"
      style={{ borderBottom: "1px solid var(--line)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1
            className="text-[26px] leading-none font-extrabold tracking-tight"
            style={{ color: "var(--accent)" }}
          >
            CRASHING KLOVER
          </h1>
          <p className="eyebrow mt-1.5">
            EMOTIONAL VOLATILITY INDEX — CATCHING KLOVER
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em]">
            <span
              className="blink"
              style={{
                width: 7,
                height: 7,
                borderRadius: 99,
                background: "var(--accent)",
                boxShadow: "0 0 6px var(--accent)",
              }}
            />
            LIVE
          </span>
          <span className="tnum text-[11px]" style={{ color: "var(--muted)" }}>
            {clock} PT
          </span>
        </div>
      </div>
      <p
        className="mt-2.5 text-[10px] tracking-[0.08em]"
        style={{ color: "var(--dim)" }}
      >
        SESSION {dateStr} · CONDITIONS DETECTED AT 09:00 PT
      </p>
    </header>
  );
}
