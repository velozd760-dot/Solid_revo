import { useEffect, useId, useState } from 'react';
import { Pause, Play } from 'lucide-react';


type Point = [number, number];
const fullTurn = 2 * Math.PI;
function makeProfile(shape: number) {
  const profile = Array.from({length:25}, (_,i): Point => {
    const x = i / 6;
    return [x, shape === 0 ? 2 : shape === 1 ? x/2 : Math.sqrt(x*(4-x))];
  });
  const reversedProfile = profile.slice().reverse();
  const region: Point[] = [[0,0],[4,0],...reversedProfile];
  const ends: Point[][] = [0,24].filter(i=>profile[i][1]>0).map(i=>[[profile[i][0],0],profile[i]]);
  return {profile,reversedProfile,region,ends};
}
const profiles = [0,1,2].map(makeProfile);

function project([x,y]: Point, angle: number) {
  const z = y*Math.sin(angle);
  return [162+39*x-22.5*z,135+7.5*x+13*z-42.4*y*Math.cos(angle)].map(v=>v.toFixed(1)).join(',');
}

function SweepDiagram({ shape, angle }: { shape: number; angle: number }) {
  const {profile,reversedProfile,region,ends} = profiles[shape];
  const pattern = useId();
  const steps = Math.ceil(angle / (fullTurn / 40));
  const angles = Array.from({ length: steps + 1 }, (_, index) => angle * index / Math.max(steps, 1));
  const section = (shape: Point[], turn: number) => shape.map((p) => project(p, turn)).join(' ');
  const ring = (p: Point) => angles.map((turn) => project(p, turn)).join(' ');
  const axisLine: Point[] = [[-2.5,0],[6.5,0]];

  return (
    <div className='flex flex-1 items-center justify-center min-h-[320px] w-full'>
      <svg viewBox="0 0 480 300" role='img'
        aria-label='Proyección del perfil generador y del sólido barrido alrededor del eje seleccionado'
        className='block w-full h-full min-h-[300px] max-h-[420px]'>
      <defs>
        <pattern id={pattern} width='24' height='24' patternUnits='userSpaceOnUse'>
          <path d='M24 0H0V24' fill='none' stroke='var(--theory-svg-grid)' strokeOpacity='.18' />
        </pattern>
      </defs>
      <rect width="480" height="300" rx='16' fill={'url(#' + pattern + ')'} />
      <polygon points={section(region, 0)} fill='var(--theory-svg-surface)' fillOpacity='.10' stroke='var(--theory-svg-line)' strokeOpacity='.6' strokeDasharray='4 4' />
      {steps > 0 && (
        <>
          <g fill='var(--theory-svg-surface)' fillOpacity='.065'>
            {angles.slice(1).map((turn, index) => (
              <g key={index}>
                <polygon points={section(profile, angles[index]) + ' ' + section(reversedProfile, turn)} />
                {ends.map((edge,i)=><polygon key={i} points={section(edge,angles[index])+' '+section(edge.slice().reverse(),turn)}/>)} 
              </g>
            ))}
          </g>
          <g fill='none' stroke='var(--theory-svg-line)' strokeWidth='.9' strokeOpacity='.55'>
            {profile.filter((_, index) => index % 4 === 0).map((point, index) => <polyline key={index} points={ring(point)} />)}
            {angles.filter((_, index) => index % 4 === 0).map((turn) => <polyline key={turn} points={section(profile, turn)} />)}
          </g>
        </>
      )}
      <polygon points={section(region, angle)} fill='var(--theory-svg-gold)' fillOpacity='.25' stroke='var(--theory-svg-gold)' strokeWidth='1.5' />
      <polyline points={section(axisLine, 0)} fill='none' stroke='var(--theory-svg-axis)' strokeWidth='1.2' strokeDasharray='5 5' />
    </svg>
    </div>
  );
}

export default function RevolutionSweep({ shape }: { shape: number }) {
  const [degrees, setDegrees] = useState(220);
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

  return <>
    <SweepDiagram shape={shape} angle={radians}/>
    <div className="flex items-center gap-3">
      <button aria-label={isPlaying?'Pausar':'Girar'} className="rounded-xl bg-[#FACC15] p-3 text-blue-950" onClick={togglePlayback}>
        {isPlaying?<Pause size={17}/>:<Play size={17}/>}
      </button>
      <input aria-label="Ángulo de giro" type="range" min="0" max="360" value={Math.round(degrees)}
        onChange={e=>{setPlaying(false);setDegrees(e.target.valueAsNumber)}}/>
      <output className="w-14 shrink-0 text-right font-bold tabular-nums text-blue-800">{Math.round(degrees)}°</output>
    </div>
    <p className="text-center">El perfil dorado ha barrido el <b>{Math.round(fraction*100)} %</b> del volumen.</p>
  </>;
}
