// ---------------------------------------------------------------------------
// Fake order-flow generator. Produces one order at a time, skewed so the tape
// "agrees" with the board (Denning -> BUY YES, Sam -> BUY NO).
// ---------------------------------------------------------------------------

import type { MemberId } from "./config";
import { MEMBERS } from "./config";
import type { Market } from "./engine";
import { hms } from "./engine";
import { makeHandle, TRADER_NAMES } from "./traders";

export interface Order {
  id: number;
  time: string;
  handle: string;
  action: "BUY" | "SELL";
  outcome: "YES" | "NO";
  member: MemberId;
  memberName: string;
  amount: number;
  priceCents: number;
  whale: boolean;
}

// How strongly each member's flow leans toward betting YES (they crash out).
// 1 = always BUY YES, 0 = always BUY NO.
const YES_BIAS: Record<MemberId, number> = {
  sam: 0.18, // people bet he holds
  deegan: 0.5,
  kevin: 0.58,
  denning: 0.84, // people bet he crashes
};

// Relative pick weight — Denning is the favorite, heaviest flow.
const FLOW_WEIGHT: Record<MemberId, number> = {
  sam: 0.7,
  deegan: 1,
  kevin: 1.3,
  denning: 1.9,
};

let orderSeq = 0;

// Members recently jumping get a temporary flow boost (a flurry around a move).
export function pickMember(
  market: Market,
  hot: Partial<Record<MemberId, number>>,
): MemberId {
  const weights = MEMBERS.map((m) => {
    const boost = hot[m.id] ? hot[m.id]! : 0;
    return { id: m.id, w: FLOW_WEIGHT[m.id] + boost };
  });
  const total = weights.reduce((a, b) => a + b.w, 0);
  let r = Math.random() * total;
  for (const w of weights) {
    r -= w.w;
    if (r <= 0) return w.id;
  }
  return "denning";
}

function pickAmount(): { amount: number; whale: boolean } {
  const r = Math.random();
  if (r < 0.7) return { amount: 100 + Math.floor(Math.random() * 2400), whale: false };
  if (r < 0.95)
    return { amount: 2500 + Math.floor(Math.random() * 22500), whale: false };
  return { amount: 25000 + Math.floor(Math.random() * 125000), whale: true };
}

export function makeOrder(
  market: Market,
  hot: Partial<Record<MemberId, number>>,
): Order {
  const memberId = pickMember(market, hot);
  const st = market.members[memberId];
  const cfg = market.memberConfig(memberId);

  const outcome: "YES" | "NO" = Math.random() < YES_BIAS[memberId] ? "YES" : "NO";
  // Mostly entries (BUY); a minority of profit-taking (SELL).
  const action: "BUY" | "SELL" = Math.random() < 0.82 ? "BUY" : "SELL";

  const { amount, whale } = pickAmount();
  const name = TRADER_NAMES[Math.floor(Math.random() * TRADER_NAMES.length)];

  return {
    id: orderSeq++,
    time: hms(),
    handle: makeHandle(name),
    action,
    outcome,
    member: memberId,
    memberName: cfg.name,
    amount,
    priceCents: Math.round(st.p),
    whale,
  };
}

// Next inter-order delay, 400–1500ms.
export function nextDelay(): number {
  return 400 + Math.floor(Math.random() * 1100);
}
