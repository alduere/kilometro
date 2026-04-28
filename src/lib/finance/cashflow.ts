/**
 * Cashflow mensual: renta - cuota_hipoteca - gastos_mensuales - vacancia_prorrateada
 * vacancia se prorratea como (renta * vacanciaPct) por mes.
 */
export function cashflowMensual(
  rentaMensual: number,
  cuotaMensual: number,
  gastosMensuales: number,
  vacanciaPct: number,
): number {
  const vacanciaProrrateada = rentaMensual * vacanciaPct;
  return rentaMensual - cuotaMensual - gastosMensuales - vacanciaProrrateada;
}
