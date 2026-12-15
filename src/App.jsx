import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Box,
  Home,
  Maximize,
  Minimize,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import MathBackground from './components/MathBackground';
import LandingView from './views/LandingView';
import {
  initGlobalClickSounds,
  isSoundEnabled,
  setSoundEnabled as persistSoundEnabled,
} from './utils/soundEngine';
const SimulationModes = React.lazy(() => import('./views/SimulationModes'));
const TheoryView = React.lazy(() => import('./views/TheoryView'));
const ChallengesView = React.lazy(() => import('./views/ChallengesView'));

const NAV_TABS = [
  {
    id: 'theory',
    step: 'PASO 01 · RECOMENDADO',
    label: 'Teoría',
    subtitle: 'Fundamentos, fórmulas y criterios de selección',
    icon: BookOpen,
    primary: true,
  },
  {
    id: 'simulator',
    step: 'PASO 02 · LABORATORIO',
    label: 'Simulador',
    subtitle: 'Gráfica interactiva 2D/3D y cálculo paso a paso',
    icon: Box,
    primary: false,
  },
  {
    id: 'challenges',
    step: 'PASO 03 · EVALUACIÓN',
    label: 'Desafíos',
    subtitle: 'Duelo de cartas y asociación geométrica',
    icon: Trophy,
    primary: false,
  },
];

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.16, ease: 'easeIn' } },
};

