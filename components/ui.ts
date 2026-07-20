import { statusFor, type Status } from "@/lib/config";

// Accent color for a given probability, keyed off status band.
export function colorFor(p: number): string {
  const s = statusFor(p);
  switch (s) {
    case "CRASHOUT IMMINENT":
      return "#ff4d4d";
    case "CRITICAL":
      return "#ff8a3d";
    case "ELEVATED":
      return "#ffb454";
    default:
      return "#57ff8f";
  }
}

export function statusColor(s: Status): string {
  switch (s) {
    case "CRASHOUT IMMINENT":
      return "#ff4d4d";
    case "CRITICAL":
      return "#ff8a3d";
    case "ELEVATED":
      return "#ffb454";
    default:
      return "#57ff8f";
  }
}
