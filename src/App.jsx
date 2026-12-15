import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen, ChevronDown, Menu, X,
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

const links = [{ id:'landing', label:'Inicio', icon:Home }, ...NAV_TABS];
const utility = 'grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/10 text-white/90 transition-colors hover:bg-white/20 hover:text-white';

export default function App() {
  // Navegación: 'landing' (Hero Zero-Scroll con Teoría destacado) | 'theory' | 'simulator' | 'challenges'
  const [activeTab, setActiveTab] = useState('landing');
  const [challengeMode, setChallengeMode] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const menu = React.useRef(null);
  useEffect(() => {
    if (!expanded) return;
    function dismiss(event) {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.key === 'Escape') {
        setExpanded(false);
        menu.current?.focus();
      } else if (!event.target.closest('#primary-nav, #menu-trigger')) setExpanded(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, [expanded]);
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

  function handleNavigate(tab) {
    setExpanded(false);
    if (tab === activeTab) return;
    setChallengeMode(null);
    setSimulationMode(null);
    setActiveTab(tab);
  }

  const isSimulator = activeTab === 'simulator';
  const nested = isSimulator ? simulationMode : activeTab === 'challenges' ? challengeMode : false;
  const soundLabel = soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos';
  const screenLabel = isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa';

  return (
    <div translate="no" data-simulator={isSimulator || undefined}
      className="notranslate relative flex h-dvh w-full flex-col overflow-hidden font-sans text-slate-800">
      {activeTab !== 'landing' && <MathBackground staticBackdrop={isSimulator}/>}
      {activeTab !== 'landing' && <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center gap-2 border-b border-white/15 bg-gradient-to-r from-[#0B28A8] via-[#0F35D6] to-[#143CE0] px-2 text-white shadow-sm sm:px-4 lg:px-6">
        <button aria-label="Volver a Inicio" onClick={()=>handleNavigate('landing')}
          className="mr-auto flex min-w-0 cursor-pointer items-center gap-2 text-left">
          <span className="shrink-0 rounded-xl bg-white/10 p-1 ring-1 ring-white/20 backdrop-blur-xs">
            <img src="/icon.svg" alt="" className="size-8"/>
          </span>
          <span className="min-w-0 uppercase">
            <span className="hidden text-[10px] font-bold leading-none tracking-[0.16em] text-[#FACC15] md:block">Simulador de</span>
            <span className="mt-0.5 block text-sm max-[360px]:text-xs font-extrabold leading-tight tracking-tight md:text-base">Sólidos de revolución</span>
          </span>
        </button>
        <button ref={menu} id="menu-trigger" aria-label="Menú principal" aria-expanded={expanded} aria-controls="primary-nav"
          className={utility+' md:hidden'} onClick={()=>setExpanded(!expanded)}>
          {expanded?<X size={18}/>:<Menu size={18}/>}
        </button>
        <nav id="primary-nav" aria-label="Navegación principal"
          className={(expanded?'flex':'hidden')+' absolute right-2 top-full mt-1 w-56 flex-col gap-1 rounded-2xl border border-white/15 bg-[#0B28A8] p-1 shadow-lg backdrop-blur-md md:static md:mt-0 md:flex md:w-auto md:flex-row md:items-center md:rounded-full md:bg-white/10 md:shadow-none'}>
          {links.map(({id,label,icon:Icon})=>{
            const active = activeTab===id;
            return <button key={id} aria-current={active?'page':undefined} onClick={()=>handleNavigate(id)}
              className={'relative flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors duration-200 md:justify-center md:max-lg:px-1.5 '+(active?
                'bg-[#FACC15] font-bold text-slate-950 shadow-[0_2px_9px_#FACC1538]':'font-medium text-white/85 hover:bg-white/10 hover:text-white')}>
              <Icon size={16} className="md:max-lg:hidden"/>{label}
              <ChevronDown aria-hidden size={12} className={'absolute right-3 md:static md:-mr-1.5 '+(active && nested ? '' : 'invisible')}/>
            </button>;
          })}
        </nav>
        <span className="mx-1 h-5 w-px shrink-0 bg-white/15"/>
        <button className={utility} data-sound="none" onClick={toggleSound} title={soundLabel} aria-label={soundLabel} aria-pressed={soundEnabled}>
          {soundEnabled?<Volume2 size={16}/>:<VolumeX size={16}/>}
        </button>
        <button className={utility} onClick={toggleFullscreen} title={screenLabel} aria-label={screenLabel} aria-pressed={isFullscreen}>
          {isFullscreen?<Minimize size={16}/>:<Maximize size={16}/>}
        </button>
      </header>}
      <section className="relative z-10 min-h-0 flex-1 overflow-y-auto bg-blue-50/25">
        {activeTab==='landing' && <LandingView onNavigate={handleNavigate} tabs={NAV_TABS}/>}
            <React.Suspense fallback={<p role="status" className="p-4">Cargando vista…</p>}>
              {activeTab === 'theory' && <TheoryView onSimulate={() => {
                handleNavigate('simulator');
                setSimulationMode('analytic');
              }} />}
              {activeTab === 'simulator' && (
                <SimulationModes mode={simulationMode} onChange={setSimulationMode}/>
              )}
              {activeTab === 'challenges' && <ChallengesView mode={challengeMode} setMode={setChallengeMode} onNavigate={tab => {
                handleNavigate(tab);
                if (tab === 'simulator') setSimulationMode('analytic');
              }} />}
            </React.Suspense>
      </section>
    </div>
  );
}
