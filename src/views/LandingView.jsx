import { Maximize, Minimize, Route, Lightbulb, DraftingCompass, Medal, Volume2, VolumeX } from 'lucide-react';
import LandingScene from '../components/LandingScene';
import './LandingView.css';

const routeIcons = { theory: Lightbulb, simulator: DraftingCompass, challenges: Medal };

const stars = [
  { x: 4, y: 8, s: 2.2, d: 3.4, dl: -0.4 },
  { x: 11, y: 16, s: 3.0, d: 4.6, dl: -2.1 },
  { x: 18, y: 6, s: 1.9, d: 3.1, dl: -1.3 },
  { x: 24, y: 21, s: 2.6, d: 5.0, dl: -3.7 },
  { x: 31, y: 11, s: 3.4, d: 4.2, dl: -0.9 },
  { x: 39, y: 5, s: 2.0, d: 3.8, dl: -2.8 },
  { x: 46, y: 14, s: 2.8, d: 4.9, dl: -1.6 },
  { x: 54, y: 8, s: 3.3, d: 3.5, dl: -3.1 },
  { x: 61, y: 19, s: 2.1, d: 5.2, dl: -0.7 },
  { x: 68, y: 9, s: 2.9, d: 4.0, dl: -2.4 },
  { x: 76, y: 15, s: 3.5, d: 4.7, dl: -4.1 },
  { x: 84, y: 7, s: 2.2, d: 3.3, dl: -1.2 },
  { x: 91, y: 17, s: 2.7, d: 4.4, dl: -2.9 },
  { x: 96, y: 11, s: 2.0, d: 3.6, dl: -0.5 },
  { x: 6, y: 31, s: 2.8, d: 4.8, dl: -3.3 },
  { x: 14, y: 38, s: 1.8, d: 3.2, dl: -1.5 },
  { x: 22, y: 33, s: 2.4, d: 4.5, dl: -2.6 },
  { x: 36, y: 27, s: 2.0, d: 3.9, dl: -0.8 },
  { x: 49, y: 29, s: 3.2, d: 5.1, dl: -4.3 },
  { x: 58, y: 35, s: 2.3, d: 3.7, dl: -1.9 },
  { x: 65, y: 28, s: 2.7, d: 4.3, dl: -3.0 },
  { x: 74, y: 32, s: 1.9, d: 3.4, dl: -0.3 },
  { x: 88, y: 27, s: 3.1, d: 4.9, dl: -2.2 },
  { x: 95, y: 36, s: 2.4, d: 3.8, dl: -1.1 },
  { x: 3, y: 52, s: 3.1, d: 4.4, dl: -2.7 },
  { x: 9, y: 61, s: 2.0, d: 3.5, dl: -0.6 },
  { x: 17, y: 49, s: 2.5, d: 5.3, dl: -3.9 },
  { x: 28, y: 55, s: 1.9, d: 3.6, dl: -1.8 },
  { x: 42, y: 46, s: 2.8, d: 4.1, dl: -0.2 },
  { x: 52, y: 53, s: 3.4, d: 4.8, dl: -3.5 },
  { x: 60, y: 48, s: 2.2, d: 3.3, dl: -2.0 },
  { x: 67, y: 58, s: 2.9, d: 4.6, dl: -1.0 },
  { x: 82, y: 51, s: 2.1, d: 3.9, dl: -2.5 },
  { x: 93, y: 57, s: 3.2, d: 5.0, dl: -4.0 },
  { x: 5, y: 74, s: 2.6, d: 4.2, dl: -1.4 },
  { x: 12, y: 84, s: 3.3, d: 4.9, dl: -3.2 },
  { x: 20, y: 78, s: 2.0, d: 3.4, dl: -0.9 },
  { x: 27, y: 90, s: 2.8, d: 4.5, dl: -2.3 },
  { x: 35, y: 81, s: 2.2, d: 3.7, dl: -1.7 },
  { x: 44, y: 72, s: 3.0, d: 5.2, dl: -4.4 },
  { x: 50, y: 87, s: 2.4, d: 3.9, dl: -0.5 },
  { x: 57, y: 76, s: 3.5, d: 4.7, dl: -2.8 },
  { x: 64, y: 89, s: 2.1, d: 3.2, dl: -1.1 },
  { x: 71, y: 82, s: 2.9, d: 4.3, dl: -3.6 },
  { x: 79, y: 92, s: 2.5, d: 4.8, dl: -2.1 },
  { x: 87, y: 84, s: 3.2, d: 3.6, dl: -0.7 },
  { x: 94, y: 76, s: 2.2, d: 4.1, dl: -3.0 },
  { x: 97, y: 91, s: 2.7, d: 5.1, dl: -1.6 },
  { x: 8, y: 94, s: 2.1, d: 3.8, dl: -2.4 },
  { x: 39, y: 95, s: 2.9, d: 4.6, dl: -0.3 },
  { x: 62, y: 4, s: 2.5, d: 4.0, dl: -1.9 },
  { x: 48, y: 65, s: 2.0, d: 3.5, dl: -2.9 },
  { x: 25, y: 67, s: 2.6, d: 4.4, dl: -1.2 },
  { x: 73, y: 22, s: 2.3, d: 3.9, dl: -3.4 },
];

