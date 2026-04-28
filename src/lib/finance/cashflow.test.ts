import { describe, it, expect } from "vitest";
import { cashflowMensual } from "./cashflow";

describe("cashflowMensual", () => {
  it("renta - cuota - gastos - vacancia_prorrateada", () => {
    // 1500 - 1100 - 250 - (1500*0.05) = 1500 - 1100 - 250 - 75 = 75
    expect(cashflowMensual(1500, 1100, 250, 0.05)).toBeCloseTo(75, 2);
  });
});
