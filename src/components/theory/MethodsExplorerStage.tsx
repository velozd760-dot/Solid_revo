import { useId, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Approach } from './TheoryLayout';
import TheoryMath from './TheoryMath';
import { DifferentialDiagram, PartitionDiagrams } from './MethodDiagrams';
import { exactVolumes, partition, relativeError } from './methodsModel';
import type { Dimension, Method } from './methodsModel';

const methods = [
  { id: 'disks', tab: 'Discos', title: 'Sección transversal maciza', exact: String.raw`\tfrac{52\pi}{3}` },
  { id: 'washers', tab: 'Arandelas', title: 'Sección transversal hueca', exact: String.raw`13\pi` },
  { id: 'shells', tab: 'Casquillos cilíndricos', title: 'Corte paralelo al eje', exact: String.raw`\tfrac{112\pi}{3}` },
] as const;

type FormulaPart = { dimension: Dimension; tex: string; label: string; operator?: string };
const formulas: Record<Method, FormulaPart[]> = {
  disks: [
    { dimension: 'radius', tex: String.raw`\pi R(x)^2`, label: 'Radio exterior y área del disco' },
    { dimension: 'thickness', tex: 'dx', label: 'Espesor en la dirección del eje', operator: String.raw`\cdot` },
  ],
  washers: [
    { dimension: 'radius', tex: String.raw`\pi R(x)^2`, label: 'Radio exterior y área del círculo exterior' },
    { dimension: 'inner', tex: String.raw`\pi r(x)^2`, label: 'Radio interior y área del hueco', operator: '-' },
    { dimension: 'thickness', tex: 'dx', label: 'Espesor en la dirección del eje', operator: String.raw`\cdot` },
  ],
  shells: [
    { dimension: 'circumference', tex: String.raw`2\pi x`, label: 'Largo de la lámina, igual a la circunferencia' },
    { dimension: 'height', tex: 'f(x)', label: 'Alto de la lámina', operator: String.raw`\cdot` },
    { dimension: 'thickness', tex: 'dx', label: 'Grosor radial', operator: String.raw`\cdot` },
  ],
};

const number = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 4 });
const percent = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 4, style: 'percent' });

