/**
 * Generador pseudoaleatorio determinista Mulberry32 (32 bits).
 * Permite reproducibilidad exacta en el navegador sin dependencias externas.
 */
export function crearPRNG(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Muestra un vector en el simplex de dimensión k según Dirichlet(1, ..., 1),
 * usando exponenciales estándar Exp(1) = -ln(U) normalizadas.
 */
export function muestrearDirichletUno(rng: () => number, k = 7): number[] {
  const vals = new Array<number>(k);
  let suma = 0;
  for (let i = 0; i < k; i++) {
    const u = Math.max(rng(), 1e-12);
    const g = -Math.log(u);
    vals[i] = g;
    suma += g;
  }
  for (let i = 0; i < k; i++) {
    vals[i] /= suma;
  }
  return vals;
}