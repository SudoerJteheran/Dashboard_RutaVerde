import { crearPRNG, muestrearDirichletUno } from './prng';
import { AltId, UmbralSeguridad } from './types';

function indiceGanadorL2(distanciasNorm: number[][], w: number[]): number {
  let mejorIdx = 0;
  let mejorL2Sq = Number.POSITIVE_INFINITY;
  const nAlt = distanciasNorm.length;
  const nSub = w.length;

  for (let i = 0; i < nAlt; i++) {
    let sumSq = 0;
    const row = distanciasNorm[i];
    for (let j = 0; j < nSub; j++) {
      const wd = w[j] * row[j];
      sumSq += wd * wd;
    }
    if (sumSq < mejorL2Sq) {
      mejorL2Sq = sumSq;
      mejorIdx = i;
    }
  }
  return mejorIdx;
}

/**
 * Sensibilidad local ±25 % reproduciendo el método del cuaderno RutaVerde.ipynb:
 * cada peso w_j se multiplica por U(0,75; 1,25) y se renormaliza para sumar 1.
 */
export function calcularRobustezLocal25(
  distanciasNorm: number[][],
  pesosActuales: number[],
  indiceGanadorActual: number,
  simulaciones = 10000,
  semilla = 2027
): number {
  const rng = crearPRNG(semilla);
  const wTmp = new Array<number>(pesosActuales.length);
  let victorias = 0;

  for (let s = 0; s < simulaciones; s++) {
    let suma = 0;
    for (let j = 0; j < pesosActuales.length; j++) {
      const factor = 0.75 + 0.5 * rng();
      const val = pesosActuales[j] * factor;
      wTmp[j] = val;
      suma += val;
    }
    for (let j = 0; j < pesosActuales.length; j++) {
      wTmp[j] /= suma;
    }
    if (indiceGanadorL2(distanciasNorm, wTmp) === indiceGanadorActual) {
      victorias++;
    }
  }
  return (victorias / simulaciones) * 100;
}

/**
 * Sensibilidad global: 10.000 juegos Dirichlet(1, ..., 1) sobre los 7 subcriterios
 * con semilla fija (2027). Devuelve el % de juegos donde el ganador actual queda 1.º.
 */
export function calcularRobustezAleatoria(
  distanciasNorm: number[][],
  indiceGanadorActual: number,
  simulaciones = 10000,
  semilla = 2027
): number {
  const rng = crearPRNG(semilla);
  let victorias = 0;

  for (let s = 0; s < simulaciones; s++) {
    const w = muestrearDirichletUno(rng, 7);
    if (indiceGanadorL2(distanciasNorm, w) === indiceGanadorActual) {
      victorias++;
    }
  }
  return (victorias / simulaciones) * 100;
}

/**
 * Barrido fino sobre el peso global de seguridad SC3.2 (índice 5),
 * reescalando proporcionalmente los demás subcriterios para sumar 1.
 * Busca el umbral más cercano al peso actual donde cambia el ganador.
 */
export function calcularUmbralSeguridad(
  distanciasNorm: number[][],
  pesosActuales: number[],
  altIds: AltId[],
  indiceGanadorActual: number,
  paso = 0.0001
): UmbralSeguridad {
  const idxSeg = 5;
  const pesoActual = pesosActuales[idxSeg];
  const sumaResto = 1 - pesoActual;

  const construirPesos = (t: number): number[] => {
    const w = new Array<number>(7);
    if (sumaResto <= 1e-12) {
      for (let j = 0; j < 7; j++) w[j] = j === idxSeg ? t : (1 - t) / 6;
    } else {
      for (let j = 0; j < 7; j++) {
        w[j] = j === idxSeg ? t : ((1 - t) * pesosActuales[j]) / sumaResto;
      }
    }
    return w;
  };

  // Primero busca bajando desde pesoActual hacia 0 (caso principal cuando Metro es ganador)
  const pasosAbajo = Math.floor(pesoActual / paso);
  for (let k = 1; k <= pasosAbajo; k++) {
    const t = Math.max(0, pesoActual - k * paso);
    const gan = indiceGanadorL2(distanciasNorm, construirPesos(t));
    if (gan !== indiceGanadorActual) {
      return {
        pesoActual,
        existeCambio: true,
        umbral: t + paso / 2,
        direccion: 'baja',
        nuevaGanadora: altIds[gan],
      };
    }
  }

  // Si no cambia al bajar, busca subiendo hacia 0,99
  const pasosArriba = Math.floor((0.99 - pesoActual) / paso);
  for (let k = 1; k <= pasosArriba; k++) {
    const t = Math.min(0.99, pesoActual + k * paso);
    const gan = indiceGanadorL2(distanciasNorm, construirPesos(t));
    if (gan !== indiceGanadorActual) {
      return {
        pesoActual,
        existeCambio: true,
        umbral: t - paso / 2,
        direccion: 'sube',
        nuevaGanadora: altIds[gan],
      };
    }
  }

  return {
    pesoActual,
    existeCambio: false,
    umbral: null,
    direccion: null,
    nuevaGanadora: null,
  };
}