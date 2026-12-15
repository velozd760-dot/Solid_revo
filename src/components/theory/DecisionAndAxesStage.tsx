import { useId, useState } from 'react';
import MathText from './TheoryMath';

function ShiftedAxisLab() {
  const id = useId();
  const [shift, setShift] = useState(0);
  const plotY = (value: number) => 190 - 22 * (value + 3);
  const below = shift <= 1;
  const above = shift >= 3.25;
  const sample = 2;
  const axisY = plotY(shift);
  const pointY = plotY(sample);
  const decimal = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 2 });
  const signedTex = shift < 0 ? '(' + shift.toFixed(2) + ')' : shift.toFixed(2);
  const sampleExpression = shift > sample ? signedTex + '-2' : '2-' + signedTex;

  return (
    <section className='theory-card' aria-labelledby={id + '-heading'}>
      <div className='min-w-0 space-y-3'>
        <h3 id={id + '-heading'} className='text-xl font-bold'>Laboratorio de ejes desplazados</h3>
        <p className='text-sm text-slate-600'>Mueve el eje dorado. La flecha mide la distancia vertical a la curva en <MathText tex='x=1' />.</p>
        <figure className='theory-method-figure'>
          <svg className='mx-auto block w-full max-w-[370px]' viewBox='0 0 380 232' role='img' aria-label={'Curva, eje y = ' + decimal.format(shift) + ' y distancia del eje a la curva en x = 1'}>
            <defs>
              <marker id={id + '-arrow'} viewBox='0 0 8 8' refX='7' refY='4' markerWidth='5' markerHeight='5' orient='auto-start-reverse'>
                <path d='M0 0 8 4 0 8Z' fill='var(--theory-svg-axis)' />
              </marker>
            </defs>
            <path d={'M31 ' + plotY(0) + 'H349 M190 11V204'} fill='none' stroke='var(--theory-svg-axis)' />
            <path d={'M55 ' + plotY(3.25) + 'Q190 ' + plotY(-1.25) + ' 325 ' + plotY(3.25)} fill='none' stroke='var(--theory-svg-line)' strokeWidth='2.5' />
            <path d={'M25 ' + axisY + 'H354'} stroke='var(--theory-svg-gold)' strokeDasharray='6 4' strokeWidth='2' />
            <path d={'M280 ' + pointY + 'V207'} stroke='var(--theory-svg-line)' strokeDasharray='3 5' strokeOpacity='.45' />
            {shift !== sample && <path d={'M280 ' + axisY + 'V' + pointY} stroke='var(--theory-svg-axis)' strokeWidth='2' markerStart={'url(#' + id + '-arrow)'} markerEnd={'url(#' + id + '-arrow)'} />}
            <circle cx='280' cy={pointY} r='3.5' fill='var(--theory-svg-axis)' />
            <g fontSize='12' fill='var(--theory-svg-axis)'>
              <text x='30' y='219'>−1,5</text><text x='185' y='219'>0</text><text x='276' y='219'>1</text><text x='316' y='219'>1,5</text>
              <text x='355' y={plotY(0) + 4}>x</text><text x='198' y='15'>y</text>
              <text x='31' y={axisY - 6} fill='var(--theory-svg-gold)'>k = {decimal.format(shift)}</text>
            </g>
          </svg>
          <figcaption>Curva <MathText tex="f(x)=x^2+1"/> y eje dorado.</figcaption>
        </figure>
        <label className='grid gap-1 text-sm' htmlFor={id + '-shift'}>
          <span>Posición del eje <MathText tex='y=k' /> <output className='ml-2 font-bold text-amber-800' htmlFor={id + '-shift'}>{decimal.format(shift)}</output></span>
          <input id={id + '-shift'} className='theory-range' type='range' min='-3' max='5' step='.25' value={shift}
            onChange={(event) => setShift(event.currentTarget.valueAsNumber)} />
        </label>
      </div>
      <div className='min-w-0 space-y-3'>
        <div className='rounded-xl border border-amber-300 bg-amber-50/70 p-4'>
          <h4 className='font-bold'>{below ? 'Eje por debajo de la curva' : above ? 'Eje por encima de la curva' : 'El eje cruza la curva'}</h4>
          <MathText block tex={below ? 'R(x)=(x^2+1)-k' : above ? 'R(x)=k-(x^2+1)' : 'R(x)=\\left|(x^2+1)-k\\right|'} />
          <MathText block tex={'R(1)=' + sampleExpression + '=' + Math.abs(sample - shift).toFixed(2)} />
        </div>
      </div>
    </section>
  );
}

export default function DecisionAndAxesStage(){
  const [gap,setGap]=useState(false);
  const [vertical,setVertical]=useState(false);
  return <div className="theory-pair">
    <ShiftedAxisLab/>
    <section className="theory-card">
      <h2>Elige el corte más sencillo</h2>
      <p>Para este ejemplo giramos alrededor de un eje horizontal. Supón que la región queda a un solo lado del eje.</p>
      <h3>1. ¿La región toca el eje en cada corte perpendicular?</h3>
      <div className="flex flex-wrap gap-2">
        <button className="theory-choice" aria-pressed={!gap} onClick={()=>setGap(false)}>Sí, llega al eje</button>
        <button className="theory-choice" aria-pressed={gap} onClick={()=>setGap(true)}>No, deja un hueco</button>
      </div>
      <h3>2. ¿Qué variable es más fácil despejar?</h3>
      <div className="flex gap-2">{['y=f(x)','x=g(y)'].map((tex,i)=>
        <button key={tex} className="theory-choice" aria-pressed={vertical===!!i} onClick={()=>setVertical(!!i)}><MathText tex={tex}/></button>)}</div>
      <div className="theory-highlight" aria-live="polite">
        <h3>{vertical?'Capas cilíndricas':gap?'Arandelas':'Discos'}</h3>
        {vertical?<>Usa tiras horizontales paralelas al eje. Multiplica circunferencia por longitud de la tira y espesor. {gap?'El radio mínimo es positivo.':'El radio mínimo es cero.'}</>:<>Usa tiras verticales perpendiculares al eje. {gap?'Resta el área del hueco.':'El radio interior es cero.'}</>}
        <MathText block tex={vertical?'dV=2\\pi |y-k|\\,L(y)\\,dy':gap?'dV=\\pi(R^2-r^2)\\,dx':'dV=\\pi R^2\\,dx'}/>
      </div>
      <h3>Regla de oro · El radio es una distancia</h3>
      <table className="w-full text-left text-xs"><tbody>
        <tr className="border-b border-slate-200"><th className="py-3">Arriba menos abajo</th><td><MathText tex="R=|f(x)-k|"/></td></tr>
        <tr><th className="py-3">Derecha menos izquierda</th><td><MathText tex="R=|g(y)-h|"/></td></tr>
      </tbody></table>
      <details><summary>¿Y si cambia el eje?</summary>Con un eje vertical, las tiras verticales generan capas y las horizontales generan discos o arandelas. Si el eje atraviesa la región, revisa cada tramo para no contar dos veces el mismo volumen.</details>
    </section>
  </div>;
}
