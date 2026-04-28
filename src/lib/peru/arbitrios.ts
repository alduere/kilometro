/**
 * Estimación de arbitrios municipales mensual basada en precio (proxy
 * para distrito y tamaño). Editable por el usuario.
 */
export function estimarArbitriosMensual(precio: number): number {
  if (precio < 150_000) return 80;
  if (precio < 400_000) return 110;
  return 150;
}
