import { describe, it, expect } from "vitest";
import { calcularSunarp } from "./sunarp";

describe("calcularSunarp", () => {
  it("propiedad de 1 UIT (5350) paga ~0.81% UIT", () => {
    // 0.0081 × 5350 = 43.335
    expect(calcularSunarp(5_350)).toBeCloseTo(43.34, 1);
  });
  it("propiedad de 200,000 paga UIT base + 1.5/1000 sobre exceso", () => {
    // base = 0.0081 × 5350 = 43.335
    // exceso = 200_000 - 5_350 = 194_650
    // exceso × 0.0015 = 291.975
    // total = 335.31
    expect(calcularSunarp(200_000)).toBeCloseTo(335.31, 0);
  });
  it("propiedades grandes siguen aplicando 1.5/1000", () => {
    expect(calcularSunarp(1_000_000)).toBeCloseTo(43.335 + (1_000_000 - 5_350) * 0.0015, 0);
  });
});
