import rawData from '../data/data.json';
import { calcularAHPAlternativas, calcularPesosDesdeJuicios } from './ahp';
import { calcularProgramacionCompromiso } from './compromise';
import { clasificarNivelRiesgo, fmtNumero } from './format';
import { calcularMatrizPagos } from './payoff';
import {
  CoeficientesRegresion,
  evaluarPronosticoEscenario,
  MesHorizonte,
} from './regression';
import {
  calcularRobustezAleatoria,
  calcularRobustezLocal25,
  calcularUmbralSeguridad,
} from './sensitivity';
import {
  AlternativaData,
  AlternativaEvaluada,
  DesgloseGanador,
  EscenarioId,
  JuiciosAHP,
  PesosCriterios,
  ResultadoRutaVerde,
  SituacionUsuario,
  SubcriterioMeta,
  SupuestosGenerales,
} from './types';

export * from './types';
export * from './format';
export * from './payoff';
export * from './ahp';
export * from './compromise';
export * from './sensitivity';
export * from './regression';

export const DATOS_APP = rawData;
export const SUPUESTOS_BASE = rawData.supuestosGenerales as SupuestosGenerales;
export const ALTERNATIVAS_BASE = rawData.alternativas.items as AlternativaData[];
export const SUBCRITERIOS_BASE = rawData.subcriterios.items as SubcriterioMeta[];
export const JUICIOS_INICIALES = rawData.juiciosInicialesAHP.pares as JuiciosAHP;
export const REGRESION_BASE = rawData.regresion as CoeficientesRegresion;
export const HORIZONTE_BASE = rawData.escenariosHorizonte.meses as MesHorizonte[];

export const SITUACION_INICIAL: SituacionUsuario = {
  perfilEstudiantil: true,
  cargaEnCasa: true,
  licenciaMoto: false,
};

function formatearDetalleDebil(subIndex: number, valor: number, etiquetaComodidad: string): string {
  switch (subIndex) {
    case 0:
      return `emisiones de uso (${fmtNumero(valor, 0)} kg/año)`;
    case 1:
      return `fabricación (${fmtNumero(valor, 0)} kg/año)`;
    case 2:
      return `inversión ($${fmtNumero(valor, 1)} M)`;
    case 3:
      return `costo mensual ($${fmtNumero(valor, 0)} mil)`;
    case 4:
      return `tiempo (${fmtNumero(valor, 0)} min)`;
    case 5:
      return `seguridad (${clasificarNivelRiesgo(valor)})`;
    case 6:
      return `comodidad (${etiquetaComodidad.toLowerCase()})`;
    default:
      return '';
  }
}

