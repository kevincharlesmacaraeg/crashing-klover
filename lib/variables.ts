// ---------------------------------------------------------------------------
// Environmental variables the terminal "detects." Each contributes
//   weight * perMemberMultiplier * member.sensitivity
// points to a member's target probability when active.
// ---------------------------------------------------------------------------

import type { MemberId } from "./config";

export interface Variable {
  id: string;
  name: string; // clinical name
  plain: string; // plain-english subtitle
  weight: number; // points at full strength before member multiplier
  // per-member multiplier; defaults to 1 where omitted.
  mult: Partial<Record<MemberId, number>>;
}

// Convenience for "hits everyone about equally."
const ALL = { sam: 1, deegan: 1, kevin: 1, denning: 1 };

export const VARIABLES: Variable[] = [
  {
    id: "thermal",
    name: "THERMAL DYSREGULATION",
    plain: "it's hot out",
    weight: 12,
    mult: { ...ALL, denning: 1.4 },
  },
  {
    id: "comms",
    name: "COMMUNICATION LATENCY",
    plain: "she didn't text back",
    weight: 12,
    mult: { sam: 0.6, deegan: 0.6, kevin: 1.5, denning: 1.5 },
  },
  {
    id: "ethanol",
    name: "POST-ETHANOL RECOVERY DEFICIT",
    plain: "really hungover",
    weight: 12,
    mult: { sam: 0.6, deegan: 1.5, kevin: 0.6, denning: 1.3 },
  },
  {
    id: "caloric",
    name: "CALORIC DEFICIT",
    plain: "hasn't eaten",
    weight: 10,
    mult: { ...ALL },
  },
  {
    id: "sleep",
    name: "SLEEP DEBT",
    plain: "under 6 hrs",
    weight: 12,
    mult: { sam: 0.7, deegan: 0.7, kevin: 1.4, denning: 1.4 },
  },
  {
    id: "rehearsal",
    name: "REHEARSAL OVERRUN",
    plain: "practice ran 2 hrs long",
    weight: 12,
    mult: { sam: 0.4, deegan: 1.8, kevin: 0.4, denning: 0.4 },
  },
  {
    id: "merch",
    name: "MERCH SHORTFALL",
    plain: "shirts didn't sell",
    weight: 16,
    mult: { sam: 2.5, deegan: 0, kevin: 0, denning: 0 }, // his one weakness
  },
  {
    id: "turnout",
    name: "LOW TURNOUT SIGNAL",
    plain: "door count under 20",
    weight: 20,
    mult: { sam: 0.5, deegan: 0.5, kevin: 0.5, denning: 1.6 },
  },
  {
    id: "stream",
    name: "STREAM STAGNATION",
    plain: "spotify numbers flat",
    weight: 12,
    mult: { sam: 0.3, deegan: 0.3, kevin: 1.8, denning: 0.3 },
  },
  {
    id: "parking",
    name: "PARKING DISPLACEMENT",
    plain: "someone took his spot",
    weight: 12,
    mult: { sam: 0.3, deegan: 0.3, kevin: 0.3, denning: 1.8 },
  },
  {
    id: "groupchat",
    name: "GROUP CHAT SILENCE",
    plain: "left on read by the band",
    weight: 12,
    mult: { sam: 0.4, deegan: 0.4, kevin: 1.7, denning: 0.4 },
  },
  {
    id: "fiscal",
    name: "FISCAL PRESSURE",
    plain: "rent is due",
    weight: 12,
    mult: { ...ALL },
  },
  {
    id: "ex",
    name: "EX-PARTNER TELEMETRY",
    plain: "ex posted a story",
    weight: 20,
    mult: { sam: 0.4, deegan: 0.4, kevin: 1.5, denning: 1.8 },
  },
  {
    id: "equipment",
    name: "EQUIPMENT FAILURE",
    plain: "gear / van broke",
    weight: 20,
    mult: { sam: 0.4, deegan: 1.6, kevin: 0.4, denning: 1.4 },
  },
  {
    id: "caffeine",
    name: "CAFFEINE VARIANCE",
    plain: "over- or under-caffeinated",
    weight: 6,
    mult: { ...ALL },
  },
  {
    id: "astro",
    name: "ASTROLOGICAL INTERFERENCE",
    plain: "mercury retrograde",
    weight: 6,
    mult: { ...ALL },
  },
  {
    id: "setlist",
    name: "SETLIST DISPUTE",
    plain: "disagreement over the set",
    weight: 12,
    mult: { sam: 0.5, deegan: 0.5, kevin: 0.5, denning: 1.7 },
  },
  {
    id: "monitor",
    name: "MONITOR MIX FAILURE",
    plain: "can't hear himself on stage",
    weight: 12,
    mult: { sam: 0.3, deegan: 0.3, kevin: 1.8, denning: 0.3 },
  },
  {
    id: "social",
    name: "SOCIAL ENGAGEMENT DECLINE",
    plain: "last post underperformed",
    weight: 6,
    mult: { ...ALL },
  },
  {
    id: "algo",
    name: "ALGORITHMIC SUPPRESSION",
    plain: "reel got no reach",
    weight: 12,
    mult: { sam: 1.4, deegan: 0.5, kevin: 1.4, denning: 0.5 },
  },
];

export function variableById(id: string): Variable | undefined {
  return VARIABLES.find((v) => v.id === id);
}

export function multFor(v: Variable, member: MemberId): number {
  return v.mult[member] ?? 1;
}
