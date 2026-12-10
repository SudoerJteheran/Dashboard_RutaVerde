export type AltId = 'A1' | 'A2' | 'A3' | 'A4' | 'A5';
export type SubId = 'SC1.1' | 'SC1.2' | 'SC2.1' | 'SC2.2' | 'SC3.1' | 'SC3.2' | 'SC3.3';
export type CritId = 'Ambiental' | 'Económico' | 'Funcional';
export type EscenarioId = 'Base' | 'Pesimista' | 'Optimista';
export type DireccionJuicio = 'A' | 'B';

export interface JuicioPar {
  valor: number; // 1, 2, 3, 5, 7, 9
  favorece: DireccionJuicio; // 'A' = primer término, 'B' = segundo término
}

export interface JuiciosAHP {
  segVsTie: JuicioPar; // Seguridad (A) vs Tiempo (B)
  funVsAmb: JuicioPar; // Funcional (A) vs Ambiental (B)
  invVsOp: JuicioPar;  // Inversión (A) vs Costo operativo (B)
  ambVsEco: JuicioPar; // Ambiental (A) vs Económico (B)
  ecoVsFun: JuicioPar; // Económico (A) vs Funcional (B)
  opVsFab: JuicioPar;  // Operativas (A) vs Fabricación (B)
  tieVsCom: JuicioPar; // Tiempo (A) vs Comodidad (B)
  segVsCom: JuicioPar; // Seguridad (A) vs Comodidad (B)
}

export interface PesosCriterios {
  ambiental: number;
  economico: number;
  funcional: number;
}

export interface SituacionUsuario {
  perfilEstudiantil: boolean;
  cargaEnCasa: boolean;
  licenciaMoto: boolean;
}

export interface SupuestosGenerales {
  km_anio: number;
  viajes_mes: number;
  horizonte: number;
  gasolina: number;
  tarifa_kwh: number;
  tarifa_metro_estudiantil: number;
  tarifa_metro_frecuente: number;
  fe_red: number;
  perdidas: number;
  fe_gas: number;
  km_metro: number;
  km_bus: number;
  km_caminata: number;
  int_metro: number;
  ef_bus: number;
  fab_metro: number;
  fab_bus: number;
  r_rail: number;
  r_bus: number;
  r_peaton: number;
  t_metro: number;
}

export interface AlternativaData {
  id: AltId;
  nombre: string;
  nombreCorto: string;
  articuloGanador: string;
  color: string;
  colorClaro: string;
  tipo: 'gas' | 'elec' | 'metro';
  precio_M: number;
  tramites_M: number;
  equipo_M: number;
  rend_kmgal: number | null;
  cons_kwh100: number | null;
  f_sub: number;
  mant_mes: number;
  soat_anio: number;
  rtm_horiz: number;
  impuesto_anio: number;
  seguro_anio: number;
  parqueo_mes: number;
  bat_costo: number;
  bat_vida_km: number | null;
  fab_kg: number | null;
  vida_km: number | null;
  t_propio: number | null;
  r_propio: number | null;
  comodidad: number;
  etiquetaComodidad: string;
  requiereCargaCasa: boolean;
  requiereLicenciaMoto: boolean;
}

export interface SubcriterioMeta {
  id: SubId;
  nombre: string;
  nombreRadar: string;
  nombreDesglose: string;
  nombreDebil: string;
  criterio: CritId;
  unidad: string;
  tipo: 'min' | 'max';
}

export interface MatrizFila {
  id: AltId;
  valores: [number, number, number, number, number, number, number];
  huellaAnualKg: number;
  costoCompraM: number;
  costoOperacion3AniosM: number;
  costoTotal3AniosM: number;
}

export interface ConsistenciaAHP {
  w: number[];
  lambdaMax: number;
  ci: number;
  cr: number;
  consistente: boolean;
}

export interface ResultadoPesos {
  criterios: ConsistenciaAHP;
  ambiental: ConsistenciaAHP;
  economico: ConsistenciaAHP;
  funcional: ConsistenciaAHP;
  pesosCriteriosUsados: PesosCriterios;
  pesosCriteriosAHP: PesosCriterios;
  pesosGlobales: [number, number, number, number, number, number, number];
  pesosManuales: boolean;
}

export interface ResultadoAHPAlternativas {
  prioridadesLocales: number[][]; // 5 x 7
  puntajes: number[];             // 5
  rangos: number[];               // 5 (1 = mejor)
  exponenteK: (number | null)[];  // 7
  crSubcriterios: number[];       // 7
}

export interface ResultadoCompromiso {
  ideal: number[];
  antiIdeal: number[];
  distanciasNorm: number[][];     // 5 x 7 (dij)
  cercaniaRadar: number[][];      // 5 x 7 (1 - dij)
  L1: number[];
  L2: number[];
  Linf: number[];
  L2Max: number;
  cercaniaL2: number[];           // 1 - L2 / L2Max
  rangosL1: number[];
  rangosL2: number[];
  rangosLinf: number[];
}

export interface DesgloseGanador {
  top1: { subIndex: number; label: string; pct: number; rawPct: number };
  top2: { subIndex: number; label: string; pct: number; rawPct: number };
  otrosPct: number;
  debiles: [
    { subIndex: number; label: string; dij: number; detalle: string },
    { subIndex: number; label: string; dij: number; detalle: string }
  ];
}

export interface UmbralSeguridad {
  pesoActual: number;
  existeCambio: boolean;
  umbral: number | null;
  direccion: 'baja' | 'sube' | null;
  nuevaGanadora: AltId | null;
}

export interface ResultadoPronosticoEscenario {
  escenario: EscenarioId;
  gasolinaProm: number;
  feProm: number;
  feEneMar2027Prom: number;
  feEneMar2027Max: number;
  rankingCambia: boolean;
  ganadorPronostico: AltId;
  ahpPronostico: number[];
  l2Pronostico: number[];
}

export interface ResultadoPerfilAlterno {
  tarifaAlterna: number;
  perfilAlternoActivo: boolean;
  ganadorAlterno: AltId;
  cambiaGanador: boolean;
  metroL2: number;
  metroAHP: number;
  metroCostoMesMiles: number;
}

export interface AlternativaEvaluada {
  meta: AlternativaData;
  index: number;
  fila: MatrizFila;
  puntajeAHP: number;
  rangoAHP: number;
  L1: number;
  L2: number;
  Linf: number;
  cercaniaL2: number;
  rangoL2: number;
  distanciasNorm: number[];
  cercaniaRadar: number[];
  nivelRiesgo: string;
  avisos: string[];
}

export interface ResultadoRutaVerde {
  pesos: ResultadoPesos;
  matriz: MatrizFila[];
  ahp: ResultadoAHPAlternativas;
  pc: ResultadoCompromiso;
  alternativasOrdenadasL2: AlternativaEvaluada[];
  ganador: AlternativaEvaluada;
  desgloseGanador: DesgloseGanador;
  robustezLocal25: number;     // 0..100
  robustezAleatorio: number;   // 0..100
  umbralSeguridad: UmbralSeguridad;
  perfilAlterno: ResultadoPerfilAlterno;
  pronostico: ResultadoPronosticoEscenario;
  co2EvitadoCarroAMetroTon: number;
}