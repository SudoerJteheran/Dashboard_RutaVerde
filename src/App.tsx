import React, { useMemo, useState } from 'react';
import { ScreenDetail } from './components/ScreenDetail';
import { ScreenInput } from './components/ScreenInput';
import { ScreenRanking } from './components/ScreenRanking';
import {
  DATOS_APP,
  EscenarioId,
  evaluarRutaVerde,
  JUICIOS_INICIALES,
  JuicioPar,
  JuiciosAHP,
  PesosCriterios,
  SITUACION_INICIAL,
  SituacionUsuario,
} from './engine';

export const App: React.FC = () => {
  const [juicios, setJuicios] = useState<JuiciosAHP>(JUICIOS_INICIALES);
  const [overrideCriterios, setOverrideCriterios] = useState<PesosCriterios | null>(null);
  const [situacion, setSituacion] = useState<SituacionUsuario>(SITUACION_INICIAL);
  const [escenario, setEscenario] = useState<EscenarioId>('Base');
  const [activeTab, setActiveTab] = useState<1 | 2 | 3>(1);
  const [highlightScreen2, setHighlightScreen2] = useState(false);

  const resultado = useMemo(
    () => evaluarRutaVerde(juicios, situacion, overrideCriterios, escenario),
    [juicios, situacion, overrideCriterios, escenario]
  );

  // Al cambiar una comparación pareada, se recalculan pesos AHP y se limpian ajustes manuales
  const handleChangeJuicio = (clave: keyof JuiciosAHP, nuevo: JuicioPar) => {
    setJuicios((prev) => ({ ...prev, [clave]: nuevo }));
    setOverrideCriterios(null);
  };

  // Al mover un deslizador, reescala proporcionalmente los otros dos para sumar 100 %
  const handleChangeSlider = (criterio: keyof PesosCriterios, nuevoPct: number) => {
    const actual = resultado.pesos.pesosCriteriosUsados;
    const clamped = Math.max(0.01, Math.min(0.98, nuevoPct / 100));
    const restoDeseado = 1 - clamped;
    const claves: (keyof PesosCriterios)[] = ['ambiental', 'economico', 'funcional'];
    const otras = claves.filter((k) => k !== criterio);
    const sumaOtras = actual[otras[0]] + actual[otras[1]];

    const nuevo: PesosCriterios = {
      ...actual,
      [criterio]: clamped,
    };

    if (sumaOtras <= 1e-9) {
      nuevo[otras[0]] = restoDeseado / 2;
      nuevo[otras[1]] = restoDeseado / 2;
    } else {
      nuevo[otras[0]] = (actual[otras[0]] / sumaOtras) * restoDeseado;
      nuevo[otras[1]] = (actual[otras[1]] / sumaOtras) * restoDeseado;
    }

    setOverrideCriterios(nuevo);
  };

  const handleChangeSituacion = (clave: keyof SituacionUsuario, activo: boolean) => {
    setSituacion((prev) => ({ ...prev, [clave]: activo }));
  };

  const handleVerRecomendacion = () => {
    setActiveTab(2);
    setHighlightScreen2(false);
    window.requestAnimationFrame(() => {
      setHighlightScreen2(true);
      window.setTimeout(() => setHighlightScreen2(false), 1800);
    });
  };

  return (
    <div className="min-h-screen bg-[#EEF2EE] px-[16px] py-[20px] min-[1000px]:px-[30px] min-[1000px]:py-[22px]">
      <div className="mx-auto max-w-[1442px]">
        {/* Encabezado principal */}
        <header className="mb-[18px]">
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#1E4D2B] min-[1000px]:text-[25px]">
            {DATOS_APP.meta.titulo}
          </h1>
          <p className="mt-[2px] text-[13px] text-[#5B665D]">
            {DATOS_APP.meta.subtitulo}
          </p>
        </header>

        {/* Navegación por pestañas debajo de 1000 px */}
        <nav
          aria-label="Navegación entre pantallas"
          className="mb-[14px] flex justify-center gap-2 min-[1000px]:hidden"
        >
          {(
            [
              { num: 1 as const, label: '1 · Entrada' },
              { num: 2 as const, label: '2 · Ranking' },
              { num: 3 as const, label: '3 · Detalle' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.num}
              type="button"
              aria-current={activeTab === tab.num ? 'page' : undefined}
              onClick={() => setActiveTab(tab.num)}
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E4D2B] ${
                activeTab === tab.num
                  ? 'bg-[#1E4D2B] text-white'
                  : 'border border-[#D5DDD6] bg-white text-[#283329]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Tres columnas tipo teléfono en escritorio (≥ 1000 px), una a la vez en móvil/tablet */}
        <main className="flex flex-col items-center gap-[20px] min-[1000px]:grid min-[1000px]:grid-cols-3 min-[1000px]:items-start min-[1000px]:gap-[28px]">
          <div className={`w-full flex justify-center ${activeTab === 1 ? 'block' : 'hidden min-[1000px]:flex'}`}>
            <ScreenInput
              juicios={juicios}
              pesos={resultado.pesos}
              situacion={situacion}
              onChangeJuicio={handleChangeJuicio}
              onChangeSlider={handleChangeSlider}
              onResetSliders={() => setOverrideCriterios(null)}
              onChangeSituacion={handleChangeSituacion}
              onVerRecomendacion={handleVerRecomendacion}
            />
          </div>

          <div className={`w-full flex justify-center ${activeTab === 2 ? 'block' : 'hidden min-[1000px]:flex'}`}>
            <ScreenRanking resultado={resultado} highlighted={highlightScreen2} />
          </div>

          <div className={`w-full flex justify-center ${activeTab === 3 ? 'block' : 'hidden min-[1000px]:flex'}`}>
            <ScreenDetail
              resultado={resultado}
              escenario={escenario}
              onChangeEscenario={setEscenario}
            />
          </div>
        </main>

        {/* Pie de página idéntico al PNG */}
        <footer className="mt-[22px] text-[11.5px] text-[#636E64]">
          {DATOS_APP.meta.piePagina}
        </footer>
      </div>
    </div>
  );
};

export default App;