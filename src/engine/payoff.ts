import { AlternativaData, MatrizFila, SupuestosGenerales } from './types';

export interface CompuestosMetro {
  feEnchufe: number;
  opMetroGkm: number;
  fabMetroGkm: number;
  riesgoMetro: number;
}

export function calcularCompuestosMetro(g: SupuestosGenerales): CompuestosMetro {
  const kmTotal = g.km_metro + g.km_bus + g.km_caminata;
  const feEnchufe = g.fe_red / (1 - g.perdidas);
  const opMetroGkm =
    (g.km_metro * g.int_metro * feEnchufe * 1000 + g.km_bus * g.ef_bus) / kmTotal;
  const fabMetroGkm = (g.km_metro * g.fab_metro + g.km_bus * g.fab_bus) / kmTotal;
  const riesgoMetro =
    (g.km_metro * g.r_rail + g.km_bus * g.r_bus + g.km_caminata * g.r_peaton) / kmTotal;
  return { feEnchufe, opMetroGkm, fabMetroGkm, riesgoMetro };
}

/**
 * Reproduce exactamente las fórmulas de la hoja 1_Supuestos y 2_Matriz_P1.
 * Si perfilEstudiantil = false, usa tarifa_metro_frecuente ($3.820) en A4
 * y en los días de sustitución por Metro (f_sub) de A1, A3 y A5.
 */
export function calcularMatrizPagos(
  g: SupuestosGenerales,
  alternativas: AlternativaData[],
  perfilEstudiantil: boolean
): MatrizFila[] {
  const { feEnchufe, opMetroGkm, fabMetroGkm, riesgoMetro } = calcularCompuestosMetro(g);
  const tarifaMetro = perfilEstudiantil
    ? g.tarifa_metro_estudiantil
    : g.tarifa_metro_frecuente;
  const H = g.horizonte;
  const kmMes = g.km_anio / 12;

  return alternativas.map((p) => {
    const f = p.f_sub;
    let opOwn: number;
    let energiaMes: number;

    if (p.tipo === 'gas') {
      const rend = p.rend_kmgal as number;
      opOwn = (g.fe_gas / rend) * 1000;
      energiaMes = ((1 - f) * kmMes) / rend * g.gasolina;
    } else if (p.tipo === 'elec') {
      const cons = p.cons_kwh100 as number;
      opOwn = (cons / 100) * feEnchufe * 1000;
      energiaMes = (1 - f) * kmMes * (cons / 100) * g.tarifa_kwh;
    } else {
      opOwn = opMetroGkm;
      energiaMes = g.viajes_mes * tarifaMetro;
    }

    const fabOwn =
      p.tipo === 'metro' ? fabMetroGkm : ((p.fab_kg as number) / (p.vida_km as number)) * 1000;
    const tOwn = p.tipo === 'metro' ? g.t_metro : (p.t_propio as number);
    const rOwn = p.tipo === 'metro' ? riesgoMetro : (p.r_propio as number);

    const emisOp = (g.km_anio * ((1 - f) * opOwn + f * opMetroGkm)) / 1000;
    const emisFab = (g.km_anio * ((1 - f) * fabOwn + f * fabMetroGkm)) / 1000;
    const inversion = p.precio_M + p.tramites_M + p.equipo_M;

    const fijosMes =
      p.mant_mes +
      p.soat_anio / 12 +
      p.impuesto_anio / 12 +
      p.seguro_anio / 12 +
      p.parqueo_mes +
      p.rtm_horiz / (12 * H);

    const bateriaMes =
      p.bat_costo === 0
        ? 0
        : (p.bat_costo * (((1 - f) * g.km_anio * H) / (p.bat_vida_km as number))) / (12 * H);

    const sustitucionMes = f * g.viajes_mes * tarifaMetro;
    const costoMesCOP = energiaMes + fijosMes + bateriaMes + sustitucionMes;
    const costoMesMiles = costoMesCOP / 1000;

    const tiempo = (1 - f) * tOwn + f * g.t_metro;
    const riesgo = (1 - f) * rOwn + f * riesgoMetro;

    const costoOperacion3AniosM = (costoMesMiles * 36) / 1000;
    const costoTotal3AniosM = inversion + costoOperacion3AniosM;

    return {
      id: p.id,
      valores: [emisOp, emisFab, inversion, costoMesMiles, tiempo, riesgo, p.comodidad],
      huellaAnualKg: emisOp + emisFab,
      costoCompraM: inversion,
      costoOperacion3AniosM,
      costoTotal3AniosM,
    };
  });
}