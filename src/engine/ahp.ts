import {
  ConsistenciaAHP,
  JuicioPar,
  JuiciosAHP,
  MatrizFila,
  PesosCriterios,
  ResultadoAHPAlternativas,
  ResultadoPesos,
  SubcriterioMeta,
} from './types';

export const RI_SAATY: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
};

/** Convierte un juicio dirigido (A vs B) a razón a_AB. */
export function razonJuicio(j: JuicioPar): number {
  return j.favorece === 'A' ? j.valor : 1 / j.valor;
}

/** Prioridades por media geométrica de filas (hoja 3_Pesos_AHP). */
export function calcularPrioridades(M: number[][]): number[] {
  const n = M.length;
  const geoms = new Array<number>(n);
  let suma = 0;
  for (let i = 0; i < n; i++) {
    let prod = 1;
    for (let j = 0; j < n; j++) {
      prod *= M[i][j];
    }
    const g = Math.pow(prod, 1 / n);
    geoms[i] = g;
    suma += g;
  }
  return geoms.map((g) => g / suma);
}

/** λmax, CI y CR según Saaty y la hoja 3_Pesos_AHP. */
export function calcularConsistencia(M: number[][], w: number[]): ConsistenciaAHP {
  const n = M.length;
  let sumaLam = 0;
  for (let i = 0; i < n; i++) {
    let aw = 0;
    for (let j = 0; j < n; j++) {
      aw += M[i][j] * w[j];
    }
    sumaLam += aw / w[i];
  }
  const lambdaMax = sumaLam / n;
  const ci = n > 2 ? (lambdaMax - n) / (n - 1) : 0;
  const ri = RI_SAATY[n] ?? 0;
  const cr = n > 2 && ri > 0 ? ci / ri : 0;
  return {
    w,
    lambdaMax,
    ci,
    cr,
    consistente: cr < 0.1,
  };
}

export function calcularPesosDesdeJuicios(
  juicios: JuiciosAHP,
  overrideCriterios: PesosCriterios | null = null
): ResultadoPesos {
  // Orden criterios: [Ambiental, Económico, Funcional]
  const aAmbEco = razonJuicio(juicios.ambVsEco);
  const aFunAmb = razonJuicio(juicios.funVsAmb); // Funcional vs Ambiental
  const aAmbFun = 1 / aFunAmb;
  const aEcoFun = razonJuicio(juicios.ecoVsFun);

  const M_crit = [
    [1, aAmbEco, aAmbFun],
    [1 / aAmbEco, 1, aEcoFun],
    [aFunAmb, 1 / aEcoFun, 1],
  ];

  // Orden Ambiental: [SC1.1 Operativas, SC1.2 Fabricación]
  const aOpFab = razonJuicio(juicios.opVsFab);
  const M_amb = [
    [1, aOpFab],
    [1 / aOpFab, 1],
  ];

  // Orden Económico: [SC2.1 Inversión, SC2.2 Costo operativo]
  const aInvOp = razonJuicio(juicios.invVsOp);
  const M_eco = [
    [1, aInvOp],
    [1 / aInvOp, 1],
  ];

  // Orden Funcional: [SC3.1 Tiempo, SC3.2 Seguridad, SC3.3 Comodidad]
  const aSegTie = razonJuicio(juicios.segVsTie); // Seguridad vs Tiempo
  const aTieSeg = 1 / aSegTie;
  const aTieCom = razonJuicio(juicios.tieVsCom);
  const aSegCom = razonJuicio(juicios.segVsCom);

  const M_fun = [
    [1, aTieSeg, aTieCom],
    [aSegTie, 1, aSegCom],
    [1 / aTieCom, 1 / aSegCom, 1],
  ];

  const cCrit = calcularConsistencia(M_crit, calcularPrioridades(M_crit));
  const cAmb = calcularConsistencia(M_amb, calcularPrioridades(M_amb));
  const cEco = calcularConsistencia(M_eco, calcularPrioridades(M_eco));
  const cFun = calcularConsistencia(M_fun, calcularPrioridades(M_fun));

  const pesosCriteriosAHP: PesosCriterios = {
    ambiental: cCrit.w[0],
    economico: cCrit.w[1],
    funcional: cCrit.w[2],
  };

  let pesosCriteriosUsados = pesosCriteriosAHP;
  let pesosManuales = false;

  if (overrideCriterios) {
    const s =
      overrideCriterios.ambiental + overrideCriterios.economico + overrideCriterios.funcional;
    if (s > 0) {
      pesosCriteriosUsados = {
        ambiental: overrideCriterios.ambiental / s,
        economico: overrideCriterios.economico / s,
        funcional: overrideCriterios.funcional / s,
      };
      pesosManuales = true;
    }
  }

  const pesosGlobales: [number, number, number, number, number, number, number] = [
    pesosCriteriosUsados.ambiental * cAmb.w[0],
    pesosCriteriosUsados.ambiental * cAmb.w[1],
    pesosCriteriosUsados.economico * cEco.w[0],
    pesosCriteriosUsados.economico * cEco.w[1],
    pesosCriteriosUsados.funcional * cFun.w[0],
    pesosCriteriosUsados.funcional * cFun.w[1],
    pesosCriteriosUsados.funcional * cFun.w[2],
  ];

  return {
    criterios: cCrit,
    ambiental: cAmb,
    economico: cEco,
    funcional: cFun,
    pesosCriteriosUsados,
    pesosCriteriosAHP,
    pesosGlobales,
    pesosManuales,
  };
}

