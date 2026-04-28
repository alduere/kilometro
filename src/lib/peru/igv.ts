import { IGV_PCT } from "./constants";

const BASE_IMPONIBLE_NUEVO = 0.5;

/**
 * IGV en compra de inmueble.
 * - Usado: 0 (no aplica, transferencia entre particulares no genera IGV).
 * - Nuevo + persona natural: 0 (la primera venta a persona natural está
 *   inafecta de IGV en la práctica del comprador particular).
 * - Nuevo + persona jurídica: 18% sobre el 50% del precio (el otro 50%
 *   se considera valor del terreno, exonerado).
 */
export function calcularIgvCompra(
  precio: number,
  tipoInmueble: "nuevo" | "usado",
  tipoComprador: "natural" | "juridica",
): number {
  if (tipoInmueble === "usado") return 0;
  if (tipoComprador === "natural") return 0;
  return precio * BASE_IMPONIBLE_NUEVO * IGV_PCT;
}
