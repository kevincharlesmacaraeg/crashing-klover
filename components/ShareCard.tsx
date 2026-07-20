"use client";

import { useState } from "react";
import { memberById, statusFor } from "@/lib/config";
import type { MemberState } from "@/lib/engine";
import { cents, pct } from "@/lib/format";
import { colorFor } from "./ui";

export function ShareCard({
  members,
  index,
  yesterday,
  dateStr,
  onClose,
}: {
  members: MemberState[];
  index: number;
  yesterday: number;
  dateStr: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const ranked = [...members].sort((a, b) => b.p - a.p);
  const up = index - yesterday >= 0;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-start overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.86)", backdropFilter: "blur(2px)" }}
      onClick={onClose}
    >
      <div className="w-full max-w-[430px] px-4 pt-4 pb-3 flex items-center justify-between">
        <span className="eyebrow">SHARE CARD · SCREENSHOT ME</span>
        <button
          onClick={onClose}
          className="text-[12px] font-bold px-2.5 py-1 border"
          style={{ color: "var(--muted)", borderColor: "var(--line)" }}
        >
          CLOSE
        </button>
      </div>

      {/* The card itself — no browser chrome, phone/story proportions. */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] px-4"
      >
        <div
          className="w-full flex flex-col"
          style={{
            background:
              "linear-gradient(180deg,#0c0c0f 0%,#0a0a0b 55%,#0d0a0a 100%)",
            border: "1px solid var(--line)",
            aspectRatio: "9 / 16",
            padding: "26px 22px",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em]">
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 99,
                  background: "var(--accent)",
                }}
              />
              LIVE
            </span>
            <span className="eyebrow">PREDICTION MARKET</span>
          </div>

          <h2
            className="mt-4 text-[34px] leading-none font-extrabold tracking-tight"
            style={{ color: "var(--accent)" }}
          >
            CRASHING KLOVER
          </h2>
          <p className="eyebrow mt-2">EMOTIONAL VOLATILITY INDEX</p>
          <p className="text-[10px] mt-1 tnum" style={{ color: "var(--dim)" }}>
            SESSION {dateStr}
          </p>

          <div
            className="mt-4 pb-3"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <div className="eyebrow">BAND VOLATILITY INDEX</div>
            <div className="flex items-end gap-2">
              <span className="text-[40px] leading-none font-extrabold tnum">
                {pct(index)}
              </span>
              <span
                className="text-[13px] mb-1 tnum"
                style={{ color: up ? "#ff6b6b" : "#57ff8f" }}
              >
                {up ? "▲" : "▼"} vs. yesterday
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 flex-1">
            {ranked.map((m, i) => {
              const cfg = memberById(m.id);
              const color = colorFor(m.p);
              return (
                <div key={m.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="text-[12px] tnum"
                      style={{ color: "var(--dim)" }}
                    >
                      0{i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[16px] font-bold leading-none">
                        {cfg.name}
                      </div>
                      <div
                        className="text-[9px] mt-1"
                        style={{ color: "var(--muted)" }}
                      >
                        {statusFor(m.p)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-[22px] leading-none font-extrabold tnum"
                      style={{ color }}
                    >
                      {pct(m.p)}
                    </div>
                    <div
                      className="text-[10px] tnum mt-0.5"
                      style={{ color: "var(--muted)" }}
                    >
                      YES {cents(m.p)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p
            className="mt-3 pt-3 text-[9px]"
            style={{ color: "var(--dim)", borderTop: "1px solid var(--line)" }}
          >
            Not financial advice. Not emotional advice. For entertainment.
            Catching Klover.
          </p>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] px-4 py-4 grid grid-cols-2 gap-2"
      >
        <button
          onClick={copyLink}
          className="text-[12px] font-bold py-2.5 border"
          style={{
            color: "var(--bg)",
            background: "var(--accent)",
            borderColor: "var(--accent)",
          }}
        >
          {copied ? "LINK COPIED" : "COPY LINK"}
        </button>
        <button
          onClick={onClose}
          className="text-[12px] font-bold py-2.5 border"
          style={{ color: "var(--ink)", borderColor: "var(--line)" }}
        >
          BACK TO BOARD
        </button>
      </div>
      <div className="h-6" />
    </div>
  );
}
