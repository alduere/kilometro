const TASA_NOTARIA_DEFAULT = 0.004;

/** Estimación de notaría — default 0.4% del precio. Editable por el usuario. */
export function estimarNotaria(precio: number): number {
  return precio * TASA_NOTARIA_DEFAULT;
}
