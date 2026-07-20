// ---------------------------------------------------------------------------
// CRASHING KLOVER — market configuration.
// These numbers are load-bearing: they guarantee the Sam-lowest /
// Denning-highest invariant. Tune here, nowhere else.
// ---------------------------------------------------------------------------

export type MemberId = "sam" | "deegan" | "kevin" | "denning";

export interface MemberConfig {
  id: MemberId;
  name: string; // display name, uppercase
  role: string;
  baseline: number; // resting probability with no variables active
  sensitivity: number; // global multiplier on every variable weight
  volumeMin: number; // seeded starting volume (USD)
  volumeMax: number;
}

export const MEMBERS: MemberConfig[] = [
  {
    id: "sam",
    name: "SAM",
    role: "GUITAR / MERCH",
    baseline: 18,
    sensitivity: 0.35, // near-immune, the anchor
    volumeMin: 180_000,
    volumeMax: 260_000,
  },
  {
    id: "deegan",
    name: "DEEGAN",
    role: "DRUMS",
    baseline: 34,
    sensitivity: 0.85,
    volumeMin: 240_000,
    volumeMax: 360_000,
  },
  {
    id: "kevin",
    name: "KEVIN",
    role: "VOCALS",
    baseline: 47,
    sensitivity: 1.15,
    volumeMin: 310_000,
    volumeMax: 480_000,
  },
  {
    id: "denning",
    name: "DENNING",
    role: "BASS / BOOKING",
    baseline: 61,
    sensitivity: 1.6, // wired to everything
    volumeMin: 520_000,
    volumeMax: 780_000,
  },
];

export const MEMBER_IDS: MemberId[] = MEMBERS.map((m) => m.id);

export function memberById(id: MemberId): MemberConfig {
  const m = MEMBERS.find((x) => x.id === id);
  if (!m) throw new Error(`unknown member ${id}`);
  return m;
}

// Drift constants for the per-second random walk.
export const DRIFT = {
  approach: 0.08, // fraction of the gap closed per tick
  jitter: 1.5, // gaussian stddev added each tick
  tickMs: 1000,
  historyLength: 60,
  min: 2,
  max: 98,
} as const;

// Status thresholds on current probability.
export type Status = "STABLE" | "ELEVATED" | "CRITICAL" | "CRASHOUT IMMINENT";

export function statusFor(p: number): Status {
  if (p >= 80) return "CRASHOUT IMMINENT";
  if (p >= 60) return "CRITICAL";
  if (p >= 35) return "ELEVATED";
  return "STABLE";
}

// Numeric rank of a status, for detecting threshold crossings.
export function statusRank(s: Status): number {
  return ["STABLE", "ELEVATED", "CRITICAL", "CRASHOUT IMMINENT"].indexOf(s);
}
