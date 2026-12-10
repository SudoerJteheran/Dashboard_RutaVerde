import React, { useState } from 'react';
import {
  DATOS_APP,
  DireccionJuicio,
  fmtNumero,
  JuicioPar,
  JuiciosAHP,
  PesosCriterios,
  ResultadoPesos,
  SituacionUsuario,
} from '../engine';
import { PhoneFrame } from './PhoneFrame';

interface ScreenInputProps {
  juicios: JuiciosAHP;
  pesos: ResultadoPesos;
  situacion: SituacionUsuario;
  onChangeJuicio: (clave: keyof JuiciosAHP, nuevo: JuicioPar) => void;
  onChangeSlider: (criterio: keyof PesosCriterios, porcentaje: number) => void;
  onResetSliders: () => void;
  onChangeSituacion: (clave: keyof SituacionUsuario, activo: boolean) => void;
  onVerRecomendacion: () => void;
}

const ESCALA_BOTONES = [1, 2, 3, 5, 7, 9] as const;

interface FilaParConfig {
  clave: keyof JuiciosAHP;
  etiqueta: string;
  terminoA: string;
  terminoB: string;
}

const PARES_PRINCIPALES: FilaParConfig[] = [
  { clave: 'segVsTie', etiqueta: 'Seguridad vs tiempo', terminoA: 'Seguridad', terminoB: 'Tiempo' },
  { clave: 'funVsAmb', etiqueta: 'Funcional vs clima', terminoA: 'Funcional', terminoB: 'Clima' },
  { clave: 'invVsOp', etiqueta: 'Inversión vs mes a mes', terminoA: 'Inversión', terminoB: 'Mes a mes' },
];

const PARES_EXTRA: FilaParConfig[] = [
  { clave: 'ambVsEco', etiqueta: 'Ambiental vs Económico', terminoA: 'Ambiental', terminoB: 'Económico' },
  { clave: 'ecoVsFun', etiqueta: 'Económico vs Funcional', terminoA: 'Económico', terminoB: 'Funcional' },
  { clave: 'opVsFab', etiqueta: 'Operativas vs Fabricación', terminoA: 'Operativas', terminoB: 'Fabricación' },
  { clave: 'tieVsCom', etiqueta: 'Tiempo vs Comodidad', terminoA: 'Tiempo', terminoB: 'Comodidad' },
  { clave: 'segVsCom', etiqueta: 'Seguridad vs Comodidad', terminoA: 'Seguridad', terminoB: 'Comodidad' },
];

