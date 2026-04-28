import { UIT_VIGENTE } from "./constants";

const TASA_BASE_UIT = 0.0081;       // 0.81% sobre primera UIT
const TASA_EXCESO = 0.0015;         // 1.5/1000 sobre exceso

/**
 * Estimación SUNARP (registros públicos) — derechos registrales por
 * inscripción de compraventa. Aproximación práctica.
 * @param precio Precio de la propiedad en soles.
 */
export function calcularSunarp(precio: number): number {
  const base = TASA_BASE_UIT * UIT_VIGENTE;
  if (precio <= UIT_VIGENTE) {
    return TASA_BASE_UIT * precio;
  }
  const exceso = precio - UIT_VIGENTE;
  return base + exceso * TASA_EXCESO;
}
