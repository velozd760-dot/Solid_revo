import { useEffect, useId, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import TheoryMath from './TheoryMath';

type Axis = 'x' | 'y';
type Point = [number, number];

const fullTurn = 2 * Math.PI;
const profile = Array.from({ length: 25 }, (_, index): Point => {
  const t = index / 24;
  return [4 * t * t, 2 * t + 0.5];
});
const reversedProfile = profile.slice().reverse();
const region: Point[] = [[0, 0], [4, 0], ...reversedProfile];
const outerEdge: Point[] = [[4, 0], [4, 2.5]];
const reversedOuterEdge = outerEdge.slice().reverse();
const totals = { x: 43 * Math.PI / 3, y: 168 * Math.PI / 5 };
const formulas = {
  x: String.raw`V_{X,\text{total}}=\pi\int_0^4(\sqrt{x}+\tfrac12)^2\,dx=\tfrac{43\pi}{3}`,
  y: String.raw`V_{Y,\text{total}}=2\pi\int_0^4 x(\sqrt{x}+\tfrac12)\,dx=\tfrac{168\pi}{5}`,
};
const format = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 3 });
const svgWidth = 480;
const svgHeight = 300;

function project([x, y]: Point, angle: number, axis: Axis) {
  const radius = axis === 'x' ? y : x;
  const horizontal = axis === 'x' ? x : radius * Math.cos(angle);
  const vertical = axis === 'y' ? y : radius * Math.cos(angle);
  const depth = radius * Math.sin(angle);
  const offset = axis === 'x' ? 124 : 240;
  return [
    offset + 38 * (0.91 * horizontal - 0.62 * depth),
    153 + 36 * (0.29 * horizontal + 0.36 * depth - vertical),
  ].map((coordinate) => coordinate.toFixed(1)).join(',');
}

function SweepDiagram({ axis, angle }: { axis: Axis; angle: number }) {
  const pattern = useId();
  const steps = Math.ceil(angle / (fullTurn / 40));
  const angles = Array.from({ length: steps + 1 }, (_, index) => angle * index / Math.max(steps, 1));
  const section = (shape: Point[], turn: number) => shape.map((p) => project(p, turn, axis)).join(' ');
  const ring = (p: Point) => angles.map((turn) => project(p, turn, axis)).join(' ');
  const axisLine: Point[] = axis === 'x' ? [[-1.8, 0], [6.6, 0]] : [[0, -2.5], [0, 3.5]];
  const complete = angle >= fullTurn;
  return (
    <svg viewBox={'0 0 ' + svgWidth + ' ' + svgHeight} role='img'
      aria-label='Proyección del perfil generador y del sólido barrido alrededor del eje seleccionado'
      className='block h-auto w-full'>
      <defs>
        <pattern id={pattern} width='24' height='24' patternUnits='userSpaceOnUse'>
          <path d='M24 0H0V24' fill='none' stroke='var(--theory-svg-grid)' strokeOpacity='.18' />
        </pattern>
      </defs>
      <rect width={svgWidth} height={svgHeight} rx='16' fill={'url(#' + pattern + ')'} />
      <polygon points={section(region, 0)} fill='var(--theory-svg-surface)' fillOpacity='.10' stroke='var(--theory-svg-line)' strokeOpacity='.6' strokeDasharray='4 4' />
      {steps > 0 && (
        <>
          <g fill='var(--theory-svg-surface)' fillOpacity='.065'>
            {angles.slice(1).map((turn, index) => (
              <g key={index}>
                <polygon points={section(profile, angles[index]) + ' ' + section(reversedProfile, turn)} />
                <polygon points={section(outerEdge, angles[index]) + ' ' + section(reversedOuterEdge, turn)} />
              </g>
            ))}
          </g>
          <g fill='none' stroke='var(--theory-svg-line)' strokeWidth='.9' strokeOpacity='.55'>
            {profile.filter((_, index) => index % 4 === 0).map((point, index) => <polyline key={index} points={ring(point)} />)}
            {angles.filter((_, index) => index % 4 === 0).map((turn) => <polyline key={turn} points={section(profile, turn)} />)}
            {axis === 'y' && <polyline points={ring([4, 0])} />}
          </g>
        </>
      )}
      {!complete && <polygon points={section(region, angle)} fill='var(--theory-svg-gold)' fillOpacity='.25' stroke='var(--theory-svg-gold)' strokeWidth='1.5' />}
      <polyline points={section(axisLine, 0)} fill='none' stroke='var(--theory-svg-axis)' strokeWidth='1.2' strokeDasharray='5 5' />
    </svg>
  );
}

