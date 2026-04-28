import { describe, it, expect } from "vitest";
import { estimarPredialMensual } from "./predial";

describe("estimarPredialMensual", () => {
  it("autoavalúo 200_000 → ~100/mes (0.6% anual / 12)", () => {
    // 200_000 × 0.006 / 12 = 100
    expect(estimarPredialMensual(200_000)).toBeCloseTo(100, 0);
  });
});