function MethodTheory({ method, approach }: { method: Method; approach: Approach }) {
  return (
    <div className='min-w-0 space-y-4'>
      {approach !== 'intuition' && (
        <article className='theory-card theory-formal min-w-0 space-y-3 p-4 sm:p-5'>
          <h4 className='text-lg font-bold'>Definición formal</h4>
          {method === 'disks' && (
            <>
              <p>Sea <TheoryMath tex='f\in C([a,b])' /> con <TheoryMath tex='f\ge0' />. Giramos la región bajo su gráfica alrededor de <TheoryMath tex='y=0' />. Cada sección perpendicular al eje es un disco de radio <TheoryMath tex='R(x)=f(x)' />.</p>
              <TheoryMath block tex='\Delta x=\frac{b-a}{n},\quad x_i^\ast=\frac{x_{i-1}+x_i}{2}' />
              <p>Al fijar el radio en la muestra de cada tramo, obtenemos un cilindro recto circular.</p>
              <TheoryMath block tex='\Delta V_i=\pi[f(x_i^\ast)]^2\Delta x' />
              <p>La continuidad del área transversal permite pasar al límite.</p>
              <TheoryMath block tex='V=\lim_{n\to\infty}\sum_{i=1}^n\Delta V_i=\pi\int_a^b[R(x)]^2\,dx' />
            </>
          )}
          {method === 'washers' && (
            <>
              <p>Sean <TheoryMath tex='f,g\in C([a,b])' /> con <TheoryMath tex='0\le g(x)\le f(x)' />. Al girar la región entre ellas alrededor de <TheoryMath tex='y=0' />, los radios son <TheoryMath tex='R(x)=f(x)' /> y <TheoryMath tex='r(x)=g(x)' />.</p>
              <p>En cada tramo de ancho <TheoryMath tex='\Delta x=(b-a)/n' /> congelamos los radios en el punto medio <TheoryMath tex='x_i^\ast' />. Restamos los volúmenes de dos cilindros concéntricos de igual espesor.</p>
              <TheoryMath block tex='\Delta V_i=\pi\bigl(R(x_i^\ast)^2-r(x_i^\ast)^2\bigr)\Delta x' />
              <TheoryMath block tex='V=\lim_{n\to\infty}\sum_{i=1}^n\Delta V_i=\pi\int_a^b(R^2-r^2)\,dx' />
              <p>La resta se aplica a las áreas. En general, <TheoryMath tex='R^2-r^2\ne(R-r)^2' />.</p>
            </>
          )}
          {method === 'shells' && (
            <>
              <p>Sean <TheoryMath tex='0\le a<b' /> y <TheoryMath tex='f\in C([a,b])' /> con <TheoryMath tex='f\ge0' />. Giramos las tiras verticales alrededor de <TheoryMath tex='x=0' />. Cada tira de altura constante <TheoryMath tex='h' /> genera un casquillo.</p>
              <TheoryMath block tex='\bar r=\frac{r_1+r_2}{2},\qquad\Delta r=r_2-r_1' />
              <TheoryMath block tex='\Delta V=\pi(r_2^2-r_1^2)h=2\pi\bar r\,h\,\Delta r' />
              <p>La igualdad es exacta porque <TheoryMath tex='r_2^2-r_1^2=(r_2+r_1)(r_2-r_1)' />. En el tramo <TheoryMath tex='[x_{i-1},x_i]' />, el radio medio es <TheoryMath tex='x_i^\ast' />, la altura elegida es <TheoryMath tex='f(x_i^\ast)' /> y el grosor es <TheoryMath tex='\Delta x' />.</p>
              <TheoryMath block tex='V=\lim_{n\to\infty}\sum_{i=1}^n 2\pi x_i^\ast f(x_i^\ast)\Delta x=2\pi\int_a^b x f(x)\,dx' />
            </>
          )}
        </article>
      )}
      {approach !== 'formal' && (
        <article className='theory-card theory-intuition min-w-0 space-y-3 p-4 sm:p-5'>
          <h4 className='text-lg font-bold'>Intuición y analogía didáctica</h4>
          {method === 'disks' && (
            <>
              <p>Imagina una pila de monedas o de rodajas de pan de distinto diámetro. La posición <TheoryMath tex='x' /> indica dónde pones la moneda y <TheoryMath tex='R(x)' /> indica su radio.</p>
              <p>Calcula primero el área circular <TheoryMath tex='\pi R(x)^2' />. Multiplícala por <TheoryMath tex='dx' />, el grosor infinitesimal de la moneda, para obtener <TheoryMath tex='dV' />.</p>
            </>
          )}
          {method === 'washers' && (
            <>
              <p>Imagina una tuerca o una rodaja de piña sin corazón. La superficie útil es el círculo exterior <TheoryMath tex='\pi R^2' /> menos el círculo que ocupa el hueco <TheoryMath tex='\pi r^2' />.</p>
              <p>Después de quitar el hueco, multiplica el área restante por <TheoryMath tex='dx' />. Si <TheoryMath tex='R=3' /> y <TheoryMath tex='r=2' />, quedan <TheoryMath tex='5\pi' /> unidades cuadradas. El grosor radial de un anillo no es el radio de un disco.</p>
            </>
          )}
          {method === 'shells' && (
            <>
              <p>Haz un corte vertical en la etiqueta de una lata y desenróllala. La lámina mide <TheoryMath tex='2\pi x' /> de largo, <TheoryMath tex='f(x)' /> de alto y <TheoryMath tex='dx' /> de grosor radial.</p>
              <p>Multiplica esas tres dimensiones para leer <TheoryMath tex='dV' />. En un casquillo de espesor finito, la circunferencia del radio medio da el volumen exacto de la lámina equivalente.</p>
            </>
          )}
        </article>
      )}
    </div>
  );
}

function FormulaAnatomy({ method }: { method: Method }) {
  const [hovered, setHovered] = useState<Dimension | null>(null);
  const [focused, setFocused] = useState<Dimension | null>(null);
  const [selected, setSelected] = useState<Dimension | null>(null);
  const active = hovered ?? focused ?? selected;
  const parts = formulas[method];
  const openParenthesis = method === 'washers';
  return (
    <section className='min-w-0 space-y-2 border-t border-blue-100 pt-4'>
      <h4 className='font-bold'>Anatomía del diferencial</h4>
      <p className='text-sm text-slate-600'>Explora cada factor para ver la dimensión que representa.</p>
      <div className='flex flex-wrap items-center gap-1.5 text-sm' role='group' aria-label='Factores del diferencial de volumen'>
        <TheoryMath tex={openParenthesis ? 'dV=(' : 'dV='} />
        {parts.map(({ dimension, tex, label, operator }) => (
          <span key={dimension} className='inline-flex items-center gap-1.5'>
            {openParenthesis && dimension === 'thickness' && <TheoryMath tex=')' />}
            {operator && <TheoryMath tex={operator} />}
            <button type='button' className='theory-formula-part' data-active={active === dimension}
              aria-label={label} aria-pressed={selected === dimension}
              onMouseEnter={() => setHovered(dimension)} onMouseLeave={() => setHovered(null)}
              onFocus={() => setFocused(dimension)} onBlur={() => setFocused(null)}
              onClick={() => setSelected(selected === dimension ? null : dimension)}>
              <TheoryMath tex={tex} />
            </button>
          </span>
        ))}
      </div>
      <p className='min-h-5 text-xs text-amber-800' aria-live='polite'>{parts.find((part) => part.dimension === active)?.label}</p>
      <DifferentialDiagram method={method} active={active} />
    </section>
  );
}

