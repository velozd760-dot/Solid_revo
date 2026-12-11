import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Layers, Swords, Sigma, RotateCcw, ClipboardCheck } from 'lucide-react';

const DuelGame = lazy(() => import('../components/CardDuel'));
const IntegralBuilderGame = lazy(() => import('../components/IntegralBuilderGame'));

const LayerBuilderGame = lazy(() => import('../components/LayerBuilderGame'));

const SummativeEvaluation = lazy(() => import('../components/SummativeEvaluation'));

const modes = [
  { id: 'duel', title: 'Duelo de Cartas', icon: Swords, status: 'Práctica',
    description: 'Asocia cada carta con su desafío geométrico.',
    color: 'bg-blue-100 text-blue-700' },
  { id: 'integral', title: 'Traza la integral', icon: Sigma, status: 'Práctica',
    description: 'Elige el corte, mide los radios y arma la integral de volumen paso a paso.',
    color: 'bg-emerald-100 text-emerald-700' },
  { id: 'layers', title: 'Construye por capas', icon: Layers, status: 'Práctica',
    description: 'Aproxima el volumen con sumas de Riemann usando un número limitado de rebanadas.',
    color: 'bg-amber-100 text-amber-800' },
  { id: 'exam', title: 'Evaluación Sumativa', icon: ClipboardCheck, status: 'Con nota',
    description: 'Responde cinco preguntas cronometradas y registra tu calificación al finalizar.',
    color: 'bg-blue-600 text-white' },
];

export default function ChallengesView({ onNavigate }) {
  const [mode, setMode] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState([]);
  const practiceTop = useRef(null);
  useLayoutEffect(() => {
    practiceTop.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [step, attempt]);
  const Practice = mode === 'integral' ? IntegralBuilderGame : LayerBuilderGame;
  const unit = mode === 'integral' ? 'Reto' : 'Nivel';

  function openMode(id) {
    setMode(id);
    setStep(0);
    setCompleted([]);
  }

  function complete() {
    setCompleted(previous => previous.includes(step) ? previous : [...previous, step]);
  }

  if (mode === 'exam') return (
    <Suspense fallback={<p role="status">Cargando evaluación…</p>}>
      <SummativeEvaluation onBack={() => setMode(null)}/>
    </Suspense>
  );

  if (!mode) return (
    <div className="h-full overflow-y-auto">
      <section className="mx-auto flex min-h-full max-w-6xl flex-col justify-center gap-6 px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-blue-700 sm:text-4xl">Desafíos</h1>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {modes.map(({ id, title, icon: Icon, description, status, color }) => (
            <button key={id} onClick={() => openMode(id)}
              className="group flex flex-col gap-4 rounded-3xl border border-blue-100 bg-white p-5 text-left shadow-sm enabled:cursor-pointer enabled:hover:border-blue-400 enabled:hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-600 disabled:bg-slate-50 sm:p-7">
              <span className="flex w-full items-center justify-between gap-2">
                <span className={'rounded-2xl p-3 ' + color}><Icon aria-hidden size={28} /></span>
                <span className="text-xs font-semibold text-slate-600">{status}</span>
              </span>
              <span className="text-xl font-bold tracking-tight text-blue-950">{title}</span>
              <span className="mb-2 text-sm leading-relaxed text-slate-600">{description}</span>
              <span className="mt-auto flex items-center gap-2 font-semibold text-blue-700 group-disabled:text-slate-500">
                {id === 'exam' ? 'Ver evaluación' : 'Jugar'} <ArrowRight aria-hidden size={17} />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {mode !== 'duel' && <header className="sticky top-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between bg-slate-50 px-3 text-sm font-semibold text-blue-700">
        <button autoFocus className="flex min-h-11 cursor-pointer items-center gap-1" onClick={() => setMode(null)}>
          <ArrowLeft aria-hidden size={16} /> Volver a Desafíos
        </button>
          <button className="flex min-h-11 cursor-pointer items-center gap-1" onClick={() => {
            setAttempt(value => value + 1);
            setCompleted(previous => previous.filter(index => index !== step));
          }}>
            <RotateCcw aria-hidden size={16} /> Reiniciar
          </button>
      </header>}
      <Suspense fallback={<p role="status">Cargando desafío…</p>}>
        {mode === 'duel'
          ? <DuelGame onNavigate={onNavigate} onBack={() => setMode(null)} />
          : <div ref={practiceTop} className="mx-auto w-full max-w-6xl scroll-mt-11 pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6">
                <h1 className="text-2xl font-bold tracking-tight text-blue-800">{modes.find(item => item.id === mode).title}</h1>
                <nav aria-label={unit + ' de práctica'} className="flex gap-1">
                  {Array.from({ length: 6 }, (_, index) => (
                    <button key={index} aria-current={step === index ? 'step' : undefined}
                      aria-label={unit + ' ' + (index + 1) + (completed.includes(index) ? ', superado' : '')}
                      onClick={() => setStep(index)}
                      className={'h-11 w-10 cursor-pointer rounded-xl border font-semibold ' +
                        (step === index ? 'border-amber-400 bg-amber-300 text-blue-950' :
                          completed.includes(index) ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-blue-100 bg-white text-blue-700')}>
                      {index + 1}
                    </button>
                  ))}
                </nav>
              </div>
              <Practice key={step + '-' + attempt} step={step} onComplete={complete}/>
              {completed.includes(step) && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6">
                  <p role="status" className="font-semibold text-emerald-700">
                    {completed.length === 6 ? '¡Práctica completa! 6 de 6.' : completed.length + ' de 6 superados'}
                  </p>
                  {completed.length < 6 && <button className="min-h-11 cursor-pointer rounded-xl bg-emerald-700 px-5 font-semibold text-white"
                    onClick={() => setStep([1, 2, 3, 4, 5].map(offset => (step + offset) % 6).find(index => !completed.includes(index)))}>
                    Siguiente {unit.toLowerCase()} →
                  </button>}
                </div>
              )}
            </div>}
      </Suspense>
    </div>
  );
}
