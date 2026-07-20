import { ImageResponse } from "next/og";
import { MEMBERS } from "@/lib/config";

export const alt =
  "CRASHING KLOVER — Emotional Volatility Index for Catching Klover";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static preview card. Shows resting baselines (representative), ranked.
export default function OgImage() {
  const ranked = [...MEMBERS].sort((a, b) => b.baseline - a.baseline);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#0a0a0b",
          color: "#e8e8ea",
          fontFamily: "monospace",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#85858f",
            fontSize: 24,
            letterSpacing: "0.2em",
          }}
        >
          <div style={{ display: "flex" }}>● LIVE</div>
          <div style={{ display: "flex" }}>PREDICTION MARKET</div>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 26,
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            color: "#57ff8f",
          }}
        >
          CRASHING KLOVER
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: "0.18em",
            color: "#85858f",
            marginTop: 8,
          }}
        >
          EMOTIONAL VOLATILITY INDEX — CATCHING KLOVER
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 40,
            borderTop: "1px solid #24242b",
          }}
        >
          {ranked.map((m, i) => {
            const crit = m.baseline >= 60;
            return (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "22px 4px",
                  borderBottom: "1px solid #24242b",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <span style={{ display: "flex", color: "#55555e", fontSize: 30 }}>
                    0{i + 1}
                  </span>
                  <span style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
                    {m.name}
                  </span>
                  <span style={{ display: "flex", color: "#85858f", fontSize: 24 }}>
                    {m.role}
                  </span>
                </div>
                <span
                  style={{
                    display: "flex",
                    fontSize: 52,
                    fontWeight: 800,
                    color: crit ? "#ff4d4d" : "#57ff8f",
                  }}
                >
                  {m.baseline.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "auto",
            color: "#55555e",
            fontSize: 22,
          }}
        >
          Not financial advice. Not emotional advice. For entertainment.
        </div>
      </div>
    ),
    { ...size },
  );
}
