import { describe, it, expect } from "vitest";
import { estimarArbitriosMensual } from "./arbitrios";

describe("estimarArbitriosMensual", () => {
  it("propiedad económica < 150_000 → 80 soles/mes", () => {
    expect(estimarArbitriosMensual(120_000)).toBe(80);
  });
  it("propiedad media 150-400k → 110 soles/mes", () => {
    expect(estimarArbitriosMensual(250_000)).toBe(110);
  });
  it("propiedad alta > 400k → 150 soles/mes", () => {
    expect(estimarArbitriosMensual(800_000)).toBe(150);
  });
});
