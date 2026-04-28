export type Moneda = "S/" | "US$";

/** Normaliza un monto a soles usando el tipo de cambio dado. */
export function aSoles(monto: number, moneda: Moneda, tipoCambio: number): number {
  return moneda === "S/" ? monto : monto * tipoCambio;
}
