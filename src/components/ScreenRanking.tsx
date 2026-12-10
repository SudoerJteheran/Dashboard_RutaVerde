import React from 'react';
import { fmtNumero, ResultadoRutaVerde } from '../engine';
import { PhoneFrame } from './PhoneFrame';
import { RadarChart } from './RadarChart';

interface ScreenRankingProps {
  resultado: ResultadoRutaVerde;
  highlighted: boolean;
}

export const ScreenRanking: React.FC<ScreenRankingProps> = ({ resultado, highlighted }) => {
  const { ganador, alternativasOrdenadasL2, pc, desgloseGanador } = resultado;
  const top3 = alternativasOrdenadasL2.slice(0, 3);

  return (
    <PhoneFrame
      stepNumber={2}
      title="Tu recomendación"
      tag="Ranking"
      highlighted={highlighted}
    >
      {/* Tarjeta ganadora (#FFF8E6) */}
      <div
        className="rounded-[12px] border border-[#F2E2B6] bg-[#FFF8E6] px-[14px] py-[11px]"
        style={{ borderLeftWidth: '4px', borderLeftColor: ganador.meta.color }}
      >
        <div className="flex items-center gap-[6px]">
          <span aria-hidden="true" className="text-[15px]">
            🏆
          </span>
          <h3 className="text-[15px] font-bold text-[#182019]">{ganador.meta.nombre}</h3>
        </div>
        <p className="mt-[2px] text-[11px] text-[#5F645B]">
          Distancia al ideal {fmtNumero(ganador.L2, 3)} (la más baja) · puntaje AHP{' '}
          {fmtNumero(ganador.puntajeAHP, 3)}
        </p>

        {ganador.avisos.length > 0 && (
          <div className="mt-[5px] flex flex-wrap gap-1">
            {ganador.avisos.map((av) => (
              <span
                key={av}
                className="rounded bg-[#FFE6D5] px-[6px] py-[1px] text-[10px] font-semibold text-[#A43B08]"
              >
                ⚠ {av}
              </span>
            ))}
          </div>
        )}

        <div className="mt-[8px] grid grid-cols-2 gap-3">
          <div>
            <div className="text-[17px] font-extrabold leading-tight text-[#182019]">
              {Math.round(resultado.robustezLocal25)} %
            </div>
            <div className="mt-[1px] text-[10.5px] leading-[1.25] text-[#5F645B]">
              queda 1.º si mueves tus pesos ±25 %
            </div>
          </div>
          <div>
            <div className="text-[17px] font-extrabold leading-tight text-[#182019]">
              {Math.round(resultado.robustezAleatorio)} %
            </div>
            <div className="mt-[1px] text-[10.5px] leading-[1.25] text-[#5F645B]">
              queda 1.º con pesos totalmente al azar
            </div>
          </div>
        </div>
      </div>

      {/* Tarjeta Ranking (PC p = 2) */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[8px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          RANKING (PROGRAMACIÓN DE COMPROMISO P = 2)
        </h3>

        <ol className="space-y-[8px]">
          {alternativasOrdenadasL2.map((alt, idx) => {
            const pos = idx + 1;
            const widthPct = Math.max(4, Math.min(100, alt.cercaniaL2 * 100));
            return (
              <li key={alt.meta.id}>
                <div className="grid grid-cols-[16px_12px_112px_1fr_40px] items-center gap-[6px]">
                  <span className="text-[13px] font-bold text-[#182019]">{pos}</span>
                  <span
                    aria-hidden="true"
                    className="h-[10px] w-[10px] rounded-full"
                    style={{ backgroundColor: alt.meta.color }}
                  />
                  <span className="truncate text-[12.5px] font-semibold text-[#182019]">
                    {alt.meta.nombreCorto}
                  </span>
                  <div className="h-[10px] w-full overflow-hidden rounded-full bg-[#ECEFEC]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${widthPct.toFixed(1)}%`,
                        backgroundColor: alt.meta.color,
                      }}
                    />
                  </div>
                  <span className="text-right text-[12px] font-medium tabular-nums text-[#2C352D]">
                    {fmtNumero(alt.L2, 3)}
                  </span>
                </div>

                {/* Píldoras en las 2 primeras posiciones */}
                {pos <= 2 && (
                  <div className="mt-[5px] ml-[28px] flex flex-wrap gap-[5px]">
                    <span className="rounded-[5px] bg-[#F1F4F1] px-[6px] py-[2px] text-[10px] text-[#3F4B40]">
                      {fmtNumero(alt.fila.huellaAnualKg, 0)} kg CO₂e/año
                    </span>
                    <span className="rounded-[5px] bg-[#F1F4F1] px-[6px] py-[2px] text-[10px] text-[#3F4B40]">
                      ${fmtNumero(alt.fila.valores[3], 0)} mil/mes
                    </span>
                    <span className="rounded-[5px] bg-[#F1F4F1] px-[6px] py-[2px] text-[10px] text-[#3F4B40]">
                      {fmtNumero(alt.fila.valores[4], 0)} min
                    </span>
                    <span className="rounded-[5px] bg-[#F1F4F1] px-[6px] py-[2px] text-[10px] text-[#3F4B40]">
                      {alt.nivelRiesgo}
                    </span>
                  </div>
                )}

                {/* Avisos no bloqueantes cuando falta carga en casa o licencia de moto */}
                {alt.avisos.length > 0 && (
                  <div className="mt-[3px] ml-[28px] flex flex-wrap gap-[4px]">
                    {alt.avisos.map((av) => (
                      <span
                        key={av}
                        className="rounded-[4px] border border-[#F3C9B0] bg-[#FFF3EC] px-[5px] py-[1px] text-[9.5px] font-medium text-[#A63D0A]"
                      >
                        ⚠ {av}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <p className="mt-[9px] text-[10px] leading-[1.35] text-[#6A756B]">
          Barra = cercanía al ideal = 1 − L2 / L2 máx ({fmtNumero(pc.L2Max, 2)}). Valor = distancia
          L2 (menor es mejor).
        </p>
      </div>

      {/* Tarjeta Radar + Por qué gana */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[6px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          PERFIL DE LAS 3 PRIMERAS (RADAR, 1 = MEJOR VALOR)
        </h3>

        <div className="flex items-center justify-between gap-2">
          <RadarChart top3={top3} />

          {/* Descomposición AHP del ganador */}
          <div className="w-[152px] shrink-0">
            <div className="text-[11.5px] font-bold leading-snug text-[#182019]">
              Por qué gana {ganador.meta.articuloGanador}
            </div>
            <div className="text-[10px] text-[#6A756B]">aporte al puntaje AHP</div>

            {/* Barra de 3 segmentos */}
            <div
              className="mt-[6px] flex h-[15px] w-full overflow-hidden rounded-[4px]"
              role="img"
              aria-label={`Aporte al puntaje AHP: ${desgloseGanador.top1.label} ${desgloseGanador.top1.pct}%, ${desgloseGanador.top2.label} ${desgloseGanador.top2.pct}%, otros 5 subcriterios ${desgloseGanador.otrosPct}%`}
            >
              <div
                style={{ width: `${desgloseGanador.top1.pct}%` }}
                className="bg-[#1E4D2B] transition-all duration-300"
              />
              <div
                style={{ width: `${desgloseGanador.top2.pct}%` }}
                className="bg-[#649B71] transition-all duration-300"
              />
              <div
                style={{ width: `${desgloseGanador.otrosPct}%` }}
                className="bg-[#C4DEC8] transition-all duration-300"
              />
            </div>

            <ul className="mt-[6px] space-y-[2px] text-[10.5px] text-[#2B342C]">
              <li className="flex items-center gap-[5px]">
                <span className="h-[7px] w-[7px] shrink-0 rounded-[1px] bg-[#1E4D2B]" />
                <span>
                  {desgloseGanador.top1.label} {desgloseGanador.top1.pct} %
                </span>
              </li>
              <li className="flex items-center gap-[5px]">
                <span className="h-[7px] w-[7px] shrink-0 rounded-[1px] bg-[#649B71]" />
                <span>
                  {desgloseGanador.top2.label} {desgloseGanador.top2.pct} %
                </span>
              </li>
              <li className="flex items-center gap-[5px]">
                <span className="h-[7px] w-[7px] shrink-0 rounded-[1px] bg-[#C4DEC8]" />
                <span>Otros 5 subcriterios {desgloseGanador.otrosPct} %</span>
              </li>
            </ul>

            <div className="mt-[8px] text-[10px] leading-[1.3] text-[#636F65]">
              <div>Su punto débil:</div>
              <div className="font-medium text-[#3D473F]">
                {desgloseGanador.debiles[0].detalle} y {desgloseGanador.debiles[1].detalle}
              </div>
            </div>
          </div>
        </div>

        {/* Leyenda de las 3 primeras */}
        <div className="mt-[4px] flex flex-wrap items-center gap-x-[12px] gap-y-1 text-[10.5px] text-[#455046]">
          {top3.map((alt) => (
            <span key={alt.meta.id} className="inline-flex items-center gap-[5px]">
              <span
                aria-hidden="true"
                className="h-[8px] w-[8px] rounded-full"
                style={{ backgroundColor: alt.meta.color }}
              />
              {alt.meta.nombreCorto}
            </span>
          ))}
        </div>
      </div>
    </PhoneFrame>
  );
};