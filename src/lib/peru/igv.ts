import { IGV_PCT } from "./constants";

const BASE_IMPONIBLE_NUEVO = 0.5;

/**
 * IGV en compra de inmueble.
 * - Usado: 0 (no aplica).
 * - Nuevo: 18% sobre el 50% del precio (50% es valor del terreno, exonerado).
 */
export function calcularIgvCompra(precio: number, tipo: "nuevo" | "usado"): number {
  if (tipo === "usado") return 0;
  return precio * BASE_IMPONIBLE_NUEVO * IGV_PCT;
}
