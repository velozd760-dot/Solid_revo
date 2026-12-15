import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, ArrowRight, ChartNoAxesCombined, RotateCcw } from 'lucide-react';

const SimulatorView = lazy(() => import('./SimulatorView'));
const MaquetteView = lazy(() => import('./MaquetteView'));

function MaquetteIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Pedestal escalonado de dos niveles */}
      <path d="M3 20h18v-2.5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1V20Z" />
      <path d="M6 16.5v-2a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v2" />
      {/* Sólido (cono) sobre el pedestal y eje */}
      <path d="M12 4.5 8.5 13.5h7L12 4.5Z" />
      <path d="M12 3v1.5" />
      {/* Flecha curva de rotación */}
      <path d="M6.8 8.2a6.5 2.4 0 1 0 10.4 0" />
      <path d="m16.2 6.8 1.4 1.4-1.8.8" />
    </svg>
  );
}

const modes = [
  { id: 'analytic', title: 'Simulador Analítico 3D', icon: ChartNoAxesCombined, status: 'Interactivo',
    description: 'Grafica funciones personalizadas, define intervalos y calcula volúmenes por discos, arandelas o capas.',
    action: 'Abrir simulador', color: 'bg-blue-100 text-blue-700' },
  { id: 'maquette', title: 'Proyección Maqueta Física', icon: MaquetteIcon, status: 'Gemelo 3D',
    description: 'Explora en 3D el material manipulativo real, activa los motores de revolución y analiza la geometría de esfera, cono y cilindro.',
    action: 'Proyectar maqueta', color: 'bg-amber-50 text-amber-600' },
];

export default function SimulationModes({ mode, onChange }) {
  if (!mode) return (
    <div className="h-full overflow-y-auto">
      <section className="mx-auto flex min-h-full max-w-6xl flex-col justify-center gap-6 px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-blue-700 sm:text-4xl">Simulador</h1>
        <div className="grid gap-4 md:grid-cols-2">
          {modes.map(({ id, title, icon: Icon, description, status, color, action }) => (
            <button key={id} onClick={() => onChange(id)}
              className="group flex flex-col gap-4 rounded-3xl border border-blue-100 bg-white p-5 text-left shadow-sm enabled:cursor-pointer enabled:hover:border-blue-400 enabled:hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-600 disabled:bg-slate-50 sm:p-7">
              <span className="flex w-full items-center justify-between gap-2">
                <span className={'rounded-xl p-3 ' + color}><Icon aria-hidden size={28} /></span>
                <span className="text-xs font-semibold text-slate-600">{status}</span>
              </span>
              <span className="text-xl font-bold tracking-tight text-blue-950">{title}</span>
              <span className="mb-2 text-sm leading-relaxed text-slate-600">{description}</span>
              <span className="mt-auto flex items-center gap-2 font-semibold text-blue-700 group-disabled:text-slate-500">
                {action} <ArrowRight aria-hidden size={17} />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  return <Workspace mode={mode} onChange={onChange}/>;
}

const views = [
  { id: 'analytic', title: 'Simulador Analítico', short: 'Analítico', icon: ChartNoAxesCombined, component: SimulatorView },
  { id: 'maquette', title: 'Proyección Material (3D)', short: 'Material 3D', icon: MaquetteIcon, component: MaquetteView },
];

function Workspace({ mode, onChange }) {
  const [visited, setVisited] = useState([mode]);
  const [resets, setResets] = useState({ analytic: 0, maquette: 0 });
  const current = views.find(view => view.id === mode);

  function select(id) {
    if (!visited.includes(id)) setVisited(previous => [...previous, id]);
    onChange(id);
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-50/50">
      <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-1 border-b border-slate-200/80 bg-white/90 px-2 py-1 text-xs font-semibold text-slate-600 sm:px-4">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Volver a modos de simulación" onClick={() => onChange(null)}
            className="flex size-11 cursor-pointer items-center justify-center gap-1 rounded-lg hover:bg-blue-50 hover:text-blue-700 sm:h-8 sm:w-auto sm:px-2">
            <ArrowLeft size={16}/><span className="hidden sm:inline">Volver</span>
          </button>
          <span className="hidden border-l border-slate-200 pl-4 text-sm font-bold text-slate-800 lg:inline">Simulador</span>
        </div>
        <div role="group" aria-label="Modo de simulación" className="flex gap-0.5 rounded-full border border-slate-200 bg-slate-100/90 p-0.5 shadow-inner">
          {views.map(({ id, icon: Icon, title, short }) => (
            <button key={id} aria-label={title} aria-pressed={mode === id} onClick={() => select(id)}
              className="flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-full border border-transparent px-2 text-[11px] transition-colors hover:bg-white aria-pressed:border-blue-200 aria-pressed:bg-[#eff6ff] aria-pressed:font-bold aria-pressed:text-[#0f35d6] aria-pressed:shadow-sm sm:gap-2 sm:px-4 sm:text-xs">
              <Icon className="hidden min-[360px]:block" size={16}/>
              <span className="hidden md:inline">{title}</span><span className="md:hidden">{short}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-end gap-3">
          <span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-[11px] lg:inline">Modo: {current.short}</span>
          <button title="Restablecer el modo activo" aria-label="Restablecer" onClick={() => setResets(previous => ({ ...previous, [mode]: previous[mode] + 1 }))}
            className="flex size-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:border-blue-300 hover:text-blue-700 sm:h-8 sm:w-auto sm:px-3">
            <RotateCcw size={15}/><span className="hidden sm:inline">Restablecer</span>
          </button>
        </div>
      </header>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {views.map(({ id, component: View }) => visited.includes(id) && (
          <div key={id} inert={mode !== id} className={'absolute inset-0 ' + (mode !== id ? 'invisible pointer-events-none' : '')}>
            <Suspense fallback={<p role="status" className="p-4">Cargando simulador…</p>}>
              <View key={resets[id]} isActive={mode === id}/>
            </Suspense>
          </div>
        ))}
      </div>
    </div>
  );
}
