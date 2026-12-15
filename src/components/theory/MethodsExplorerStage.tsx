import { useEffect, useMemo, useState } from 'react';
import TheoryMath from './TheoryMath';
import { DifferentialDiagram, PartitionDiagrams } from './MethodDiagrams';
import { exactVolumes, partition, relativeError } from './methodsModel';
import type { Dimension, Method } from './methodsModel';

const methods = [
  { id: 'disks', tab: 'Discos', title: 'Sección transversal maciza', exact: String.raw`\tfrac{52\pi}{3}` },
  { id: 'washers', tab: 'Arandelas', title: 'Sección transversal hueca', exact: String.raw`13\pi` },
  { id: 'shells', tab: 'Capas (cascarones)', title: 'Corte paralelo al eje', exact: String.raw`\tfrac{112\pi}{3}` },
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
    { dimension: 'height', tex: 'h(x)', label: 'Alto de la lámina', operator: String.raw`\cdot` },
    { dimension: 'thickness', tex: 'dx', label: 'Grosor radial', operator: String.raw`\cdot` },
  ],
};

const number = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 4 });
const percent = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 4, style: 'percent' });

function FormulaAnatomy({ method, highlight }: { method: Method; highlight: (value: Dimension|null)=>void }) {
  const [hovered, setHovered] = useState<Dimension | null>(null);
  const [focused, setFocused] = useState<Dimension | null>(null);
  const [selected, setSelected] = useState<Dimension | null>(null);
  const active = hovered ?? focused ?? selected;
  useEffect(() => highlight(active), [active, highlight]);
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

    </section>
  );
}


const lessons = [
  ['Monedas apiladas','Cada corte perpendicular al eje horizontal llega hasta el centro. Multiplica el área circular por el grosor.', 'V=\\pi\\int_a^b R(x)^2\\,dx','A=\\pi R^2'],
  ['Donas apiladas','El corte perpendicular al eje horizontal deja un hueco. Resta el área del círculo interior antes de multiplicar por el grosor.', 'V=\\pi\\int_a^b [R(x)^2-r(x)^2]\\,dx','A=\\pi R^2-\\pi r^2'],
  ['Tubos de papel uno dentro de otro','La tira paralela al eje vertical forma una capa. Al abrirla, su largo es la circunferencia y su alto es el de la tira.', 'V=2\\pi\\int_a^b x\\,h(x)\\,dx','\\pi(r_2^2-r_1^2)h=2\\pi\\bar r h\\,\\Delta r'],
];

export default function MethodsExplorerStage(){
  const [index,select]=useState(0);
  const [count,setCount]=useState(8);
  const [active,highlight]=useState<Dimension|null>(null);
  const {id:method,exact}=methods[index];
  const [title,text,formula,area]=lessons[index];
  const slices=useMemo(()=>partition(method,count),[method,count]);
  const sum=slices.reduce((total,piece)=>total+piece.volume,0);
  return <div className="space-y-3">
    <div className="grid grid-cols-3 gap-2">{methods.map(({id,tab,title},i)=>
      <button className="theory-choice px-1 sm:text-sm" key={id} aria-pressed={i===index} onClick={()=>select(i)}>
        {tab}<span className="hidden text-xs font-normal sm:block">{title}</span>
      </button>)}</div>
    <div className="theory-pair">
      <section className="theory-card">
        <PartitionDiagrams method={method} slices={slices}/>
        <label className="flex items-center gap-4 whitespace-nowrap">Cortes · {count}
          <input type="range" min="2" max="50" value={count} onChange={e=>setCount(e.target.valueAsNumber)}/>
        </label>
        <DifferentialDiagram method={method} active={active ?? 'thickness'}/>
      </section>
      <section key={method} className="theory-card">
        <h2>{title}</h2><p>{text}</p>
        <div className="theory-highlight"><TheoryMath block tex={formula}/></div>
        <FormulaAnatomy method={method} highlight={highlight}/>
        <details><summary>Ver deducción paso a paso</summary>
          <p>1. Divide el intervalo en anchos iguales <TheoryMath tex="\Delta x=(b-a)/n"/>. Usa el punto medio de cada tira.</p>
          <p>2. {method==='shells'?'Usa el radio medio entre ambos bordes de la capa y su altura en el punto medio.':'Calcula el área del corte y multiplícala por el ancho de la tira.'}</p>
          <TheoryMath block tex={area}/>
          <p>3. Suma los volúmenes. Para perfiles continuos, al aumentar el número de cortes la suma converge a la integral.</p>
          <TheoryMath block tex="V=\lim_{n\to\infty}\sum_{i=1}^n\Delta V_i"/>
          <p>Ejemplo en <TheoryMath tex="[0,4]"/> con <TheoryMath tex={method==='shells'?'h(x)=1+x/2':'R(x)=1+x/2'}/>{method==='washers' && <> y <TheoryMath tex="r(x)=R(x)/2"/></>}.</p>
          <TheoryMath block tex={'V_n\\approx '+number.format(sum)+',\\quad V='+exact}/>
          <p>Error relativo · {percent.format(relativeError(sum,exactVolumes[method]))}</p>
        </details>
      </section>
    </div>
  </div>;
}
