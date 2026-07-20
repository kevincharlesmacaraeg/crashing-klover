"use client";

import { useEffect, useRef, useState } from "react";
import { DRIFT, MEMBER_IDS, type MemberId } from "@/lib/config";
import {
  Market,
  hms,
  restingTarget,
  yesterdayIndex,
  type AlertLine,
  type MemberState,
} from "@/lib/engine";
import { makeOrder, nextDelay, type Order } from "@/lib/tape";
import { isoDay } from "@/lib/rng";
import { variableById } from "@/lib/variables";

export interface Snapshot {
  dateStr: string;
  members: MemberState[]; // in config order (sam..denning)
  active: string[]; // active variable ids
  tape: Order[]; // newest first, capped
  alerts: AlertLine[]; // newest first, capped
  index: number; // live average probability
  yesterday: number; // yesterday's resting index
  mounted: boolean; // false during SSR/first paint
}

const TAPE_CAP = 40;
const ALERT_CAP = 40;

function snapMembers(market: Market): MemberState[] {
  return MEMBER_IDS.map((id) => {
    const s = market.members[id];
    return { ...s, history: [...s.history] };
  });
}

function liveIndex(market: Market): number {
  const sum = MEMBER_IDS.reduce((a, id) => a + market.members[id].p, 0);
  return sum / MEMBER_IDS.length;
}

export function useMarket(): Snapshot {
  // The date is resolved once, deterministically, for SSR/hydration parity.
  const dateStr = isoDay(new Date());
  const marketRef = useRef<Market | null>(null);
  if (marketRef.current === null) marketRef.current = new Market(dateStr);
  const market = marketRef.current;

  const [snap, setSnap] = useState<Snapshot>(() => ({
    dateStr,
    members: snapMembers(market),
    active: [...market.active],
    tape: [],
    alerts: [],
    index: liveIndex(market),
    yesterday: yesterdayIndex(dateStr),
    mounted: false,
  }));

  // flurry counters: extra order-flow weight after a sharp move.
  const hotRef = useRef<Partial<Record<MemberId, number>>>({});
  const alertsRef = useRef<AlertLine[]>([]);
  const tapeRef = useRef<Order[]>([]);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Restore prior session (same day) so the sparkline continues. Optional.
    try {
      const raw = localStorage.getItem(`ck:${dateStr}`);
      if (raw) {
        const saved = JSON.parse(raw) as Record<
          MemberId,
          { p: number; history: number[]; volume: number; traders: number }
        >;
        for (const id of MEMBER_IDS) {
          const s = saved[id];
          if (s && Number.isFinite(s.p)) {
            market.members[id].p = s.p;
            market.members[id].prevP = s.p;
            if (Array.isArray(s.history) && s.history.length)
              market.members[id].history = s.history.slice(-DRIFT.historyLength);
            if (Number.isFinite(s.volume))
              market.members[id].volume = Math.max(
                market.members[id].volume,
                s.volume,
              );
            if (Number.isFinite(s.traders))
              market.members[id].traders = Math.max(
                market.members[id].traders,
                s.traders,
              );
          }
        }
      }
    } catch {
      /* ignore */
    }

    // If reduced motion, settle everyone at their resting target and freeze.
    if (reduced) {
      for (const id of MEMBER_IDS) {
        const m = market.memberConfig(id);
        const t = restingTarget(m, market.active);
        market.members[id].p = t;
        market.members[id].prevP = t;
        market.members[id].history = Array(DRIFT.historyLength).fill(t);
      }
    }

    setSnap((s) => ({
      ...s,
      members: snapMembers(market),
      active: [...market.active],
      index: liveIndex(market),
      mounted: true,
    }));

    const timers: Array<ReturnType<typeof setTimeout>> = [];
    let stopped = false;

    // --- per-second drift ---------------------------------------------------
    let tickTimer: ReturnType<typeof setInterval> | null = null;
    if (!reduced) {
      tickTimer = setInterval(() => {
        const newAlerts = market.tick();
        for (const id of MEMBER_IDS) {
          const st = market.members[id];
          if (Math.abs(st.p - st.prevP) > 2.5) {
            hotRef.current[id] = 7; // spark a flurry
          }
        }
        if (newAlerts.length) {
          alertsRef.current = [...newAlerts.reverse(), ...alertsRef.current].slice(
            0,
            ALERT_CAP,
          );
        }
        setSnap((s) => ({
          ...s,
          members: snapMembers(market),
          index: liveIndex(market),
          alerts: alertsRef.current,
        }));
      }, DRIFT.tickMs);
    }

    // --- trader tape --------------------------------------------------------
    const emit = () => {
      if (stopped) return;
      const order = makeOrder(market, hotRef.current);
      market.members[order.member].volume += order.amount;
      if (Math.random() < 0.25) market.members[order.member].traders += 1;
      if (hotRef.current[order.member]) {
        hotRef.current[order.member] = Math.max(
          0,
          (hotRef.current[order.member] ?? 0) - 1,
        );
      }
      tapeRef.current = [order, ...tapeRef.current].slice(0, TAPE_CAP);

      setSnap((s) => ({
        ...s,
        members: snapMembers(market),
        tape: tapeRef.current,
      }));

      const anyHot = Object.values(hotRef.current).some((n) => (n ?? 0) > 0);
      const delay = anyHot ? 140 + Math.floor(Math.random() * 320) : nextDelay();
      timers.push(setTimeout(emit, delay));
    };
    timers.push(setTimeout(emit, 500));

    // --- slow condition flips (board shifts on its own) ---------------------
    const flipTimer = setInterval(
      () => {
        const v = market.flipOne();
        if (!v) return;
        const on = market.active.has(v.id);
        alertsRef.current = [
          {
            time: hms(),
            text: on
              ? `CONDITION DETECTED — ${v.name}.`
              : `CONDITION CLEARED — ${v.name}.`,
            level: (on ? "up" : "down") as "up" | "down",
          },
          ...alertsRef.current,
        ].slice(0, ALERT_CAP);
        setSnap((s) => ({
          ...s,
          active: [...market.active],
          alerts: alertsRef.current,
        }));
      },
      16000 + Math.floor(Math.random() * 8000),
    );

    // --- persist ------------------------------------------------------------
    const saveTimer = setInterval(() => {
      try {
        const out: Record<string, unknown> = {};
        for (const id of MEMBER_IDS) {
          const s = market.members[id];
          out[id] = {
            p: s.p,
            history: s.history,
            volume: s.volume,
            traders: s.traders,
          };
        }
        localStorage.setItem(`ck:${dateStr}`, JSON.stringify(out));
      } catch {
        /* ignore */
      }
    }, 5000);

    return () => {
      stopped = true;
      if (tickTimer) clearInterval(tickTimer);
      clearInterval(flipTimer);
      clearInterval(saveTimer);
      for (const t of timers) clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return snap;
}

export function activeVariableNames(ids: string[]): string[] {
  return ids
    .map((id) => variableById(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v))
    .map((v) => v.name);
}