const FilaComparacion: React.FC<{
  cfg: FilaParConfig;
  juicio: JuicioPar;
  onChange: (nuevo: JuicioPar) => void;
}> = ({ cfg, juicio, onChange }) => {
  const cambiarDireccion = () => {
    const sig: DireccionJuicio = juicio.favorece === 'A' ? 'B' : 'A';
    onChange({ ...juicio, favorece: sig });
  };

  const textoDireccion =
    juicio.valor === 1
      ? 'Igual peso'
      : `Favorece: ${juicio.favorece === 'A' ? cfg.terminoA : cfg.terminoB}`;

  return (
    <div className="space-y-[3px]">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-medium leading-[1.2] text-[#222B23]">
            {cfg.etiqueta}
          </div>
          <div className="mt-[2px] flex items-center gap-1.5">
            <span className="text-[10px] text-[#647065]">{textoDireccion}</span>
            {juicio.valor > 1 && (
              <button
                type="button"
                onClick={cambiarDireccion}
                aria-label={`Invertir preferencia entre ${cfg.terminoA} y ${cfg.terminoB}`}
                className="rounded border border-[#D4DCD5] bg-[#F5F8F5] px-[5px] py-[0.5px] text-[9.5px] font-medium text-[#1E4D2B] hover:bg-[#E2EFDA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E4D2B]"
              >
                ⇄ cambiar
              </button>
            )}
          </div>
        </div>
        <div
          className="flex shrink-0 items-center gap-[4px]"
          role="group"
          aria-label={`Escala de Saaty para ${cfg.etiqueta}`}
        >
          {ESCALA_BOTONES.map((v) => {
            const activo = juicio.valor === v;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={activo}
                onClick={() => onChange({ ...juicio, valor: v })}
                className={`flex h-[22px] w-[22px] items-center justify-center rounded-[5px] border text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E4D2B] ${
                  activo
                    ? 'border-[#1E4D2B] bg-[#1E4D2B] text-white'
                    : 'border-[#D4DBD5] bg-white text-[#525E53] hover:border-[#1E4D2B]/50 hover:bg-[#F3F7F3]'
                }`}
              >
                {v}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const SwitchRow: React.FC<{
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ id, label, checked, onChange }) => (
  <div className="flex items-center justify-between gap-3 py-[2px]">
    <label htmlFor={id} className="cursor-pointer text-[12.5px] text-[#222B23]">
      {label}
    </label>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D2B] ${
        checked ? 'bg-[#1E4D2B]' : 'bg-[#D0D7D1]'
      }`}
    >
      <span
        className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[19px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  </div>
);

export const ScreenInput: React.FC<ScreenInputProps> = ({
  juicios,
  pesos,
  situacion,
  onChangeJuicio,
  onChangeSlider,
  onResetSliders,
  onChangeSituacion,
  onVerRecomendacion,
}) => {
  const [verMas, setVerMas] = useState(false);

  const crCriterios = pesos.criterios.cr;
  const crFuncional = pesos.funcional.cr;
  const crMaximo = Math.max(crCriterios, crFuncional);
  const esCoherente = crMaximo < 0.1;

  const pctAmb = Math.round(pesos.pesosCriteriosUsados.ambiental * 100);
  const pctEco = Math.round(pesos.pesosCriteriosUsados.economico * 100);
  const pctFun = 100 - pctAmb - pctEco;

  const sliderBg = (pct: number) =>
    `linear-gradient(to right, #1E4D2B 0%, #1E4D2B ${pct}%, #DDE4DD ${pct}%, #DDE4DD 100%)`;

  return (
    <PhoneFrame stepNumber={1} title="Tu trayecto y tus prioridades" tag="Entrada">
      {/* Tarjeta 1: Trayecto (solo lectura) */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[6px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          TRAYECTO
        </h3>
        <dl className="divide-y divide-[#EEF1EE] text-[12.5px]">
          <div className="flex items-center justify-between py-[4px]">
            <dt className="text-[#4B554C]">Origen</dt>
            <dd className="font-semibold text-[#182019]">{DATOS_APP.meta.origen}</dd>
          </div>
          <div className="flex items-center justify-between py-[4px]">
            <dt className="text-[#4B554C]">Destino</dt>
            <dd className="font-semibold text-[#182019]">{DATOS_APP.meta.destino}</dd>
          </div>
          <div className="flex items-center justify-between pt-[4px]">
            <dt className="text-[#4B554C]">Uso</dt>
            <dd className="font-semibold text-[#182019]">{DATOS_APP.meta.uso}</dd>
          </div>
        </dl>
      </div>

      {/* Tarjeta 2: Comparación por pares */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[8px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          ¿QUÉ PESA MÁS PARA TI? (COMPARACIÓN POR PARES)
        </h3>

        <div className="space-y-[7px]">
          {PARES_PRINCIPALES.map((cfg) => (
            <FilaComparacion
              key={cfg.clave}
              cfg={cfg}
              juicio={juicios[cfg.clave]}
              onChange={(nuevo) => onChangeJuicio(cfg.clave, nuevo)}
            />
          ))}
        </div>

        {/* Desplegable cerrado para las otras 5 comparaciones */}
        <div className="mt-[8px] border-t border-[#EEF1EE] pt-[6px]">
          <button
            type="button"
            aria-expanded={verMas}
            onClick={() => setVerMas((prev) => !prev)}
            className="flex w-full items-center justify-between text-[11px] font-semibold text-[#1E4D2B] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E4D2B]"
          >
            <span>Ver las otras 5 comparaciones</span>
            <span aria-hidden="true">{verMas ? '▲' : '▼'}</span>
          </button>

          {verMas && (
            <div className="mt-[8px] space-y-[7px] rounded-[8px] bg-[#F7FAF7] p-[8px] border border-[#E4ECE4]">
              {PARES_EXTRA.map((cfg) => (
                <FilaComparacion
                  key={cfg.clave}
                  cfg={cfg}
                  juicio={juicios[cfg.clave]}
                  onChange={(nuevo) => onChangeJuicio(cfg.clave, nuevo)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Mensaje de coherencia CR */}
        <p
          role="status"
          className={`mt-[7px] text-[11px] font-semibold ${
            esCoherente ? 'text-[#1E6B36]' : 'text-[#B84309]'
          }`}
        >
          {esCoherente ? (
            <>
              ✓ Tus respuestas son coherentes (CR = {fmtNumero(crCriterios, 3)} &lt; 0,10)
            </>
          ) : (
            <>
              ⚠ Revisa tus comparaciones: hay inconsistencia (CR = {fmtNumero(crMaximo, 3)} ≥ 0,10)
            </>
          )}
        </p>
      </div>

      {/* Tarjeta 3: Pesos resultantes (deslizadores) */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <div className="mb-[7px] flex items-center justify-between gap-2">
          <h3 className="text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
            PESOS RESULTANTES (PUEDES AJUSTARLOS)
          </h3>
          {pesos.pesosManuales && (
            <button
              type="button"
              onClick={onResetSliders}
              className="rounded bg-[#E2EFDA] px-[6px] py-[1px] text-[10px] font-semibold text-[#1E4D2B] hover:bg-[#D1E7C5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E4D2B]"
            >
              Restaurar mis pesos AHP
            </button>
          )}
        </div>

        <div className="space-y-[8px]">
          <div>
            <div className="mb-[3px] flex items-center justify-between text-[12.5px]">
              <label htmlFor="slider-amb" className="text-[#222B23]">
                🌍 Ambiental (clima)
              </label>
              <span className="font-bold text-[#182019]">{pctAmb} %</span>
            </div>
            <input
              id="slider-amb"
              type="range"
              min={1}
              max={98}
              value={pctAmb}
              onChange={(e) => onChangeSlider('ambiental', Number(e.target.value))}
              style={{ background: sliderBg(pctAmb) }}
              className="rv-slider"
            />
          </div>

          <div>
            <div className="mb-[3px] flex items-center justify-between text-[12.5px]">
              <label htmlFor="slider-eco" className="text-[#222B23]">
                💰 Económico
              </label>
              <span className="font-bold text-[#182019]">{pctEco} %</span>
            </div>
            <input
              id="slider-eco"
              type="range"
              min={1}
              max={98}
              value={pctEco}
              onChange={(e) => onChangeSlider('economico', Number(e.target.value))}
              style={{ background: sliderBg(pctEco) }}
              className="rv-slider"
            />
          </div>

          <div>
            <div className="mb-[3px] flex items-center justify-between text-[12.5px]">
              <label htmlFor="slider-fun" className="text-[#222B23]">
                🛡️ Funcional (seguridad, tiempo, comodidad)
              </label>
              <span className="font-bold text-[#182019]">{pctFun} %</span>
            </div>
            <input
              id="slider-fun"
              type="range"
              min={1}
              max={98}
              value={pctFun}
              onChange={(e) => onChangeSlider('funcional', Number(e.target.value))}
              style={{ background: sliderBg(pctFun) }}
              className="rv-slider"
            />
          </div>
        </div>
      </div>

      {/* Tarjeta 4: Tu situación */}
      <div className="rounded-[12px] border border-[#E2E7E2] bg-white px-[13px] py-[10px]">
        <h3 className="mb-[6px] text-[10px] font-bold tracking-[0.04em] text-[#6E7A70] uppercase">
          TU SITUACIÓN
        </h3>
        <div className="space-y-[4px]">
          <SwitchRow
            id="sw-perfil"
            label="Tengo perfil estudiantil del Metro ($1.600)"
            checked={situacion.perfilEstudiantil}
            onChange={(v) => onChangeSituacion('perfilEstudiantil', v)}
          />
          <SwitchRow
            id="sw-carga"
            label="Puedo cargar un vehículo en casa"
            checked={situacion.cargaEnCasa}
            onChange={(v) => onChangeSituacion('cargaEnCasa', v)}
          />
          <SwitchRow
            id="sw-licencia"
            label="Ya tengo licencia de moto"
            checked={situacion.licenciaMoto}
            onChange={(v) => onChangeSituacion('licenciaMoto', v)}
          />
        </div>
      </div>

      {/* Botón principal */}
      <button
        type="button"
        onClick={onVerRecomendacion}
        className="w-full rounded-[10px] bg-[#1E4D2B] py-[11px] text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#173D22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D2B]"
      >
        Ver mi recomendación
      </button>
    </PhoneFrame>
  );
};