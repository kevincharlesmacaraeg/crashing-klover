// ---------------------------------------------------------------------------
// The live engine. Pure-ish market math plus a small stateful class the
// React layer drives once per tick. No React imports here on purpose so the
// core is trivially unit-testable.
// ---------------------------------------------------------------------------

import {
  DRIFT,
  MEMBERS,
  type MemberConfig,
  type MemberId,
  memberById,
} from "./config";
import { VARIABLES, multFor, variableById, type Variable } from "./variables";
import { gaussian, mulberry32, previousDay, seedFromDate } from "./rng";

// Resting target (no drift/jitter): baseline + sum of active weights, clamped.
export function restingTarget(
  member: MemberConfig,
  activeIds: Iterable<string>,
): number {
  let t = member.baseline;
  for (const id of activeIds) {
    const v = variableById(id);
    if (!v) continue;
    t += v.weight * multFor(v, member.id) * member.sensitivity;
  }
  return Math.max(DRIFT.min, Math.min(DRIFT.max, t));
}

// The set of variables the terminal "detects" for a given calendar day.
// Deterministic from the date so every visitor sees the same conditions today.
export function dayConditions(dateStr: string): string[] {
  const rng = mulberry32(seedFromDate(dateStr));
  const active: string[] = [];
  for (const v of VARIABLES) {
    // ~40% base activation, deterministic per day.
    if (rng() < 0.4) active.push(v.id);
  }
  // Guarantee at least a few conditions so the board is never flat.
  if (active.length < 4) {
    const shuffled = [...VARIABLES].sort(() => rng() - 0.5);
    for (const v of shuffled) {
      if (!active.includes(v.id)) active.push(v.id);
      if (active.length >= 5) break;
    }
  }
  return active;
}

// Headline volatility index = mean resting target across the band for a day.
export function volatilityIndex(dateStr: string): number {
  const active = dayConditions(dateStr);
  const sum = MEMBERS.reduce((acc, m) => acc + restingTarget(m, active), 0);
  return sum / MEMBERS.length;
}

export function yesterdayIndex(dateStr: string): number {
  return volatilityIndex(previousDay(dateStr));
}

// --- runtime market state -------------------------------------------------

export interface MemberState {
  id: MemberId;
  p: number; // current probability
  prevP: number; // probability at previous tick (for delta arrow)
  history: number[]; // last DRIFT.historyLength values, oldest first
  volume: number; // USD, only ever climbs
  traders: number; // fake unique-trader count, only climbs
}

export interface AlertLine {
  time: string; // HH:MM:SS
  text: string;
  level: "up" | "down";
}

export class Market {
  members: Record<MemberId, MemberState>;
  active: Set<string>;
  readonly dateStr: string;
  private rng: () => number;
  // members whose day-condition state we allow to flip during the session.
  private volatilePool: string[];

  constructor(dateStr: string, seed?: number) {
    this.dateStr = dateStr;
    // Session rng (volume seeding, flips). Deterministic per day by default so
    // initial server/client render matches; jitter uses Math.random at runtime.
    this.rng = mulberry32(seed ?? seedFromDate(dateStr) ^ 0x9e3779b9);
    this.active = new Set(dayConditions(dateStr));

    this.members = {} as Record<MemberId, MemberState>;
    for (const m of MEMBERS) {
      const target = restingTarget(m, this.active);
      const vol =
        m.volumeMin + Math.floor(this.rng() * (m.volumeMax - m.volumeMin));
      this.members[m.id] = {
        id: m.id,
        p: target,
        prevP: target,
        history: Array(DRIFT.historyLength).fill(target),
        volume: vol,
        traders: 1200 + Math.floor(this.rng() * 4200),
      };
    }

    // Variables NOT active today are candidates to flip ON later; a couple of
    // active ones can flip OFF. Keeps the board shifting on its own.
    this.volatilePool = VARIABLES.map((v) => v.id);
  }

  // Advance one tick. Returns any threshold-crossing alerts produced.
  tick(): AlertLine[] {
    const alerts: AlertLine[] = [];
    for (const m of MEMBERS) {
      const st = this.members[m.id];
      const target = restingTarget(m, this.active);
      st.prevP = st.p;
      let p = st.p + (target - st.p) * DRIFT.approach;
      p += gaussian(Math.random) * DRIFT.jitter;
      p = Math.max(DRIFT.min, Math.min(DRIFT.max, p));
      st.p = p;
      st.history.push(p);
      if (st.history.length > DRIFT.historyLength) st.history.shift();

      const crossed = crossing(st.prevP, p);
      if (crossed) {
        alerts.push({
          time: hms(),
          text:
            crossed.dir === "up"
              ? `${m.name} crossed ${crossed.status} (${p.toFixed(1)}%).`
              : `${m.name} eased to ${crossed.status} (${p.toFixed(1)}%).`,
          level: crossed.dir === "up" ? "up" : "down",
        });
      }
    }
    return alerts;
  }

  // Occasionally flip one variable's active state (session drift within a day).
  flipOne(): Variable | null {
    const id = this.volatilePool[Math.floor(Math.random() * this.volatilePool.length)];
    const v = variableById(id);
    if (!v) return null;
    if (this.active.has(id)) this.active.delete(id);
    else this.active.add(id);
    return v;
  }

  memberConfig(id: MemberId): MemberConfig {
    return memberById(id);
  }
}

// Detect whether moving from a->b crossed a status boundary, and which way.
function crossing(
  a: number,
  b: number,
): { status: string; dir: "up" | "down" } | null {
  const bounds: Array<[number, string]> = [
    [35, "ELEVATED"],
    [60, "CRITICAL"],
    [80, "CRASHOUT IMMINENT"],
  ];
  for (const [edge, status] of bounds) {
    if (a < edge && b >= edge) return { status, dir: "up" };
    if (a >= edge && b < edge) {
      // eased below this edge -> report the band it fell into
      const lower =
        edge === 80 ? "CRITICAL" : edge === 60 ? "ELEVATED" : "STABLE";
      return { status: lower, dir: "down" };
    }
  }
  return null;
}

export function hms(d: Date = new Date()): string {
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
