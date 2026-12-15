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
    <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 pt-6 pb-8">
      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display font-extrabold uppercase">
            <span className="block italic text-sm sm:text-base tracking-[0.06em] text-amber-500 leading-tight">
              Teoría de
            </span>
            <span className="block not-italic text-2xl sm:text-[1.85rem] tracking-[-0.025em] text-[#0F35D6] leading-[1.08]">
              Sólidos de Revolución
            </span>
          </h1>
          <div
            aria-hidden="true"
            className="mt-1.5 h-[3px] w-20 rounded-full bg-gradient-to-r from-[#FACC15] via-blue-500 to-transparent"
          />
          <p className="mt-1.5 text-sm text-slate-600">
            De la intuición geométrica 2D a la integral de volumen paso a paso.
          </p>
        </div>

        <nav
          ref={nav}
          aria-label="Pasos de teoría"
          className="bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-1.5 shrink-0"
        >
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
  );
}
