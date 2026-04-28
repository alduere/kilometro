import { describe, it, expect } from "vitest";
import { aSoles } from "./normalize";

describe("aSoles", () => {
  it("S/ pasa idéntico", () => {
    expect(aSoles(1000, "S/", 3.78)).toBe(1000);
  });
  it("US$ se multiplica por TC", () => {
    expect(aSoles(1000, "US$", 3.78)).toBeCloseTo(3780, 2);
  });
});
