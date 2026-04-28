import { describe, it, expect } from "vitest";
import { UIT_2026, IGV_PCT, ITF_PCT } from "./constants";

describe("constants Perú", () => {
  it("UIT 2026 = 5350 soles", () => {
    expect(UIT_2026).toBe(5350);
  });
  it("IGV = 18%", () => {
    expect(IGV_PCT).toBe(0.18);
  });
  it("ITF = 0.005%", () => {
    expect(ITF_PCT).toBe(0.00005);
  });
});
