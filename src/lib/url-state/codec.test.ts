import { describe, it, expect } from "vitest";
import { encodeInputs, decodeInputs } from "./codec";
import { calcInputsDefault } from "../../features/inmobiliario/calculadora/defaults";

describe("codec URL", () => {
  it("round-trip preserva los inputs", () => {
    const encoded = encodeInputs(calcInputsDefault);
    const decoded = decodeInputs(encoded);
    expect(decoded).toEqual(calcInputsDefault);
  });

  it("decode de string inválido retorna null", () => {
    expect(decodeInputs("garbage")).toBeNull();
  });

  it("encoded contiene solo caracteres URL-safe", () => {
    const encoded = encodeInputs(calcInputsDefault);
    expect(encoded).toMatch(/^[A-Za-z0-9+\-_./*'!$~()]+$/);
  });
});