export default function App() {
  // Navegación: 'landing' (Hero Zero-Scroll con Teoría destacado) | 'theory' | 'simulator' | 'challenges'
  const [activeTab, setActiveTab] = useState('landing');
  // Contador de sesión del Simulador: garantiza remontaje limpio desde DEFAULT_SIMULATOR_STATE al volver a entrar
  const [simulationMode, setSimulationMode] = useState(null);
  // Estado global de Pantalla Completa sincronizado con la Fullscreen API nativa
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Estado global de sonido UI (persistido en localStorage)
  const [soundEnabled, setSoundEnabledState] = useState(() => isSoundEnabled());

  useEffect(() => initGlobalClickSounds(), []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => persistSoundEnabled(!prev));
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallo silencioso si el navegador restringe el modo pantalla completa
    }
  }, []);

  const handleNavigate = useCallback(
    (tab) => {
      if (tab === 'simulator') setSimulationMode(null);
      if (tab === activeTab) return;
      setActiveTab(tab);
    },
    [activeTab]
  );

  // Cuando el usuario está en el Inicio (LandingView), se muestra únicamente el Hero
  if (activeTab === 'landing') {
    return (
      <div translate="no" className="notranslate w-full min-h-[100dvh] lg:h-screen overflow-y-auto lg:overflow-hidden font-sans">
        <LandingView
          onNavigate={handleNavigate}
          tabs={NAV_TABS}
          isFullscreen={isFullscreen}
          onFullscreen={toggleFullscreen}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
        />
      </div>
    );
  }

  const isSimulator = activeTab === 'simulator';
  const isChallenges = activeTab === 'challenges';


  return (
    <div
      translate="no"
      data-simulator={isSimulator || undefined}
      className="notranslate w-full min-h-[100dvh] md:h-screen flex flex-col overflow-x-clip md:overflow-hidden text-slate-800 font-sans relative"
    >
      {/* Fondo claro interactivo en la zona de contenido */}
      <MathBackground staticBackdrop={isSimulator} />

      {/* =====================================================================
          HEADER FIJO Y COMPACTO (60px móvil / 76px escritorio)
         ===================================================================== */}
      <header className="sticky top-0 lg:static flex-none z-50 h-[60px] lg:h-[76px] w-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-2 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4 border-b border-blue-500/40 shadow-md">
        {/* Identidad de marca y retorno al Hero de Inicio */}
        <div className="hidden min-w-0 flex-1 items-center gap-2 min-[440px]:flex sm:gap-3">
          <button
            type="button"
            onClick={() => handleNavigate('landing')}
            title="Volver a la portada de Inicio"
            aria-label="Volver a la portada de Inicio"
            className="min-h-[44px] min-w-[44px] max-w-full flex items-center justify-center sm:justify-start gap-2 sm:gap-3.5 text-left group cursor-pointer focus:outline-none min-w-0"
          >
            <img
              src="/icon.svg"
              alt="Logo Solid Revo"
              className="w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 object-contain filter drop-shadow-md transition-transform duration-200 group-hover:scale-105 shrink-0"
            />
            <div className="min-w-0 hidden sm:block">
              <span className="hidden lg:block text-[10px] font-extrabold uppercase tracking-widest text-amber-400 leading-none mb-1">
                SIMULADOR DE
              </span>
              <span className="block text-sm lg:text-lg font-black uppercase text-white tracking-tight leading-none truncate">
                SÓLIDOS DE REVOLUCIÓN
              </span>
            </div>
          </button>
        </div>

        {/* Barra de Navegación Compacta (>= 44x44px táctil) + Pantalla Completa */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <nav
            aria-label="Navegación principal"
            role="tablist"
            className="bg-blue-950/35 backdrop-blur-md border border-white/25 p-0.5 sm:p-1 rounded-full inline-flex items-center gap-0.5 sm:gap-1.5 shadow-inner shrink-0 max-[359px]:[&>button]:min-w-9"
          >
            <button
              type="button"
              onClick={() => handleNavigate('landing')}
              className="min-h-[44px] min-w-[44px] md:min-h-[38px] md:min-w-0 text-white/90 hover:text-white hover:bg-white/15 px-2 sm:px-3.5 py-1.5 rounded-full transition-all duration-150 active:scale-[0.97] transform-gpu flex items-center justify-center gap-1.5 cursor-pointer text-xs sm:text-sm font-medium"
              title="Ir al Inicio"
              aria-label="Ir al Inicio"
            >
              <Home className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="hidden lg:inline">Inicio</span>
            </button>

            {NAV_TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={label}
                  onClick={() => handleNavigate(id)}
                  className={
                    isActive
                      ? 'min-h-[44px] md:min-h-[38px] bg-amber-400 text-slate-900 font-bold shadow-md shadow-amber-500/30 rounded-full px-3 sm:px-5 py-1.5 flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-all duration-150 active:scale-[0.97] transform-gpu text-xs sm:text-sm whitespace-nowrap'
                      : 'min-h-[44px] min-w-[44px] md:min-h-[38px] md:min-w-0 text-white/90 hover:text-white hover:bg-white/15 px-2 sm:px-5 py-1.5 rounded-full transition-all duration-150 active:scale-[0.97] transform-gpu flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer font-medium text-xs sm:text-sm whitespace-nowrap'
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className={isActive ? 'hidden min-[440px]:inline' : 'hidden sm:inline'}>{label}</span>
                </button>
              );
            })}
          </nav>

          {(activeTab === 'theory' || isSimulator || isChallenges) && (
            <>
              <button
                type="button"
                data-sound="none"
                onClick={toggleSound}
                title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
                aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
                aria-pressed={soundEnabled}
                className="min-h-[44px] min-w-[44px] md:min-h-[38px] md:min-w-[38px] p-2 sm:p-2.5 rounded-full bg-blue-950/35 hover:bg-white/10 border border-white/25 text-white transition-colors duration-150 active:scale-[0.97] transform-gpu flex items-center justify-center cursor-pointer shadow-inner shrink-0"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-white" />
                ) : (
                  <VolumeX className="w-4 h-4 text-white/60" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa'}
                aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                aria-pressed={isFullscreen}
                className="min-h-[44px] min-w-[44px] md:min-h-[38px] md:min-w-[38px] p-2 sm:p-2.5 rounded-full bg-blue-950/35 hover:bg-white/10 border border-white/25 text-white transition-colors duration-150 active:scale-[0.97] transform-gpu flex items-center justify-center cursor-pointer shadow-inner shrink-0"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4 text-amber-300" />
                ) : (
                  <Maximize className="w-4 h-4 text-white" />
                )}
              </button>
            </>
          )}
        </div>
      </header>

      {/* =====================================================================
          ZONA DE CONTENIDO PRINCIPAL
         ===================================================================== */}
      <section
        className={`flex-1 min-h-0 w-full bg-blue-50/25 relative z-10 ${
          isSimulator || activeTab === 'theory'
            ? 'overflow-hidden'
            : isChallenges
              ? 'overflow-y-auto lg:overflow-hidden'
              : 'overflow-y-auto overflow-x-hidden py-5 sm:py-6 pb-16'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial={isSimulator ? false : 'initial'}
            animate={isSimulator ? undefined : 'animate'}
            exit={isSimulator ? undefined : 'exit'}
            className={
              isSimulator || activeTab === 'theory'
                ? 'h-full w-full overflow-hidden'
                : isChallenges
                  ? 'min-h-full lg:h-full w-full overflow-visible lg:overflow-hidden'
                  : 'max-w-[1680px] mx-auto px-3.5 sm:px-6 lg:px-8'
            }
          >
            <React.Suspense fallback={<p role="status" className="p-4">Cargando vista…</p>}>
              {activeTab === 'theory' && <TheoryView onSimulate={() => {
                handleNavigate('simulator');
                setSimulationMode('analytic');
              }} />}
              {activeTab === 'simulator' && (
                <SimulationModes mode={simulationMode} onChange={setSimulationMode}/>
              )}
              {activeTab === 'challenges' && <ChallengesView onNavigate={tab => {
                handleNavigate(tab);
                if (tab === 'simulator') setSimulationMode('analytic');
              }} />}
            </React.Suspense>
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
