import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0b",
          color: "#57ff8f",
          fontSize: 300,
          fontWeight: 800,
          fontFamily: "monospace",
          letterSpacing: "-0.04em",
        }}
      >
        <div style={{ display: "flex" }}>CK</div>
        <div
          style={{
            display: "flex",
            fontSize: 90,
            color: "#ff4d4d",
            marginTop: -30,
          }}
        >
          ▲
        </div>
      </div>
    ),
    { ...size },
  );
}
