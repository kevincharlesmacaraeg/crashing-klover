// Display helpers.

export function pct(n: number): string {
  return `${n.toFixed(1)}%`;
}

// Probability -> Polymarket-style cents. 72.4% -> "72¢".
export function cents(n: number): string {
  return `${Math.round(n)}¢`;
}

export function money(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

// 3.4k traders
export function compact(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}
