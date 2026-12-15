import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { Power } from 'lucide-react';
import KatexBlock from '../components/KatexBlock';
import RevolutionMaquette from '../components/RevolutionMaquette';
import { stations } from '../components/maquetteStations';

const decimal = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 2 });
const figure = ['Semicírculo', 'Triángulo rectángulo', 'Rectángulo'];

function Analytics({ index, radius: r, height: h }) {
  const station = stations[index];
  const sphere = index === 0;
  const cone = index === 1;
  const slant = Math.hypot(r, h);
  const square = r*r + h*h;
  const root = Number.isInteger(slant) ? String(slant) : '\\sqrt{' + square + '}';
  const volumeFactor = sphere ? 4*r**3 : r*r*h;
  const divisor = index === 2 ? 1 : 3;
  const exactVolume = volumeFactor % divisor === 0
    ? volumeFactor / divisor + '\\pi' : '\\frac{' + volumeFactor + '\\pi}{3}';
  const area = sphere ? 4*r*r : cone ? r*(r+slant) : 2*r*(r+h);
  const exactArea = cone && !Number.isInteger(slant) ? r+'\\pi('+r+'+'+root+')' : area+'\\pi';
  const results = [
    ['Volumen', 'V=' + station.volume, exactVolume, volumeFactor*Math.PI/divisor, 3],
    ['Área total', ['A=4\\pi R^2','A=\\pi R(R+g)','A=2\\pi R(R+h)'][index], exactArea, area*Math.PI, 2],
  ];
  if (!sphere) results.push(['Generatriz', cone ? 'g=\\sqrt{R^2+h^2}' : 'g=h', cone ? root : h, cone ? slant : h, 1]);
  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-600">{figure[index]} alrededor del eje <KatexBlock display={false} tex="Y"/>.</p>
      <div className="rounded-xl bg-blue-50 p-2 text-blue-950">
        <KatexBlock tex={'x=' + station.radius}/>
        <KatexBlock tex={'V=\\pi\\int_0^{' + h + '}\\left[' + station.radius + '\\right]^2\\,dy'}/>
      </div>
      <dl className="divide-y divide-slate-100 text-sm" aria-live="polite">
        {results.map(([title, formula, exact, value, power]) => (
          <div key={title} className="flex flex-wrap items-center justify-between gap-x-2 py-2">
            <dt className="font-semibold text-slate-600">{title}</dt>
            <dd className="text-blue-900"><KatexBlock display={false} tex={formula}/></dd>
            <dd className="w-full text-right text-blue-700">
              <KatexBlock display={false} tex={exact + (power === 1 && Number.isInteger(value) ? '' : '\\approx ' + decimal.format(value).replace(',', '{,}')) +
                '\\,\\mathrm{cm}' + (power === 1 ? '' : '^' + power)}/>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Slider({ label, symbol, min, max, step = 1, value, update, unit }) {
  return <label className="block text-sm font-medium">
    <span className="flex items-center justify-between">
      <span>{label} <KatexBlock display={false} tex={symbol}/></span>
      <KatexBlock display={false} tex={value + '\\,\\mathrm{' + unit + '}'}/>
    </span>
    <input type="range" aria-label={label} min={min} max={max} step={step} value={value}
      onChange={event => update(Number(event.target.value))} className="block h-7 w-full cursor-pointer accent-blue-700"/>
  </label>;
}

export default function MaquetteView({ isActive = true }) {
  const [running, setRunning] = useState(false);
  const [rpm, setRpm] = useState(90);
  const [camera, setCamera] = useState({ preset: -1 });
  const [dimensions, setDimensions] = useState(() => stations.map(() => ({ radius: 4, height: 8 })));
  const reducedMotion = useReducedMotion();
  const toggle = () => setRunning(active => !active);
  const index = Math.max(0, camera.preset);
  const active = dimensions[index];

  function resize(values) {
    setDimensions(previous => previous.map((item, i) => i === index ? { ...item, ...values } : item));
  }

  return (
    <div className="h-full overflow-y-auto p-2.5">
      <div className="mx-auto grid max-w-[1580px] gap-4 lg:h-full lg:grid-cols-[minmax(0,65fr)_minmax(350px,35fr)]">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Visor interactivo de la maqueta">
          <h1 className="px-5 py-3 text-xl font-bold tracking-tight text-blue-700 sm:text-2xl">Proyección Maqueta Física</h1>
          <div className="h-[330px] bg-slate-50 sm:h-[430px] lg:h-auto lg:min-h-0 lg:flex-1">
            <Canvas shadows="percentage" frameloop={isActive ? 'demand' : 'never'} dpr={[1, 1.5]} camera={{ fov: 39, near: .1, far: 90 }}
              aria-label="Maqueta de sólidos de revolución con interruptor frontal"
              fallback={<p className="p-5">Este dispositivo requiere WebGL para mostrar la maqueta.</p>}>
              <RevolutionMaquette running={running} onToggle={toggle} cameraView={camera}
                dimensions={dimensions} rpm={rpm} reducedMotion={reducedMotion}/>
            </Canvas>
          </div>
          <p className="px-4 py-3 text-xs text-slate-600">Arrastra para orbitar. Usa la rueda o pellizca para acercarte. El interruptor frontal también activa el giro.</p>
        </section>
        <aside className="min-w-0 space-y-3 lg:min-h-0 lg:overflow-y-auto" aria-label="Control y análisis">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <button aria-pressed={running} onClick={toggle} className={'flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold ' +
              (running ? 'bg-[#facc15] text-blue-950' : 'bg-blue-700 text-white hover:bg-blue-800')}>
              <Power size={18}/> {running ? 'Detener Giro' : 'Animar Giro de Figuras'}
            </button>
            <Slider label="Velocidad angular" symbol="\omega" min={10} max={240} step={5} value={rpm} update={setRpm} unit="RPM"/>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {['Vista Completa', ...stations.map(item => item.name)].map((label, i) =>
                <button key={label} aria-pressed={camera.preset === i-1} onClick={() => setCamera({ preset: i-1 })}
                  className="min-h-10 cursor-pointer rounded-lg border border-slate-200 px-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 aria-pressed:border-amber-400 aria-pressed:bg-amber-100">{label}</button>)}
            </div>
            {reducedMotion && <p className="text-xs">Movimiento reducido activo. El giro muestra la envolvente completa.</p>}
          </div>
          <article className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-bold text-blue-800">{stations[index].name}</h2>
            <Slider label="Radio" symbol="R" min={2} max={5} value={active.radius} unit="cm"
              update={radius => resize(index === 0 ? {radius, height: 2*radius} : {radius})}/>
            {index === 0 ? <KatexBlock tex={'h=2R=' + active.height + '\\,\\mathrm{cm}'}/> :
              <Slider label="Altura" symbol="h" min={4} max={10} value={active.height} unit="cm" update={height => resize({height})}/>}
            <Analytics index={index} {...active}/>
          </article>
        </aside>
      </div>
    </div>
  );
}
