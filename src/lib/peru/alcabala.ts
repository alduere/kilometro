import { UIT_VIGENTE } from "./constants";

const EXONERACION_UITS = 10;
const TASA = 0.03;

/**
 * Alcabala: 3% sobre el exceso de 10 UIT del autoavalúo.
 * @param autoavaluo Valor de autoavalúo en soles.
 * @returns Monto de alcabala en soles (0 si autoavalúo ≤ 10 UIT).
 */
export function calcularAlcabala(autoavaluo: number): number {
  const exoneracion = EXONERACION_UITS * UIT_VIGENTE;
  if (autoavaluo <= exoneracion) return 0;
  return (autoavaluo - exoneracion) * TASA;
}