export default function LandingView({ onNavigate, tabs, isFullscreen, onFullscreen, soundEnabled = true, onToggleSound }) {
  const ScreenIcon = isFullscreen ? Minimize : Maximize;
  const screenLabel = isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa';
  const SoundIcon = soundEnabled ? Volume2 : VolumeX;
  const soundLabel = soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos';

  return (
    <div className="landing relative isolate flex min-h-dvh w-full flex-col overflow-hidden select-none text-white lg:h-dvh">
      <div className="landing-grid" aria-hidden="true"/>
      <div className="landing-stars" aria-hidden="true">
        {stars.map((star, index) => (
          <span
            key={index}
            className="landing-star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.s}px`,
              height: `${star.s}px`,
              animationDuration: `${star.d}s`,
              animationDelay: `${star.dl}s`,
            }}
          />
        ))}
      </div>
      <div className="fixed top-4 right-4 sm:top-5 sm:right-6 z-20 flex items-center gap-2">
        {onToggleSound && (
          <button
            type="button"
            data-sound="none"
            className="landing-screen"
            onClick={onToggleSound}
            title={soundLabel}
            aria-label={soundLabel}
            aria-pressed={soundEnabled}
          >
            <SoundIcon size={18} className={soundEnabled ? '' : 'opacity-60'} />
          </button>
        )}
        <button
          type="button"
          className="landing-screen"
          onClick={onFullscreen}
          title={screenLabel}
          aria-label={screenLabel}
        >
          <ScreenIcon size={18}/>
        </button>
      </div>
      <main className="landing-width relative grid flex-1 items-center gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(305px,29%)] lg:gap-10">
        <section>
          <h1 className="font-display font-extrabold uppercase">
            <span className="landing-kicker block italic">Simulador de</span>
            <span className="landing-title block not-italic text-white">Sólidos de revolución</span>
          </h1>
          <div aria-hidden="true" className="landing-title-rule" />
          <LandingScene/>
        </section>
        <nav aria-labelledby="learning-route" className="landing-route w-full max-w-[380px] justify-self-center rounded-3xl border border-white/20 p-5 shadow-2xl sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-2">
            <h2 id="learning-route" className="text-[1.35rem] font-bold tracking-tight">Ruta de Aprendizaje</h2><Route aria-hidden="true" size={19} className="text-amber-300"/>
          </div>
          <div className="grid gap-4">
            {tabs.map(({ id, step, label }) => {
              const Icon = routeIcons[id];
              return (
                <button type="button" key={id}
                  onClick={() => onNavigate(id)} className={`landing-step landing-${id}`}>
                  <span className="landing-icon"><Icon size={23} strokeWidth={1.7}/></span>
                  <span><span className="block text-[10px] font-bold tracking-[.105em]">{step}</span>
                    <span className="block text-2xl font-extrabold leading-tight">{label}</span></span>
                  <i aria-hidden="true"/>
                </button>
              );
            })}
          </div>
          <div aria-hidden="true" className="mt-5 flex justify-center gap-2"><span className="h-1.5 w-6 rounded-full bg-amber-400"/><span className="size-1.5 rounded-full bg-white/30"/></div>
        </nav>
      </main>
    </div>
  );
}
