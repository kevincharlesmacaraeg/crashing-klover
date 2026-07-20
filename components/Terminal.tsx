"use client";

import { useCallback, useRef, useState } from "react";
import { useMarket } from "./useMarket";
import { Header } from "./Header";
import { VolatilityIndex } from "./VolatilityIndex";
import { Board } from "./Board";
import { ConditionsTicker } from "./ConditionsTicker";
import { TraderTape } from "./TraderTape";
import { AlertsLog } from "./AlertsLog";
import { ShareCard } from "./ShareCard";

const REJECTIONS = [
  "Order rejected — market is emotionally illiquid.",
  "Order rejected — insufficient composure on book.",
  "Order rejected — position exceeds emotional margin.",
  "Order rejected — settlement pending group chat.",
];

export function Terminal() {
  const snap = useMarket();
  const [share, setShare] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rejIdx = useRef(0);

  const onBet = useCallback(() => {
    const msg = REJECTIONS[rejIdx.current % REJECTIONS.length];
    rejIdx.current += 1;
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  return (
    <div className="min-h-full">
      <main className="mx-auto w-full max-w-[430px] px-3.5 pb-16 flex flex-col gap-3">
        <Header dateStr={snap.dateStr} />

        <VolatilityIndex
          index={snap.index}
          yesterday={snap.yesterday}
          mounted={snap.mounted}
          onShare={() => setShare(true)}
        />

        <ConditionsTicker active={snap.active} />

        <Board members={snap.members} mounted={snap.mounted} onBet={onBet} />

        <TraderTape tape={snap.tape} />

        <AlertsLog alerts={snap.alerts} />

        <footer
          className="pt-3 mt-1 text-[9.5px] leading-relaxed"
          style={{ borderTop: "1px solid var(--line)", color: "var(--dim)" }}
        >
          Not financial advice. Not emotional advice. For entertainment.
          Catching Klover. All markets are simulated; no wagers are accepted and
          no members were consulted.
        </footer>
      </main>

      {/* deadpan rejection toast */}
      {toast ? (
        <div className="fixed inset-x-0 bottom-5 z-[90] flex justify-center px-4 pointer-events-none">
          <div
            className="rowin panel px-3.5 py-2.5 text-[11.5px] max-w-[430px] w-full text-center"
            style={{ borderColor: "#ff4d4d55", color: "var(--ink)" }}
          >
            <span style={{ color: "#ff6b6b" }}>■</span> {toast}
          </div>
        </div>
      ) : null}

      {share ? (
        <ShareCard
          members={snap.members}
          index={snap.index}
          yesterday={snap.yesterday}
          dateStr={snap.dateStr}
          onClose={() => setShare(false)}
        />
      ) : null}
    </div>
  );
}
