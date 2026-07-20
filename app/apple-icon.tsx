import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
          fontSize: 96,
          fontWeight: 800,
          fontFamily: "monospace",
          letterSpacing: "-0.04em",
        }}
      >
        <div style={{ display: "flex" }}>CK</div>
      </div>
    ),
    { ...size },
  );
}
