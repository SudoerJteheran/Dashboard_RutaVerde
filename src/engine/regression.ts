import { calcularAHPAlternativas } from './ahp';
import { calcularProgramacionCompromiso } from './compromise';
import { calcularMatrizPagos } from './payoff';
import {
  AlternativaData,
  EscenarioId,
  ResultadoPronosticoEscenario,
  SubcriterioMeta,
  SupuestosGenerales,
} from './types';

export interface CoeficientesRegresion {
  gasolina: {
    intercepto: number;
    brent: number;
    trm: number;
    trasladoFEPC: number;
  };
  factorEmision: {
    intercepto: number;
    oni: number;
    embalses: number;
    demanda: number;
  };
  ajustesEscenarios: Record<EscenarioId, { brent: number; trm: number }>;
}

export interface MesHorizonte {
  fecha: string;
  brentBase: number;
  trmBase: number;
  demanda: number;
  oniBase: number;
  embalseBase: number;
  oniPesimista: number;
  embalsePesimista: number;
  oniOptimista: number;
  embalseOptimista: number;
}

export function predecirGasolina(
  coef: CoeficientesRegresion['gasolina'],
  brent: number,
  trm: number,
  trasladoFEPC = 1
): number {
  return coef.intercepto + coef.brent * brent + coef.trm * trm + coef.trasladoFEPC * trasladoFEPC;
}

export function predecirFactorEmision(
  coef: CoeficientesRegresion['factorEmision'],
  oni: number,
  embalsePct: number,
  demandaGwhDia: number
): number {
  return (
    coef.intercepto +
    coef.oni * oni +
    coef.embalses * embalsePct +
    coef.demanda * demandaGwhDia
  );
}

/**
 * Recalcula la matriz P1 con gasolina y FE pronosticados 2027–2029 (hojas 8, 9 y 10)
 * y evalúa si cambia el orden del ranking L2 respecto al caso actual.
 */
export function evaluarPronosticoEscenario(
  escenario: EscenarioId,
  coef: CoeficientesRegresion,
  meses: MesHorizonte[],
  supuestosBase: SupuestosGenerales,
  alternativas: AlternativaData[],
  subcriterios: SubcriterioMeta[],
  pesosGlobales: number[],
  perfilEstudiantil: boolean,
  ordenActualL2: string[]
): ResultadoPronosticoEscenario {
  const ajuste = coef.ajustesEscenarios[escenario];

  let sumaGas = 0;
  let sumaFe = 0;
  const feQ12027: number[] = [];

  for (const m of meses) {
    const brent = m.brentBase + ajuste.brent;
    const trm = m.trmBase + ajuste.trm;
    const oni =
      escenario === 'Base'
        ? m.oniBase
        : escenario === 'Pesimista'
          ? m.oniPesimista
          : m.oniOptimista;
    const emb =
      escenario === 'Base'
        ? m.embalseBase
        : escenario === 'Pesimista'
          ? m.embalsePesimista
          : m.embalseOptimista;

    const gasMes = predecirGasolina(coef.gasolina, brent, trm, 1);
    const feMes = predecirFactorEmision(coef.factorEmision, oni, emb, m.demanda);

    sumaGas += gasMes;
    sumaFe += feMes;
    if (m.fecha === '2027-01' || m.fecha === '2027-02' || m.fecha === '2027-03') {
      feQ12027.push(feMes);
    }
  }

  const gasolinaProm = sumaGas / meses.length;
  const feProm = sumaFe / meses.length;
  const feEneMar2027Prom =
    feQ12027.reduce((acc, v) => acc + v, 0) / Math.max(1, feQ12027.length);
  const feEneMar2027Max = Math.max(...feQ12027);

  const supuestosFuturos: SupuestosGenerales = {
    ...supuestosBase,
    gasolina: gasolinaProm,
    fe_red: feProm,
  };

  const matrizFutura = calcularMatrizPagos(supuestosFuturos, alternativas, perfilEstudiantil);
  const ahpFuturo = calcularAHPAlternativas(matrizFutura, subcriterios, pesosGlobales);
  const pcFuturo = calcularProgramacionCompromiso(matrizFutura, subcriterios, pesosGlobales);

  const ordenFuturo = [...alternativas]
    .map((a, idx) => ({ id: a.id, L2: pcFuturo.L2[idx] }))
    .sort((a, b) => a.L2 - b.L2)
    .map((x) => x.id);

  const rankingCambia = ordenFuturo.some((id, idx) => id !== ordenActualL2[idx]);

  return {
    escenario,
    gasolinaProm,
    feProm,
    feEneMar2027Prom,
    feEneMar2027Max,
    rankingCambia,
    ganadorPronostico: ordenFuturo[0],
    ahpPronostico: ahpFuturo.puntajes,
    l2Pronostico: pcFuturo.L2,
  };
}