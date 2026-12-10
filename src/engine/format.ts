/**
 * Formateo estricto en español de Colombia:
 * coma decimal (,) y punto de miles (.).
 */
export function fmtNumero(valor: number, decimales = 0): string {
  const fijo = valor.toFixed(decimales);
  const [entero, decimal] = fijo.split('.');
  const enteroConMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decimal !== undefined ? `${enteroConMiles},${decimal}` : enteroConMiles;
}

export function fmtPesosEnteros(valor: number): string {
  return `$${fmtNumero(Math.round(valor), 0)}`;
}

/**
 * Clasificación cualitativa del riesgo vial (supuesto propio documentado):
 * fallecidos por 100 millones de pasajero-km:
 *   < 1       -> riesgo muy bajo
 *   [1, 5)    -> riesgo bajo
 *   [5, 10)   -> riesgo medio
 *   >= 10     -> riesgo alto
 */
export function clasificarNivelRiesgo(fallecidosPor100Mpkm: number): string {
  if (fallecidosPor100Mpkm < 1) return 'riesgo muy bajo';
  if (fallecidosPor100Mpkm < 5) return 'riesgo bajo';
  if (fallecidosPor100Mpkm < 10) return 'riesgo medio';
  return 'riesgo alto';
}