import { describe, it, expect } from "vitest";
import { fmtSoles, fmtDolares, fmtPercent, fmtAnios } from "./format";

describe("formatters", () => {
  it("fmtSoles 1234.5 → 'S/ 1,234.50'", () => {
    expect(fmtSoles(1234.5)).toBe("S/ 1,234.50");
  });
  it("fmtDolares 1234.5 → '$ 1,234.50'", () => {
    expect(fmtDolares(1234.5)).toBe("$ 1,234.50");
  });
  it("fmtPercent 0.0625 → '6.25%'", () => {
    expect(fmtPercent(0.0625)).toBe("6.25%");
  });
  it("fmtAnios 14.3 → '14.3 a'", () => {
    expect(fmtAnios(14.3)).toBe("14.3 a");
  });
  it("fmtAnios Infinity → '— '", () => {
    expect(fmtAnios(Infinity)).toBe("—");
  });
});
