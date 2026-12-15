import { useRef, useState } from 'react';
import GenesisRevolutionStage from './GenesisRevolutionStage';
import MethodsExplorerStage from './MethodsExplorerStage';
import DecisionAndAxesStage from './DecisionAndAxesStage';
import PitfallsAndPappusStage from './PitfallsAndPappusStage';

const steps = [
  ['¿Cómo nace un sólido?', GenesisRevolutionStage],
  ['Los 3 Métodos', MethodsExplorerStage],
  ['¿Cuál método elegir?', DecisionAndAxesStage],
  ['Errores Típicos y Pappus', PitfallsAndPappusStage],
] as const;

export default function TheoryLayout({ onSimulate }: { onSimulate: () => void }) {
  const [step, setStep] = useState(0);
  const nav = useRef<HTMLElement>(null);
  const Stage = steps[step][1];

  function go(index: number) {
    setStep(index);
    nav.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center' });
    nav.current?.closest('.theory-module')?.scrollTo(0, 0);
  }

  return (
    <>
      <header className="context-bar sticky top-0 z-20 flex items-center gap-3">
        <h1 className="shrink-0 text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F35D6]">Teoría</h1>
        <nav ref={nav} aria-label="Pasos de teoría" className="context-tabs">
          {steps.map(([title], i) => {
            const isActive = step === i;
            return (
              <button
                key={title}
                type="button"
                aria-current={isActive ? 'step' : undefined}
                onClick={() => go(i)}
                className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-[#0F35D6] ring-1 ring-blue-200 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F35D6]'
                }`}
              >
                <span
                  className={`grid size-5 place-items-center rounded-full text-[11px] font-bold ${
                    isActive ? 'bg-[#FACC15] text-blue-950' : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {i + 1}
                </span>
                <span>{title}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <section className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6">
      <Stage />

      <footer className="mt-5 flex items-center justify-between gap-3 text-xs font-semibold sm:text-sm">
        <button
          type="button"
          disabled={!step}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 transition-colors"
          onClick={() => go(step - 1)}
        >
          ← Anterior
        </button>
        <button
          type="button"
          className={`rounded-xl px-5 py-2.5 shadow-sm transition-colors ${
            step === 3
              ? 'bg-[#FACC15] hover:bg-amber-300 text-blue-950'
              : 'bg-[#0F35D6] hover:bg-blue-800 text-white'
          }`}
          onClick={() => (step === 3 ? onSimulate() : go(step + 1))}
        >
          {step === 3 ? 'Probar en el Simulador →' : 'Siguiente paso →'}
        </button>
      </footer>
      </section>
    </>
  );
}
