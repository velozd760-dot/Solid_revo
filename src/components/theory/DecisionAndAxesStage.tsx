import { useId, useState } from 'react';
import type { Approach } from './TheoryLayout';
import MathText from './TheoryMath';

type Axis = 'horizontal' | 'vertical';
type Form = 'y-of-x' | 'x-of-y';

const rows = [
  {
    id: 'disks', title: 'Discos', orientation: 'Perpendicular', formula: String.raw`dV=\pi R^2\,ds`,
    geometry: 'Disco macizo de radio exterior R.',
    criterion: 'El corte toca el eje. Es práctico si las curvas ya están expresadas en la variable que recorre el eje.',
  },
  {
    id: 'washers', title: 'Arandelas', orientation: 'Perpendicular', formula: String.raw`dV=\pi(R^2-r^2)\,ds`,
    geometry: 'Anillo entre un radio exterior R y uno interior r.',
    criterion: 'El corte queda separado del eje. Se trabaja con las distancias a ambas fronteras, ordenadas de mayor a menor.',
  },
  {
    id: 'shells', title: 'Casquillos cilíndricos', orientation: 'Paralelo', formula: String.raw`dV=2\pi\rho H\,dt`,
    geometry: 'Capa cilíndrica de radio ρ, altura H y grosor dt.',
    criterion: 'Las tiras paralelas ya tienen su longitud en la variable disponible. Puede evitar invertir funciones o dividir la región en ramas.',
  },
] as const;

function shiftedFormula(axis: Axis, perpendicular: boolean, gap: boolean) {
  if (perpendicular) {
    const variable = axis === 'horizontal' ? 'x' : 'y';
    const integrand = gap ? 'R(' + variable + ')^2-r(' + variable + ')^2' : 'R(' + variable + ')^2';
    return String.raw`V=\pi\int_a^b\bigl(` + integrand + String.raw`\bigr)\,d` + variable;
  }
  return axis === 'vertical'
    ? String.raw`V=2\pi\int_a^b |x-h|\,H(x)\,dx`
    : String.raw`V=2\pi\int_a^b |y-k|\,H(y)\,dy`;
}

function ShiftedAxisLab({ approach }: { approach: Approach }) {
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
    <section className='theory-card theory-lab grid min-w-0 gap-5 p-4 sm:p-6 lg:grid-cols-2' aria-labelledby={id + '-heading'}>
      <div className='min-w-0 space-y-3'>
        <h3 id={id + '-heading'} className='text-xl font-bold'>Laboratorio de ejes desplazados</h3>
        <p className='text-sm text-slate-600'>Mueve el eje dorado. La flecha mide la distancia vertical a la curva en <MathText tex='x=1' />.</p>
        <figure className='theory-method-figure'>
          <svg className='mx-auto block w-full max-w-[430px]' viewBox='0 0 380 232' role='img' aria-label={'Curva, eje y = ' + decimal.format(shift) + ' y distancia del eje a la curva en x = 1'}>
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
          <figcaption>Curva azul, eje dorado y radio en gris pizarra.</figcaption>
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
          {!below && !above && <p className='text-sm text-slate-600'>Divide en los puntos donde <MathText tex='x^2+1=k' /> si necesitas quitar el valor absoluto. Esta flecha mide la distancia a una curva. Para calcular un volumen, revisa también qué parte de la región ocupa el corte.</p>}
        </div>
        {approach !== 'intuition' && (
          <article className='theory-card theory-formal space-y-2 p-4'>
            <h4 className='font-bold'>Definición formal</h4>
            <MathText block tex='d_{\mathrm{hor}}(x,y)=|y-k|,\qquad d_{\mathrm{ver}}(x,y)=|x-h|' />
            <p>El valor absoluto equivale a restar la coordenada menor de la mayor. Si un corte conectado cruza el eje, su radio exterior llega hasta el extremo más alejado y su radio interior es cero.</p>
          </article>
        )}
        {approach !== 'formal' && (
          <article className='theory-card theory-intuition space-y-2 p-4'>
            <h4 className='font-bold'>Una regla que mide distancias</h4>
            <p>Mide desde el eje hasta la curva con una regla perpendicular al eje. Si giras alrededor de una línea vertical, la regla queda horizontal. Al tocar la curva, la distancia es cero.</p>
          </article>
        )}
      </div>
    </section>
  );
}

