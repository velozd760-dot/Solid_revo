import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { BookOpen, Layers, Route, Target } from 'lucide-react';
import GenesisRevolutionStage from './GenesisRevolutionStage';
import MethodsExplorerStage from './MethodsExplorerStage';
import DecisionAndAxesStage from './DecisionAndAxesStage';
import PitfallsAndPappusStage from './PitfallsAndPappusStage';
import TheoryHeaderMascot from './TheoryHeaderMascot';

const stages = [
  { title: 'Génesis geométrica y barrido 3D', icon: BookOpen, component: GenesisRevolutionStage },
  { title: 'Métodos de integración', icon: Layers, component: MethodsExplorerStage },
  { title: 'Decisión y ejes desplazados', icon: Route, component: DecisionAndAxesStage },
  { title: 'Laboratorio de errores y síntesis', icon: Target, component: PitfallsAndPappusStage },
];

const approaches = [
  { id: 'both', label: 'Ambos' },
  { id: 'formal', label: 'Formal' },
  { id: 'intuition', label: 'Intuición' },
] as const;

export type Approach = typeof approaches[number]['id'];

export default function TheoryLayout() {
  const id = useId();
  const [stage, setStage] = useState(0);
  const [approach, setApproach] = useState<Approach>('both');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { title, component: Stage } = stages[stage];

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offsets = { ArrowLeft: -1, ArrowRight: 1 };
    const offset = offsets[event.key as keyof typeof offsets];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1
      : offset ? (index + offset + stages.length) % stages.length : index;
    if (next === index && !offset && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    setStage(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className='theory-module w-full bg-transparent font-sans text-slate-800'>
      <header className='mb-5 flex items-center justify-between gap-6 bg-transparent pb-4'>
        <div>
          <h1 className='font-sans text-3xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-4xl'>
            Teoría de <span className='bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 bg-clip-text text-transparent underline decoration-amber-400/80 decoration-2 underline-offset-4'>sólidos de revolución</span>
          </h1>
          <p className='mt-1.5 max-w-2xl text-sm font-normal leading-relaxed sm:text-base text-slate-500'>Del área de una región plana al volumen del sólido que genera al rotar.</p>
        </div>
        <TheoryHeaderMascot />
      </header>

      <div role='tablist' aria-label='Etapas conceptuales' className='flex gap-2 overflow-x-auto p-1 lg:grid lg:grid-cols-4'>
        {stages.map(({ title, icon: Icon }, index) => (
          <button key={title} type='button' role='tab' id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel`} aria-selected={stage === index} tabIndex={stage === index ? 0 : -1}
            ref={(element) => { tabRefs.current[index] = element; }}
            onClick={() => setStage(index)} onKeyDown={(event) => handleTabKey(event, index)}
            className='theory-tab shrink-0'>
            <Icon size={17} aria-hidden='true' /> <span>{title}</span>
          </button>
        ))}
      </div>

      <div role='tabpanel' id={`${id}-panel`} aria-labelledby={`${id}-tab-${stage}`} tabIndex={0} className='mt-7'>
        <div className='mb-5 flex flex-wrap items-end justify-between gap-4'>
          <h2 className='text-xl font-bold tracking-tight sm:text-2xl'>{title}</h2>
          <fieldset>
            <legend className='mb-1.5 text-sm text-slate-600'>Enfoque pedagógico</legend>
            <div className='theory-segments'>
              {approaches.map(({ id: value, label }) => (
                <label key={value}>
                  <input type='radio' name={`${id}-approach`} value={value} checked={approach === value} onChange={() => setApproach(value)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <Stage approach={approach} />
      </div>
    </div>
  );
}
