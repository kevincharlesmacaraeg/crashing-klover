"use client";

// Hand-rolled SVG sparkline. No libraries.
export function Sparkline({
  data,
  color,
  width = 132,
  height = 34,
}: {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  if (data.length < 2) {
    return <svg width={width} height={height} aria-hidden />;
  }
  // Fixed 0–100 domain so the line reads as an absolute probability, not a
  // rescaled squiggle.
  const min = 0;
  const max = 100;
  const n = data.length;
  const pad = 2;
  const w = width - pad * 2;
  const h = height - pad * 2;

  const pts = data.map((v, i) => {
    const x = pad + (i / (n - 1)) * w;
    const y = pad + h - ((v - min) / (max - min)) * h;
    return [x, y] as const;
  });

  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area =
    `M${pts[0][0].toFixed(1)},${(height - pad).toFixed(1)} ` +
    pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(" ") +
    ` L${pts[n - 1][0].toFixed(1)},${(height - pad).toFixed(1)} Z`;

  const gid = `spark-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg width={width} height={height} className="block" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