export default function MethodsExplorerStage({ approach }: { approach: Approach }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(8);
  const { id: method, exact: exactTex, title } = methods[index];
  const slices = useMemo(() => partition(method, count), [method, count]);
  const approximate = slices.reduce((total, slice) => total + slice.volume, 0);
  const exact = exactVolumes[method];
  const error = relativeError(approximate, exact);
  const startError = relativeError(partition(method, 2).reduce((total, slice) => total + slice.volume, 0), exact);
  const progress = Math.max(0, Math.min(1, 1 - error / startError));

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? methods.length - 1
      : (index + (event.key === 'ArrowLeft' ? -1 : 1) + methods.length) % methods.length;
    setIndex(next);
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus();
  }

  return (
    <div className='space-y-4'>
      <div role='tablist' aria-label='Métodos de integración' className='grid grid-cols-3 gap-2'>
        {methods.map(({ tab, id: key }, position) => (
          <button type='button' role='tab' key={key} id={id + '-tab-' + key}
            className='theory-tab theory-method-tab' aria-controls={id + '-method'}
            aria-selected={position === index} tabIndex={position === index ? 0 : -1}
            onClick={() => setIndex(position)} onKeyDown={handleTabKey}>{tab}</button>
        ))}
      </div>
      <div role='tabpanel' id={id + '-method'} aria-labelledby={id + '-tab-' + method} tabIndex={0} className='min-w-0 space-y-3'>
        <h3 className='text-xl font-bold'>{title}</h3>
        <div className='grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]'>
          <MethodTheory method={method} approach={approach} />
          <section className='theory-card theory-lab min-w-0 space-y-4 p-4 sm:p-5' aria-label='Laboratorio interactivo'>
            <div>
              <h4 className='text-lg font-bold'>Laboratorio de convergencia</h4>
              <p className='mt-1 text-sm leading-relaxed text-slate-600'>
                Perfil <TheoryMath tex='f(x)=1+\tfrac x2' /> en <TheoryMath tex='[0,4]' />.
                {method === 'washers' && <> Perfil interior <TheoryMath tex='g(x)=\tfrac12 f(x)' />.</>}
                {' '}Las tiras toman su altura en el punto medio de cada subintervalo.
              </p>
            </div>
            <label className='grid gap-1 text-sm' htmlFor={id + '-count'}>
              <span>Subintervalos <TheoryMath tex='n' /> <output className='ml-2 font-bold tabular-nums text-amber-800' htmlFor={id + '-count'}>{count}</output></span>
              <input id={id + '-count'} className='theory-range' type='range' min='2' max='50' step='1' value={count}
                onChange={(event) => setCount(event.currentTarget.valueAsNumber)} />
            </label>
            <PartitionDiagrams method={method} slices={slices} />
            <dl className='grid grid-cols-3 gap-2 text-sm tabular-nums'>
              <div className='theory-reading'><dt>Suma <TheoryMath tex='V_n' /></dt><dd data-reading='approximate'>{number.format(approximate)} <TheoryMath tex='\mathrm{u}^3' /></dd></div>
              <div className='theory-reading'><dt>Valor exacto</dt><dd data-reading='exact'><TheoryMath tex={exactTex} /> <TheoryMath tex='\mathrm{u}^3' /></dd><dd className='text-xs text-slate-600'>{number.format(exact)}</dd></div>
              <div className='theory-reading'><dt>Error relativo</dt><dd data-reading='error' className='text-amber-800'>{percent.format(error)}</dd></div>
            </dl>
            <TheoryMath block tex='V_n=\sum_{i=1}^n\Delta V_i,\quad V_{\text{exacto}}=\int_a^b dV' />
            <TheoryMath block tex='E_r=\left|\frac{V_{\text{exacto}}-V_n}{V_{\text{exacto}}}\right|\times100\%' />
            <div className='space-y-1'>
              <div className='theory-convergence' role='progressbar' aria-label='Reducción del error desde dos subintervalos'
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 10000) / 100} aria-valuetext={percent.format(error) + ' de error relativo'}>
                <span style={{ transform: 'scaleX(' + progress + ')' }} />
              </div>
              <p className='text-xs text-slate-600'>La barra muestra cuánto se redujo el error respecto al de dos subintervalos.</p>
            </div>
            <FormulaAnatomy key={method} method={method} />
          </section>
        </div>
      </div>
    </div>
  );
}