export default function RevolutionSweep() {
  const id = useId();
  const [axis, setAxis] = useState<Axis>('x');
  const [degrees, setDegrees] = useState(0);
  const [playing, setPlaying] = useState(false);
  const isPlaying = playing && degrees < 360;
  const fraction = degrees / 360;
  const radians = fraction * fullTurn;

  useEffect(() => {
    if (!isPlaying) return;
    let frame: number;
    let previous: number | undefined;
    function tick(now: number) {
      const elapsed = previous === undefined ? 0 : Math.min(now - previous, 50);
      previous = now;
      setDegrees((current) => Math.min(360, current + elapsed * 0.09));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  function togglePlayback() {
    if (isPlaying) {
      setPlaying(false);
    } else {
      if (degrees === 360) setDegrees(0);
      setPlaying(true);
    }
  }

  return (
    <section className='theory-card theory-lab grid min-w-0 gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]' aria-labelledby={id + '-title'}>
      <figure className='theory-method-figure min-w-0 self-center'>
        <SweepDiagram axis={axis} angle={radians} />
        <figcaption className='mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700'>
          <span className='text-blue-900'>Azul · superficie barrida</span>
          <span className='text-amber-800'>Ámbar · región en el frente del giro parcial</span>
          <span>Trazo pizarra discontinuo · eje de giro</span>
        </figcaption>
      </figure>
      <div className='min-w-0 space-y-4'>
        <div>
          <h3 id={id + '-title'} className='text-xl font-bold'>Explora el barrido</h3>
          <p className='mt-1 text-sm text-slate-600'>Perfil de ejemplo <TheoryMath tex='f(x)=\sqrt{x}+\tfrac12,\quad x\in[0,4]' /></p>
        </div>
        <fieldset>
          <legend className='mb-1.5 text-sm text-slate-600'>Eje de giro</legend>
          <div className='theory-segments'>
            {(['x', 'y'] as const).map((value) => (
              <label key={value}>
                <input type='radio' name={id + '-axis'} checked={axis === value} onChange={() => setAxis(value)} />
                <span><TheoryMath tex={value === 'x' ? String.raw`X\;(y=0)` : String.raw`Y\;(x=0)`} /></span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className='grid grid-cols-[1fr_auto] items-end gap-3'>
          <label className='grid gap-1 text-sm' htmlFor={id + '-angle'}>
            <span>Ángulo de barrido <TheoryMath tex='\theta' /></span>
            <input id={id + '-angle'} className='theory-range' type='range' min='0' max='360' step='1'
              value={Math.round(degrees)}
              onChange={(event) => { setPlaying(false); setDegrees(event.currentTarget.valueAsNumber); }} />
          </label>
          <button type='button' onClick={togglePlayback} className='theory-action'>
            {isPlaying ? <Pause size={15} aria-hidden='true' /> : <Play size={15} aria-hidden='true' />}
            {isPlaying ? 'Pausar' : 'Reproducir'}
          </button>
        </div>
        <dl className='grid grid-cols-3 gap-2 text-sm tabular-nums'>
          <div className='theory-reading'><dt>Ángulo</dt><dd>{format.format(Math.round(degrees))}°</dd><dd className='text-xs text-slate-600'>{format.format(radians)} rad</dd></div>
          <div className='theory-reading'><dt>Fracción</dt><dd>{format.format(fraction * 100)} %</dd></div>
          <div className='theory-reading'><dt>Volumen</dt><dd className='text-amber-800'>{format.format(fraction * totals[axis])} <TheoryMath tex='\mathrm{u}^3' /></dd></div>
        </dl>
        <div className='text-sm text-slate-600'>
          <TheoryMath block tex='V(\theta)=\dfrac{\theta}{2\pi}\,V_{\text{total}}' />
          <p>La proporción angular es válida aquí porque la región queda de un lado de cada eje. El ángulo de la fórmula está en radianes.</p>
          <TheoryMath block tex={formulas[axis]} />
        </div>
      </div>
    </section>
  );
}
