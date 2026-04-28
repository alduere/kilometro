import { describe, it, expect } from "vitest";
import { calcularIgvCompra } from "./igv";

describe("calcularIgvCompra", () => {
  it("usado: IGV = 0", () => {
    expect(calcularIgvCompra(300_000, "usado")).toBe(0);
  });
  it("nuevo: 18% sobre el 50% del precio", () => {
    // base = 300_000 × 0.5 = 150_000
    // igv = 150_000 × 0.18 = 27_000
    expect(calcularIgvCompra(300_000, "nuevo")).toBeCloseTo(27_000, 0);
  });
});
