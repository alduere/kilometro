export function noi(rentaMensual: number, vacanciaPct: number, gastosMensuales: number): number {
  const rentaEfectivaAnual = rentaMensual * 12 * (1 - vacanciaPct);
  const gastosAnuales = gastosMensuales * 12;
  return rentaEfectivaAnual - gastosAnuales;
}

export function yieldBruto(rentaMensual: number, precio: number): number {
  if (precio === 0) return 0;
  return (rentaMensual * 12) / precio;
}

export function yieldNeto(
  rentaMensual: number,
  vacanciaPct: number,
  gastosMensuales: number,
  precio: number,
): number {
  if (precio === 0) return 0;
  return noi(rentaMensual, vacanciaPct, gastosMensuales) / precio;
}

export function capRate(
  rentaMensual: number,
  vacanciaPct: number,
  gastosMensuales: number,
  precio: number,
  costosCierre: number,
): number {
  const total = precio + costosCierre;
  if (total === 0) return 0;
  return noi(rentaMensual, vacanciaPct, gastosMensuales) / total;
}

export function cashOnCash(
  rentaMensual: number,
  vacanciaPct: number,
  gastosMensuales: number,
  cuotaMensual: number,
  inversionInicial: number,
): number {
  if (inversionInicial === 0) return 0;
  const cashflowAnual = noi(rentaMensual, vacanciaPct, gastosMensuales) - cuotaMensual * 12;
  return cashflowAnual / inversionInicial;
}

export function paybackSimple(inversionInicial: number, cashflowAnual: number): number {
  if (cashflowAnual <= 0) return Infinity;
  return inversionInicial / cashflowAnual;
}

export function multiplicadorAlquiler(precio: number, rentaMensual: number): number {
  if (rentaMensual === 0) return Infinity;
  return precio / (rentaMensual * 12);
}
