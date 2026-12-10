import React from 'react';
import {
  ALTERNATIVAS_BASE,
  EscenarioId,
  fmtNumero,
  fmtPesosEnteros,
  ResultadoRutaVerde,
} from '../engine';
import { PhoneFrame } from './PhoneFrame';

interface ScreenDetailProps {
  resultado: ResultadoRutaVerde;
  escenario: EscenarioId;
  onChangeEscenario: (escenario: EscenarioId) => void;
}

const ESCENARIOS: EscenarioId[] = ['Base', 'Pesimista', 'Optimista'];

export const ScreenDetail: React.FC<ScreenDetailProps> = ({
  resultado,
  escenario,
  onChangeEscenario,
}) => {
  const {
    alternativasOrdenadasL2,
    umbralSeguridad,
    perfilAlterno,
    pronostico,
    co2EvitadoCarroAMetroTon,
  } = resultado;

  // Huella de carbono anual ordenada de menor a mayor
  const porHuella = [...alternativasOrdenadasL2].sort(
    (a, b) => a.fila.huellaAnualKg - b.fila.huellaAnualKg
  );
  const maxHuella = porHuella[porHuella.length - 1].fila.huellaAnualKg;

  // Costo total a 3 años ordenado de menor a mayor
  const porCosto = [...alternativasOrdenadasL2].sort(
    (a, b) => a.fila.costoTotal3AniosM - b.fila.costoTotal3AniosM
  );
  const maxCosto = porCosto[porCosto.length - 1].fila.costoTotal3AniosM;

  const nombrePorId = (id: string | null) =>
    ALTERNATIVAS_BASE.find((a) => a.id === id)?.nombreCorto ?? '';

  const ciclarEscenario = () => {
    const nextIdx = (ESCENARIOS.indexOf(escenario) + 1) % ESCENARIOS.length;
    onChangeEscenario(ESCENARIOS[nextIdx]);
  };

  return (
    <PhoneFrame stepNumber={3} title="Clima, costos y futuro" tag="Detalle">
      {/* Tarjeta 1: Huella de carbono anual */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[8px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          HUELLA DE CARBONO ANUAL (KG CO₂E) · USO + FABRICACIÓN
        </h3>

        <div className="space-y-[6px]">
          {porHuella.map((alt) => {
            const pct = Math.max(2, (alt.fila.huellaAnualKg / maxHuella) * 100);
            const esGrande = pct > 80;
            return (
              <div
                key={alt.meta.id}
                className="grid grid-cols-[90px_1fr] items-center gap-[8px]"
              >
                <span className="truncate text-[11.5px] text-[#2B342C]">
                  {alt.meta.nombreCorto}
                </span>
                <div className="flex items-center gap-[6px]">
                  <div
                    className="relative flex h-[13px] items-center rounded-[3px] transition-all duration-300"
                    style={{
                      width: `${pct.toFixed(1)}%`,
                      backgroundColor: alt.meta.color,
                    }}
                  >
                    {esGrande && (
                      <span className="ml-auto pr-[6px] text-[10.5px] font-semibold text-[#1E231F]">
                        {fmtNumero(alt.fila.huellaAnualKg, 0)}
                      </span>
                    )}
                  </div>
                  {!esGrande && (
                    <span className="text-[10.5px] font-medium tabular-nums text-[#2B342C]">
                      {fmtNumero(alt.fila.huellaAnualKg, 0)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-[9px] text-[11px] text-[#3F4A40]">
          🌳 Pasar de carro a Metro evita ≈{fmtNumero(co2EvitadoCarroAMetroTon, 2)} t CO₂e/año.
        </p>
      </div>

      {/* Tarjeta 2: Costo total en 3 años (apiladas) */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[8px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          COSTO TOTAL EN 3 AÑOS (MILLONES COP)
        </h3>

        <div className="space-y-[6px]">
          {porCosto.map((alt) => {
            const compraPct = (alt.fila.costoCompraM / maxCosto) * 100;
            const operPct = (alt.fila.costoOperacion3AniosM / maxCosto) * 100;
            const totalPct = compraPct + operPct;
            const esGrande = totalPct > 82;

            return (
              <div
                key={alt.meta.id}
                className="grid grid-cols-[90px_1fr] items-center gap-[8px]"
              >
                <span className="truncate text-[11.5px] text-[#2B342C]">
                  {alt.meta.nombreCorto}
                </span>
                <div className="flex items-center gap-[6px]">
                  <div
                    className="relative flex h-[13px] overflow-hidden rounded-[3px] transition-all duration-300"
                    style={{ width: `${Math.max(2.5, totalPct).toFixed(1)}%` }}
                  >
                    <div
                      style={{
                        width: `${totalPct > 0 ? (compraPct / totalPct) * 100 : 0}%`,
                        backgroundColor: alt.meta.color,
                      }}
                    />
                    <div
                      style={{
                        width: `${totalPct > 0 ? (operPct / totalPct) * 100 : 0}%`,
                        backgroundColor: alt.meta.colorClaro,
                      }}
                    />
                    {esGrande && (
                      <span className="absolute right-[6px] top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#1E231F]">
                        {fmtNumero(alt.fila.costoTotal3AniosM, 1)}
                      </span>
                    )}
                  </div>
                  {!esGrande && (
                    <span className="text-[10.5px] font-medium tabular-nums text-[#2B342C]">
                      {fmtNumero(alt.fila.costoTotal3AniosM, 1)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-[9px] flex items-center gap-4 text-[10.5px] text-[#4E5A4F]">
          <span className="inline-flex items-center gap-[5px]">
            <span className="h-[8px] w-[8px] rounded-[1px] bg-[#3E4740]" />
            compra (color sólido)
          </span>
          <span className="inline-flex items-center gap-[5px]">
            <span className="h-[8px] w-[8px] rounded-[1px] bg-[#C5CBC6]" />
            operación 36 meses (color claro)
          </span>
        </div>
      </div>

      {/* Tarjeta 3: Alerta El Niño 2026–2027 (#FFF3EC) */}
      <div
        role="note"
        className="rounded-[12px] border border-[#F5C7AD] bg-[#FFF3EC] px-[13px] py-[10px] text-[11.5px] leading-[1.42] text-[#332721]"
      >
        <strong className="font-bold text-[#B84309]">▲ Alerta El Niño 2026–2027.</strong> El
        pronóstico (regresión con ONI y embalses, escenario {escenario.toLowerCase()}) sube el
        factor de emisión de la red a ≈{fmtNumero(pronostico.feEneMar2027Prom, 2)} kg CO₂e/kWh en
        ene–mar 2027. La moto eléctrica emitiría más esos meses; en promedio 2027–2029 el ranking{' '}
        <strong className="font-bold text-[#B84309]">
          {pronostico.rankingCambia
            ? `cambia (1.º ${nombrePorId(pronostico.ganadorPronostico)})`
            : 'no cambia'}
        </strong>
        .
      </div>

      {/* Tarjeta 4: ¿Qué cambiaría tu decisión? */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[7px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          ¿QUÉ CAMBIARÍA TU DECISIÓN?
        </h3>

        <dl className="divide-y divide-[#EEF1EE] text-[11.5px]">
          <div className="flex items-start justify-between gap-2 pb-[6px]">
            <dt className="text-[#2C352D] leading-[1.35]">
              {umbralSeguridad.existeCambio
                ? umbralSeguridad.direccion === 'baja'
                  ? `Si el peso de la seguridad baja de ${fmtNumero(
                      umbralSeguridad.pesoActual,
                      2
                    )} a menos de`
                  : `Si el peso de la seguridad sube de ${fmtNumero(
                      umbralSeguridad.pesoActual,
                      2
                    )} a más de`
                : `Con el peso de seguridad actual (${fmtNumero(
                    umbralSeguridad.pesoActual,
                    2
                  )})`}
            </dt>
            <dd className="shrink-0 text-right font-bold text-[#182019] leading-[1.35]">
              {umbralSeguridad.existeCambio && umbralSeguridad.umbral !== null ? (
                <>
                  {fmtNumero(umbralSeguridad.umbral, 3)} → {nombrePorId(umbralSeguridad.nuevaGanadora)}
                  <div className="text-[9.5px] font-normal text-[#6B766C]">
                    (informe: 0,09 paso 0,01)
                  </div>
                </>
              ) : (
                'sin cambio de ganador'
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2 py-[6px]">
            <dt className="text-[#2C352D]">
              {perfilAlterno.perfilAlternoActivo
                ? 'Si activas el perfil estudiantil'
                : 'Si pierdes el perfil estudiantil'}
            </dt>
            <dd className="shrink-0 text-right font-bold text-[#182019]">
              pasaje {fmtPesosEnteros(perfilAlterno.tarifaAlterna)} →{' '}
              {perfilAlterno.cambiaGanador
                ? nombrePorId(perfilAlterno.ganadorAlterno)
                : `sigue 1.º ${nombrePorId(perfilAlterno.ganadorAlterno)}`}
              <div className="text-[9.5px] font-normal text-[#6B766C]">
                Metro L2 {fmtNumero(perfilAlterno.metroL2, 3)} · AHP{' '}
                {fmtNumero(perfilAlterno.metroAHP, 3)}
              </div>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2 pt-[6px]">
            <dt className="text-[#2C352D]">Gasolina pronosticada 2027–29</dt>
            <dd className="shrink-0 text-right font-bold text-[#182019]">
              <button
                type="button"
                onClick={ciclarEscenario}
                title="Clic para cambiar entre escenarios Base, Pesimista y Optimista"
                className="rounded px-[4px] py-[1px] hover:bg-[#EEF2EE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E4D2B]"
              >
                {fmtPesosEnteros(pronostico.gasolinaProm)}/gal ({escenario.toLowerCase()})
              </button>
            </dd>
          </div>
        </dl>
      </div>
    </PhoneFrame>
  );
};