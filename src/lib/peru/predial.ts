const TASA_EFECTIVA_ANUAL = 0.006;

/**
 * Estimación de impuesto predial mensual basada en autoavalúo.
 * Usa una tasa efectiva agregada de 0.6% anual (simplificación de la
 * escala progresiva de 0.2% / 0.6% / 1.0%). Editable por el usuario.
 */
export function estimarPredialMensual(autoavaluo: number): number {
  return (autoavaluo * TASA_EFECTIVA_ANUAL) / 12;
}