export default function DecisionAndAxesStage({ approach }: { approach: Approach }) {
  const id = useId();
  const [axis, setAxis] = useState<Axis | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [gap, setGap] = useState(false);
  const ready = axis !== null && form !== null;
  const perpendicular = (axis === 'horizontal') === (form === 'y-of-x');
  const recommendation = !ready ? null : perpendicular ? (gap ? 'washers' : 'disks') : 'shells';
  const variable = form === 'y-of-x' ? 'dx' : 'dy';

  return (
    <div className='space-y-5'>
      <section className='theory-card border-amber-200 p-4 sm:p-6' aria-labelledby={id + '-decision'}>
        <h3 id={id + '-decision'} className='mb-4 text-xl font-bold'>Elige el corte en dos pasos</h3>
        <div className='grid gap-4 md:grid-cols-2'>
          <fieldset>
            <legend className='mb-2 text-sm font-medium'>1. ¿Alrededor de qué eje gira la región?</legend>
            <div className='theory-segments theory-pills'>
              {([{ key: 'horizontal', label: 'Horizontal', tex: 'y=k' }, { key: 'vertical', label: 'Vertical', tex: 'x=h' }] as const).map((option) => (
                <label key={option.key}>
                  <input type='radio' name={id + '-axis'} value={option.key} checked={axis === option.key} onChange={() => setAxis(option.key)} />
                  <span>{option.label} <MathText tex={option.tex} /></span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className='mb-2 text-sm font-medium'>2. ¿Cómo está expresada tu función fácilmente?</legend>
            <div className='theory-segments theory-pills'>
              {([{ key: 'y-of-x', tex: 'y=f(x)' }, { key: 'x-of-y', tex: 'x=g(y)' }] as const).map((option) => (
                <label key={option.key}>
                  <input type='radio' name={id + '-form'} value={option.key} checked={form === option.key} onChange={() => setForm(option.key)} />
                  <span><MathText tex={option.tex} /></span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        {ready && (
          <div className='mt-4 space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4'>
            {perpendicular && (
              <label className='inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm'>
                <input type='checkbox' className='size-4 accent-amber-400' checked={gap} onChange={(event) => setGap(event.currentTarget.checked)} />
                El corte deja un hueco respecto al eje
              </label>
            )}
            <div aria-live='polite'>
              <p className='font-bold text-amber-800'>Método recomendado · {rows.find(({ id: key }) => key === recommendation)?.title}</p>
              <MathText block tex={shiftedFormula(axis, perpendicular, gap)} />
              <p className='text-sm leading-relaxed text-slate-700'>
                El rectángulo de ancho <MathText tex={variable} /> es {perpendicular ? 'perpendicular' : 'paralelo'} al eje <MathText tex={axis === 'horizontal' ? 'y=k' : 'x=h'} />.
                {perpendicular
                  ? (gap ? ' La sección tiene un hueco, así que restas las áreas de dos círculos.' : ' Si el corte toca el eje, la sección es un disco.')
                  : ' La longitud de la tira se lee directamente de las fronteras, sin despejar la función.'}
              </p>
              <p className='mt-2 text-xs leading-relaxed text-slate-600'>
                {perpendicular
                  ? 'Usa a y b en la variable del diferencial. R y r son la mayor y la menor distancia al eje dentro de un corte conectado. Si el hueco aparece solo en parte del intervalo, separa los tramos.'
                  : 'H es la longitud de la tira y a, b son límites en la variable del diferencial. Esta fórmula supone tiras a un lado del eje. Si la región lo cruza, comprueba que los casquillos al mismo radio no se cuenten dos veces.'}
              </p>
            </div>
          </div>
        )}
      </section>

      <section className='theory-card border-amber-200 p-4 sm:p-6' aria-labelledby={id + '-table-title'}>
        <h3 id={id + '-table-title'} className='mb-3 text-xl font-bold'>Comparación de métodos</h3>
        <div className='theory-table-wrap' tabIndex={0} role='region' aria-label='Tabla de métodos de integración'>
          <table className='theory-decision-table'>
            <thead><tr><th scope='col'>Método y orientación</th><th scope='col'>Elemento diferencial</th><th scope='col'>Variable de integración</th><th scope='col'>Cuándo conviene</th></tr></thead>
            <tbody>
              {rows.map(({ id: key, title, orientation, formula, geometry, criterion }) => (
                <tr key={key} data-recommended={key === recommendation}>
                  <th scope='row'><span className='block font-bold'>{title}</span>{orientation}{' '}<MathText tex={key === 'shells' ? String.raw`\parallel` : String.raw`\perp`} /> al eje</th>
                  <td><MathText tex={formula} /><span className='mt-1 block'>{geometry}</span></td>
                  <td><span className='block'>Eje <MathText tex='X' /> con <MathText tex={key === 'shells' ? 'dy' : 'dx'} /></span><span className='block'>Eje <MathText tex='Y' /> con <MathText tex={key === 'shells' ? 'dx' : 'dy'} /></span></td>
                  <td>{criterion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className='mt-3 text-sm leading-relaxed text-slate-600'>
          Por ejemplo, al girar sobre <MathText tex='Y' /> una región bajo <MathText tex='y=\sin(x^2)' /> o <MathText tex='y=x-x^3' /> en <MathText tex='[0,1]' />, los casquillos usan el perfil original. Para discos o arandelas habría que despejar <MathText tex='x' /> y, en la cúbica, separar ramas según la altura.
        </p>
      </section>

      <ShiftedAxisLab approach={approach} />
    </div>
  );
}
