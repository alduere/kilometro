const NF = new Intl.NumberFormat("es-PE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function fmtSoles(n: number): string {
  return `S/ ${NF.format(n)}`;
}

export function fmtDolares(n: number): string {
  return `$ ${NF.format(n)}`;
}

export function fmtPercent(decimal: number): string {
  return `${(decimal * 100).toFixed(2)}%`;
}

export function fmtAnios(n: number): string {
  if (!isFinite(n)) return "—";
  return `${n.toFixed(1)} a`;
}
