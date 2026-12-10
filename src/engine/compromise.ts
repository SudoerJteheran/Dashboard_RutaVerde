import { asignarRangos } from './ahp';
import { MatrizFila, ResultadoCompromiso, SubcriterioMeta } from './types';

export function calcularNormasLp(
  distanciasNorm: number[][],
  pesos: number[]
): { L1: number[]; L2: number[]; Linf: number[] } {
  const nAlt = distanciasNorm.length;
  const nSub = pesos.length;
  const L1 = new Array<number>(nAlt);
  const L2 = new Array<number>(nAlt);
  const Linf = new Array<number>(nAlt);

  for (let i = 0; i < nAlt; i++) {
    let s1 = 0;
    let s2 = 0;
    let smax = 0;
    for (let j = 0; j < nSub; j++) {
      const wd = pesos[j] * distanciasNorm[i][j];
      s1 += wd;
      s2 += wd * wd;
      if (wd > smax) smax = wd;
    }
    L1[i] = s1;
    L2[i] = Math.sqrt(s2);
    Linf[i] = smax;
  }

  return { L1, L2, Linf };
}

/**
 * Programación de compromiso (hoja 5_Prog_Compromiso).
 * Barra de cercanía al ideal: 1 − L2 / L2máx, con L2máx = √(Σ wj²).
 */
export function calcularProgramacionCompromiso(
  matriz: MatrizFila[],
  subcriterios: SubcriterioMeta[],
  pesosGlobales: number[]
): ResultadoCompromiso {
  const nAlt = matriz.length;
  const nSub = subcriterios.length;

  const ideal = new Array<number>(nSub);
  const antiIdeal = new Array<number>(nSub);

  for (let j = 0; j < nSub; j++) {
    const col = matriz.map((f) => f.valores[j]);
    if (subcriterios[j].tipo === 'min') {
      ideal[j] = Math.min(...col);
      antiIdeal[j] = Math.max(...col);
    } else {
      ideal[j] = Math.max(...col);
      antiIdeal[j] = Math.min(...col);
    }
  }

  const distanciasNorm: number[][] = Array.from({ length: nAlt }, (_, i) =>
    Array.from({ length: nSub }, (_, j) => {
      const rango = Math.abs(ideal[j] - antiIdeal[j]);
      if (rango === 0) return 0;
      return Math.abs(ideal[j] - matriz[i].valores[j]) / rango;
    })
  );

  const cercaniaRadar = distanciasNorm.map((row) => row.map((d) => 1 - d));
  const { L1, L2, Linf } = calcularNormasLp(distanciasNorm, pesosGlobales);

  const L2Max = Math.sqrt(pesosGlobales.reduce((acc, w) => acc + w * w, 0));
  const cercaniaL2 = L2.map((val) => (L2Max > 0 ? Math.max(0, 1 - val / L2Max) : 0));

  return {
    ideal,
    antiIdeal,
    distanciasNorm,
    cercaniaRadar,
    L1,
    L2,
    Linf,
    L2Max,
    cercaniaL2,
    rangosL1: asignarRangos(L1, false),
    rangosL2: asignarRangos(L2, false),
    rangosLinf: asignarRangos(Linf, false),
  };
}