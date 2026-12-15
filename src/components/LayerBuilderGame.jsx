import { useState } from 'react';
import { evaluateLayers, levels, sampling } from '../math/layerChallenges';
import KatexBlock from './KatexBlock';

const format = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 4 });
const number = value => format.format(value);
const plotX = x => 32 + 86 * x;

function Profile({ level, slices, lateral = false }) {
  const baseline = lateral ? 104 : 175;
  const scale = lateral ? 29 : 49;
  const y = radius => baseline - radius * scale;
  const signs = lateral ? [1, -1] : [1];
  const points = Array.from({ length: 101 }, (_, i) => i / 25);
  const curve = (fn, sign) => points.map(x => [plotX(x), y(sign * fn(x))]);
  const title = lateral ? 'Corte lateral del sólido' : 'Región y rectángulos';
  return (
    <figure className="rounded-2xl border border-blue-100 bg-white p-3">
      <figcaption className="text-sm font-bold text-blue-800">{title}</figcaption>
      <svg viewBox="0 0 408 210" className="mx-auto block w-full max-w-md lg:max-h-[clamp(135px,calc(50dvh-206px),230px)]" role="img"
        aria-label={title + ', ' + slices.length + (level.inner ? ' arandelas' : ' discos')}>
        <g stroke="#e2e8f0">
          {[0,1,2,3,4].map(x => <path key={x} d={'M' + plotX(x) + ' 10V192'}/>)}
          {signs.map(sign => [1,2,3].map(r => <path key={r*sign} d={'M32 ' + y(r*sign) + 'H376'}/>))}
        </g>
        {signs.map(sign => (
          <g key={sign}>
            <polygon points={[...curve(level.outer, sign), ...curve(level.inner || (() => 0), sign).reverse()].join(' ')}
              fill="#dbeafe"/>
            {slices.map(({ left, dx, x, radius, hole }) => (
              <g key={left}>
                <rect x={plotX(left)} y={y(sign === 1 ? radius : -hole)}
                  width={86 * dx} height={scale * (radius - hole)}
                  fill="#60a5fa" fillOpacity=".42" stroke="#2563eb" strokeWidth="1.2"/>
                {!lateral && <circle cx={plotX(x)} cy={y(radius)} r="3.5" fill="#f59e0b" stroke="white"/>}
              </g>
            ))}
            {[level.outer, level.inner].filter(Boolean).map((fn, i) => (
              <polyline key={i} points={curve(fn, sign).join(' ')} stroke="#047857" fill="none"
                strokeWidth="2.2" strokeDasharray={lateral ? '5 3' : undefined}/>
            ))}
          </g>
        ))}
        <path d={'M22 ' + baseline + 'H391 M32 9V190'} stroke="#475569" fill="none"/>
        <g fill="#475569" fontSize="12" textAnchor="middle">
          {[0,1,2,3,4].map(x => <text key={x} x={plotX(x)} y="204">{x}</text>)}
          {[1,2,3].map(r => <text key={r} x="15" y={y(r)+4}>{r}</text>)}
          <text x="398" y={baseline+4}>x</text>
        </g>
      </svg>
    </figure>
  );
}

export default function LayerBuilderGame({ step, onComplete }) {
  const level = levels[step];
  const [count, setCount] = useState(2);
  const [sample, setSample] = useState('Izquierda');
  const [previous, setPrevious] = useState(null);
  const current = evaluateLayers(level, count, sample);
  const difference = previous && previous.error - current.error;
  const direction = current.volume > level.exact ? 'Sobreestimación' : 'Subestimación';
  const recorded = previous?.count === count && previous.sample === sample;

  function submit() {
    setPrevious(current);
    if (current.success) onComplete();
  }

  return (
    <section className="px-3 pb-2 sm:px-6">
      <p className="mb-3 text-sm leading-relaxed text-slate-700">
        <strong>Nivel {step + 1} · {level.title}.</strong> Gira <KatexBlock display={false} tex={level.tex}/> alrededor del eje x en [0, 4].
        {' '}Logra un error de hasta <strong>{number(level.target)} %</strong> con un máximo de {level.budget} rebanadas.
      </p>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          <Profile level={level} slices={current.slices}/>
          <Profile level={level} slices={current.slices} lateral/>
          <p className="text-xs text-slate-600 sm:col-span-2 lg:col-span-1">
            <strong className="text-emerald-700">Verde</strong> · Contorno exacto 
            <strong className="text-blue-700">Azul</strong> · Aproximación 
            <strong className="text-amber-700">Ámbar</strong> · Muestreo
          </p>
        </div>
        <div className="grid min-w-0 gap-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm lg:gap-2 lg:p-3">
          <label className="font-semibold text-blue-950">
            Rebanadas <span className="float-right tabular-nums">{count} de {level.budget}</span>
            <input className="block h-11 w-full cursor-pointer accent-amber-500" type="range"
              min="2" max={level.budget} value={count} onChange={event => setCount(Number(event.target.value))}/>
          </label>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-slate-700">Punto de muestreo</legend>
            <div className="grid grid-cols-3 gap-1">
              {Object.keys(sampling).map(name => (
                <label key={name} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-blue-100 text-center text-xs font-semibold text-blue-800 has-checked:border-amber-400 has-checked:bg-amber-100 has-focus-visible:outline-2 has-focus-visible:outline-blue-600 sm:text-sm">
                  <input type="radio" className="sr-only" name="sample" checked={sample === name}
                    onChange={() => setSample(name)} onKeyDown={event => { if (event.key === 'Enter') setSample(name); }}/>
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
          <dl className="grid grid-cols-2 gap-2 tabular-nums" aria-live="polite">
            {[['Volumen exacto', number(level.exact) + ' u³'], ['Aproximación', number(current.volume) + ' u³'],
              ['Error relativo', number(current.error) + ' %'], ['Meta', '≤ ' + number(level.target) + ' %']].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-blue-50 p-3 lg:py-2">
                <dt className="text-xs text-slate-600">{label}</dt>
                <dd className="font-bold text-blue-900 sm:text-lg">{value}</dd>
              </div>
            ))}
          </dl>
          <p role="status" className={current.success ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-800'}>
            {direction} · {current.success ? 'Dentro de la meta' : 'Fuera de la meta'}
          </p>
          <button className="min-h-11 cursor-pointer rounded-xl bg-blue-600 font-semibold text-white disabled:bg-slate-100 disabled:text-slate-600"
            onClick={submit} disabled={recorded}>
            {recorded ? current.success ? '¡Nivel superado!' : 'Intento guardado' : current.success ? 'Completar nivel' : 'Guardar intento'}
          </button>
          <div className="text-sm leading-relaxed text-slate-600" aria-live="polite">
            {previous ? <>
              <strong>Último intento</strong> · {previous.count} rebanadas · {previous.sample} · {number(previous.error)} % de error.
              {!recorded && <p>{Math.abs(difference) < .00001 ? 'El error se mantiene.' :
                'El error ' + (difference > 0 ? 'bajó ' : 'subió ') + number(Math.abs(difference)) + ' puntos porcentuales.'}</p>}
            </> : 'Guarda un intento y cambia el punto de muestreo para comparar los errores con las mismas rebanadas.'}
          </div>
        </div>
      </div>
    </section>
  );
}
