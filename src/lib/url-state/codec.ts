import LZString from "lz-string";
import type { CalcInputs } from "../../features/inmobiliario/calculadora/types";

export function encodeInputs(inputs: CalcInputs): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(inputs));
}

export function decodeInputs(encoded: string): CalcInputs | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    return JSON.parse(json) as CalcInputs;
  } catch {
    return null;
  }
}
