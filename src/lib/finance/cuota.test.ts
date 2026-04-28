import { describe, it, expect } from "vitest";
import { cuotaMensualFrances, montoCredito, totalIntereses } from "./cuota";

describe("cuotaMensualFrances (TEA)", () => {
  it("crédito 100k a 10% TEA por 20 años ≈ 936.64/mes", () => {
    // r_mensual = (1.10)^(1/12) - 1 ≈ 0.00797414
    // n = 240
    // cuota ≈ 936.64 (TEA → monthly effective conversion)
    expect(cuotaMensualFrances(100_000, 0.10, 20)).toBeCloseTo(936.64, 1);
  });
  it("crédito 0 → cuota 0", () => {
    expect(cuotaMensualFrances(0, 0.10, 20)).toBe(0);
  });
  it("plazo 0 → cuota 0", () => {
    expect(cuotaMensualFrances(100_000, 0.10, 0)).toBe(0);
  });
});

describe("montoCredito", () => {
  it("precio 300k - inicial 20% = 240k", () => {
    expect(montoCredito(300_000, 0.20)).toBe(240_000);
  });
});

describe("totalIntereses", () => {
  it("cuota * meses - principal", () => {
    expect(totalIntereses(947.85, 240, 100_000)).toBeCloseTo(947.85 * 240 - 100_000, 1);
  });
});
