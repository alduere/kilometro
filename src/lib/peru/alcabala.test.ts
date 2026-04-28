import { describe, it, expect } from "vitest";
import { calcularAlcabala } from "./alcabala";

describe("calcularAlcabala", () => {
  it("autoavalúo bajo 10 UIT no paga alcabala", () => {
    expect(calcularAlcabala(50_000)).toBe(0);
  });
  it("autoavalúo igual a 10 UIT no paga alcabala", () => {
    expect(calcularAlcabala(53_500)).toBe(0); // 10 × 5350
  });
  it("autoavalúo de 200,000 paga 3% sobre el exceso", () => {
    // exceso = 200_000 - 53_500 = 146_500
    // alcabala = 146_500 × 0.03 = 4_395
    expect(calcularAlcabala(200_000)).toBeCloseTo(4_395, 0);
  });
  it("autoavalúo de 1,000,000 paga sobre exceso completo", () => {
    expect(calcularAlcabala(1_000_000)).toBeCloseTo((1_000_000 - 53_500) * 0.03, 0);
  });
});
