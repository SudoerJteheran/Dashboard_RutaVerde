import { describe, expect, it } from 'vitest';
import {
  evaluarRutaVerde,
  JUICIOS_INICIALES,
  SITUACION_INICIAL,
  fmtNumero,
  clasificarNivelRiesgo,
} from '../index';

describe('Motor de cálculo RutaVerde — criterios de aceptación', () => {
  const resBase = evaluarRutaVerde(JUICIOS_INICIALES, SITUACION_INICIAL, null, 'Base');

  it('reproduce los puntajes AHP, distancias L2, CO₂e y costo a 3 años del caso base (±0,002)', () => {
    const esperados = [
      { id: 'A4', ahp: 0.361, l2: 0.1, co2: 143, costo3: 2.3 },
      { id: 'A3', ahp: 0.207, l2: 0.148, co2: 74, costo3: 5.6 },
      { id: 'A1', ahp: 0.108, l2: 0.233, co2: 510, costo3: 12.0 },
      { id: 'A2', ahp: 0.152, l2: 0.278, co2: 183, costo3: 12.1 },
      { id: 'A5', ahp: 0.172, l2: 0.33, co2: 1402, costo3: 59.8 },
    ] as const;

    expect(resBase.alternativasOrdenadasL2.map((a) => a.meta.id)).toEqual([
      'A4',
      'A3',
      'A1',
      'A2',
      'A5',
    ]);

    for (const esp of esperados) {
      const alt = resBase.alternativasOrdenadasL2.find((a) => a.meta.id === esp.id)!;
      expect(Math.abs(alt.puntajeAHP - esp.ahp)).toBeLessThanOrEqual(0.002);
      expect(Math.abs(alt.L2 - esp.l2)).toBeLessThanOrEqual(0.002);
      expect(Math.round(alt.fila.huellaAnualKg)).toBe(esp.co2);
      expect(Number(alt.fila.costoTotal3AniosM.toFixed(1))).toBe(esp.costo3);
    }
  });

  it('calcula CR de criterios = 0,046 y pesos de criterios 26 % / 33 % / 41 %', () => {
    expect(resBase.pesos.criterios.cr).toBeCloseTo(0.0462, 3);
    expect(resBase.pesos.criterios.consistente).toBe(true);
    expect(Math.round(resBase.pesos.pesosCriteriosAHP.ambiental * 100)).toBe(26);
    expect(Math.round(resBase.pesos.pesosCriteriosAHP.economico * 100)).toBe(33);
    expect(Math.round(resBase.pesos.pesosCriteriosAHP.funcional * 100)).toBe(41);
  });

  it('confirma robustez: Metro 1.º en 100 % (±25 %) y ~56 % (±2 pts) con 10.000 pesos Dirichlet', () => {
    expect(resBase.robustezLocal25).toBe(100);
    expect(resBase.robustezAleatorio).toBeGreaterThanOrEqual(54);
    expect(resBase.robustezAleatorio).toBeLessThanOrEqual(58);
  });

  it('recalcula correctamente sin perfil estudiantil ($3.820 en A4 y días de sustitución)', () => {
    const resSinPerfil = evaluarRutaVerde(
      JUICIOS_INICIALES,
      { ...SITUACION_INICIAL, perfilEstudiantil: false },
      null,
      'Base'
    );
    const metro = resSinPerfil.alternativasOrdenadasL2.find((a) => a.meta.id === 'A4')!;
    const motoGas = resSinPerfil.alternativasOrdenadasL2.find((a) => a.meta.id === 'A1')!;

    expect(resSinPerfil.ganador.meta.id).toBe('A4');
    expect(metro.L2).toBeCloseTo(0.1017, 3);
    expect(metro.puntajeAHP).toBeCloseTo(0.3489, 3);
    // Verifica que también subió el costo en A1 por los días de pico y placa en Metro
    expect(motoGas.fila.valores[3]).toBeGreaterThan(150.974);
  });

  it('encuentra el umbral fino de seguridad cercano a 0,0844 donde gana Moto eléctrica (A2)', () => {
    expect(resBase.umbralSeguridad.existeCambio).toBe(true);
    expect(resBase.umbralSeguridad.nuevaGanadora).toBe('A2');
    expect(resBase.umbralSeguridad.umbral).toBeCloseTo(0.0844, 3);
  });

  it('calcula regresión El Niño 2026–2027 (FE ≈ 0,33 ene–mar 2027) y gasolina base $16.167/gal', () => {
    expect(Math.round(resBase.pronostico.gasolinaProm)).toBe(16167);
    expect(resBase.pronostico.feEneMar2027Prom).toBeCloseTo(0.33, 2);
    expect(resBase.pronostico.rankingCambia).toBe(false);
    expect(resBase.co2EvitadoCarroAMetroTon).toBeCloseTo(1.2589, 3);
  });

  it('formatea números en español de Colombia y clasifica riesgo según umbral documentado', () => {
    expect(fmtNumero(1402, 0)).toBe('1.402');
    expect(fmtNumero(0.1, 3)).toBe('0,100');
    expect(clasificarNivelRiesgo(0.58)).toBe('riesgo muy bajo');
    expect(clasificarNivelRiesgo(3.2)).toBe('riesgo bajo');
    expect(clasificarNivelRiesgo(6.8)).toBe('riesgo medio');
    expect(clasificarNivelRiesgo(12.92)).toBe('riesgo alto');
  });
});