export function evaluarRutaVerde(
  juicios: JuiciosAHP,
  situacion: SituacionUsuario,
  overrideCriterios: PesosCriterios | null = null,
  escenario: EscenarioId = 'Base'
): ResultadoRutaVerde {
  const pesos = calcularPesosDesdeJuicios(juicios, overrideCriterios);
  const matriz = calcularMatrizPagos(SUPUESTOS_BASE, ALTERNATIVAS_BASE, situacion.perfilEstudiantil);
  const ahp = calcularAHPAlternativas(matriz, SUBCRITERIOS_BASE, pesos.pesosGlobales);
  const pc = calcularProgramacionCompromiso(matriz, SUBCRITERIOS_BASE, pesos.pesosGlobales);

  const evaluadas: AlternativaEvaluada[] = ALTERNATIVAS_BASE.map((meta, index) => {
    const avisos: string[] = [];
    if (!situacion.cargaEnCasa && meta.requiereCargaCasa) {
      avisos.push('Requiere punto de carga en casa');
    }
    if (!situacion.licenciaMoto && meta.requiereLicenciaMoto) {
      avisos.push('Requiere licencia de moto');
    }
    return {
      meta,
      index,
      fila: matriz[index],
      puntajeAHP: ahp.puntajes[index],
      rangoAHP: ahp.rangos[index],
      L1: pc.L1[index],
      L2: pc.L2[index],
      Linf: pc.Linf[index],
      cercaniaL2: pc.cercaniaL2[index],
      rangoL2: pc.rangosL2[index],
      distanciasNorm: pc.distanciasNorm[index],
      cercaniaRadar: pc.cercaniaRadar[index],
      nivelRiesgo: clasificarNivelRiesgo(matriz[index].valores[5]),
      avisos,
    };
  });

  const alternativasOrdenadasL2 = [...evaluadas].sort((a, b) => a.L2 - b.L2);
  const ganador = alternativasOrdenadasL2[0];

  // Desglose "Por qué gana" (top 2 aportes al puntaje AHP del ganador + otros 5)
  const aportes = SUBCRITERIOS_BASE.map((sub, j) => {
    const contrib = (ahp.prioridadesLocales[ganador.index][j] * pesos.pesosGlobales[j]) / ganador.puntajeAHP;
    return { subIndex: j, label: sub.nombreDesglose, rawPct: contrib * 100 };
  }).sort((a, b) => b.rawPct - a.rawPct);

  const top1Pct = Math.round(aportes[0].rawPct);
  const top2Pct = Math.round(aportes[1].rawPct);
  const otrosPct = Math.max(0, 100 - top1Pct - top2Pct);

  // "Su punto débil": los dos subcriterios con mayor dij del ganador
  const debilesOrdenados = SUBCRITERIOS_BASE.map((sub, j) => ({
    subIndex: j,
    label: sub.nombreDebil,
    dij: ganador.distanciasNorm[j],
    detalle:
      j === 6
        ? 'comodidad'
        : formatearDetalleDebil(j, ganador.fila.valores[j], ganador.meta.etiquetaComodidad),
  })).sort((a, b) => b.dij - a.dij);

  const desgloseGanador: DesgloseGanador = {
    top1: { ...aportes[0], pct: top1Pct },
    top2: { ...aportes[1], pct: top2Pct },
    otrosPct,
    debiles: [debilesOrdenados[0], debilesOrdenados[1]],
  };

  // Robustez (sensibilidad local ±25 % y 10.000 juegos Dirichlet(1,...,1))
  const robustezLocal25 = calcularRobustezLocal25(
    pc.distanciasNorm,
    pesos.pesosGlobales,
    ganador.index,
    10000,
    2027
  );
  const robustezAleatorio = calcularRobustezAleatoria(
    pc.distanciasNorm,
    ganador.index,
    10000,
    2027
  );

  // Umbral fino del peso de seguridad (SC3.2)
  const umbralSeguridad = calcularUmbralSeguridad(
    pc.distanciasNorm,
    pesos.pesosGlobales,
    ALTERNATIVAS_BASE.map((a) => a.id),
    ganador.index,
    0.0001
  );

  // Escenario alterno de perfil estudiantil ($3.820 si está activo, $1.600 si está inactivo)
  const perfilAlternoActivo = !situacion.perfilEstudiantil;
  const matrizAlt = calcularMatrizPagos(SUPUESTOS_BASE, ALTERNATIVAS_BASE, perfilAlternoActivo);
  const ahpAlt = calcularAHPAlternativas(matrizAlt, SUBCRITERIOS_BASE, pesos.pesosGlobales);
  const pcAlt = calcularProgramacionCompromiso(matrizAlt, SUBCRITERIOS_BASE, pesos.pesosGlobales);
  const idxGanAlt = pcAlt.L2.reduce((best, val, idx, arr) => (val < arr[best] ? idx : best), 0);
  const idxMetro = 3; // A4

  const perfilAlterno = {
    tarifaAlterna: perfilAlternoActivo
      ? SUPUESTOS_BASE.tarifa_metro_estudiantil
      : SUPUESTOS_BASE.tarifa_metro_frecuente,
    perfilAlternoActivo,
    ganadorAlterno: ALTERNATIVAS_BASE[idxGanAlt].id,
    cambiaGanador: ALTERNATIVAS_BASE[idxGanAlt].id !== ganador.meta.id,
    metroL2: pcAlt.L2[idxMetro],
    metroAHP: ahpAlt.puntajes[idxMetro],
    metroCostoMesMiles: matrizAlt[idxMetro].valores[3],
  };

  // Pronóstico 2027–2029 (regresiones R1 y R2)
  const pronostico = evaluarPronosticoEscenario(
    escenario,
    REGRESION_BASE,
    HORIZONTE_BASE,
    SUPUESTOS_BASE,
    ALTERNATIVAS_BASE,
    SUBCRITERIOS_BASE,
    pesos.pesosGlobales,
    situacion.perfilEstudiantil,
    alternativasOrdenadasL2.map((a) => a.meta.id)
  );

  // CO2e evitado al pasar de carro usado (A5) a Metro + bus (A4)
  const co2EvitadoCarroAMetroTon = (matriz[4].huellaAnualKg - matriz[3].huellaAnualKg) / 1000;

  return {
    pesos,
    matriz,
    ahp,
    pc,
    alternativasOrdenadasL2,
    ganador,
    desgloseGanador,
    robustezLocal25,
    robustezAleatorio,
    umbralSeguridad,
    perfilAlterno,
    pronostico,
    co2EvitadoCarroAMetroTon,
  };
}