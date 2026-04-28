import { describe, it, expect } from "vitest";
import { calcularIgvCompra } from "./igv";

describe("calcularIgvCompra", () => {
  it("usado: IGV = 0 sin importar tipo de comprador", () => {
    expect(calcularIgvCompra(300_000, "usado", "natural")).toBe(0);
    expect(calcularIgvCompra(300_000, "usado", "juridica")).toBe(0);
  });

  it("nuevo + persona natural: IGV = 0 (inafecto al comprador particular)", () => {
    expect(calcularIgvCompra(300_000, "nuevo", "natural")).toBe(0);
  });

  it("nuevo + persona jurídica: 18% sobre el 50% del precio", () => {
    // base = 300_000 × 0.5 = 150_000
    // igv = 150_000 × 0.18 = 27_000
    expect(calcularIgvCompra(300_000, "nuevo", "juridica")).toBeCloseTo(27_000, 0);
  });
});