/** Construye matriz pareada 5×5 para un subcriterio (hoja 4_AHP_Alternativas). */
export function construirMatrizAlternativas(
  x: number[],
  tipo: 'min' | 'max',
  esCualitativo: boolean
): { M: number[][]; k: number | null } {
  const n = x.length;
  const M: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(1));

  if (esCualitativo) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        M[i][j] = x[i] >= x[j] ? 1 + (x[i] - x[j]) : 1 / (1 + (x[j] - x[i]));
      }
    }
    return { M, k: null };
  }

  const v = x.map((val) => (tipo === 'min' ? 1 / val : val));
  const vMax = Math.max(...v);
  const vMin = Math.min(...v);
  const ratio = vMax / vMin;
  const k = ratio > 9 ? Math.log(9) / Math.log(ratio) : 1;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      M[i][j] = Math.pow(v[i] / v[j], k);
    }
  }
  return { M, k };
}

export function asignarRangos(valores: number[], descendente: boolean): number[] {
  const n = valores.length;
  const indices = Array.from({ length: n }, (_, i) => i).sort((a, b) =>
    descendente ? valores[b] - valores[a] : valores[a] - valores[b]
  );
  const rangos = new Array<number>(n);
  indices.forEach((idx, pos) => {
    rangos[idx] = pos + 1;
  });
  return rangos;
}

export function calcularAHPAlternativas(
  matriz: MatrizFila[],
  subcriterios: SubcriterioMeta[],
  pesosGlobales: number[]
): ResultadoAHPAlternativas {
  const nAlt = matriz.length;
  const nSub = subcriterios.length;
  const prioridadesLocales: number[][] = Array.from({ length: nAlt }, () =>
    new Array<number>(nSub).fill(0)
  );
  const exponenteK: (number | null)[] = [];
  const crSubcriterios: number[] = [];

  for (let j = 0; j < nSub; j++) {
    const col = matriz.map((f) => f.valores[j]);
    const esCualitativo = subcriterios[j].id === 'SC3.3';
    const { M, k } = construirMatrizAlternativas(col, subcriterios[j].tipo, esCualitativo);
    const w = calcularPrioridades(M);
    const cons = calcularConsistencia(M, w);
    exponenteK.push(k);
    crSubcriterios.push(cons.cr);
    for (let i = 0; i < nAlt; i++) {
      prioridadesLocales[i][j] = w[i];
    }
  }

  const puntajes = new Array<number>(nAlt).fill(0);
  for (let i = 0; i < nAlt; i++) {
    let s = 0;
    for (let j = 0; j < nSub; j++) {
      s += prioridadesLocales[i][j] * pesosGlobales[j];
    }
    puntajes[i] = s;
  }

  return {
    prioridadesLocales,
    puntajes,
    rangos: asignarRangos(puntajes, true),
    exponenteK,
    crSubcriterios,
  };
}