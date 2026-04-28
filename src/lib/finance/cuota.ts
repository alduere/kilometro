/**
 * Cuota mensual de un crédito hipotecario con sistema francés (cuota fija).
 * @param principal Monto del crédito (después de la inicial), en soles.
 * @param tea Tasa Efectiva Anual (decimal, ej. 0.085 para 8.5%).
 * @param plazoAnios Plazo del crédito en años.
 * @returns Cuota mensual en soles. 0 si principal o plazo son 0.
 */
export function cuotaMensualFrances(
  principal: number,
  tea: number,
  plazoAnios: number,
): number {
  if (principal <= 0 || plazoAnios <= 0) return 0;
  const r = (1 + tea) ** (1 / 12) - 1;
  const n = plazoAnios * 12;
  if (r === 0) return principal / n;
  return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

/** Monto del crédito = precio − inicial. */
export function montoCredito(precio: number, inicialPct: number): number {
  return precio * (1 - inicialPct);
}

/** Suma total de intereses pagados. */
export function totalIntereses(cuotaMensual: number, plazoMeses: number, principal: number): number {
  return cuotaMensual * plazoMeses - principal;
}
