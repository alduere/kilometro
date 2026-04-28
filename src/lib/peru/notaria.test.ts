import { describe, it, expect } from "vitest";
import { estimarNotaria } from "./notaria";

describe("estimarNotaria", () => {
  it("default: 0.4% del precio", () => {
    expect(estimarNotaria(300_000)).toBeCloseTo(1_200, 0);
  });
});
