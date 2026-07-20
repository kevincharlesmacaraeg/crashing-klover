"use client";

import { useRef } from "react";
import type { MemberState } from "@/lib/engine";
import type { MemberId } from "@/lib/config";
import { MemberCard } from "./MemberCard";

export function Board({
  members,
  mounted,
  onBet,
}: {
  members: MemberState[];
  mounted: boolean;
  onBet: (name: string) => void;
}) {
  // Rank by current probability, descending (highest crash-out risk on top).
  const ranked = [...members].sort((a, b) => b.p - a.p);
  const prevRank = useRef<Partial<Record<MemberId, number>>>({});

  const flashClass: Partial<Record<MemberId, string>> = {};
  ranked.forEach((m, i) => {
    const before = prevRank.current[m.id];
    if (mounted && before !== undefined && before !== i) {
      flashClass[m.id] = before > i ? "flash-up" : "flash-down";
    }
    prevRank.current[m.id] = i;
  });

  return (
    <div className="flex flex-col gap-2.5">
      {ranked.map((m, i) => (
        <div key={m.id} className={flashClass[m.id] ?? ""}>
          <MemberCard state={m} rank={i + 1} mounted={mounted} onBet={onBet} />
        </div>
      ))}
    </div>
  );
}
