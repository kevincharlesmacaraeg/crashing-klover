import { describe, expect, it } from "vitest";
import { MEMBERS, memberById } from "../config";
import { restingTarget } from "../engine";
import { VARIABLES } from "../variables";

describe("crash-out invariant", () => {
  it("with all variables off, Sam < Deegan < Kevin < Denning", () => {
    const none: string[] = [];
    const sam = restingTarget(memberById("sam"), none);
    const deegan = restingTarget(memberById("deegan"), none);
    const kevin = restingTarget(memberById("kevin"), none);
    const denning = restingTarget(memberById("denning"), none);

    expect(sam).toBeLessThan(deegan);
    expect(deegan).toBeLessThan(kevin);
    expect(kevin).toBeLessThan(denning);

    // resting == baseline when nothing is active
    expect(sam).toBe(18);
    expect(denning).toBe(61);
  });

  it("MERCH SHORTFALL only moves Sam", () => {
    const active = ["merch"];
    for (const m of MEMBERS) {
      const base = restingTarget(m, []);
      const withMerch = restingTarget(m, active);
      if (m.id === "sam") expect(withMerch).toBeGreaterThan(base);
      else expect(withMerch).toBe(base);
    }
  });

  it("every variable id is unique", () => {
    const ids = VARIABLES.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("Denning is the most sensitive, Sam the least", () => {
    const sens = MEMBERS.map((m) => m.sensitivity);
    expect(Math.min(...sens)).toBe(memberById("sam").sensitivity);
    expect(Math.max(...sens)).toBe(memberById("denning").sensitivity);
  });
});
