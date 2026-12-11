import { ChevronDown } from 'lucide-react';
import type { Approach } from './TheoryLayout';
import MathText from './TheoryMath';

function WasherCase() {
  return (
    <>
      <div className='theory-diagnostic-error'>
        <h4>Error · Elevar al cuadrado el grosor radial</h4>
        <p>Una arandela de radios <MathText tex='R=3' /> y <MathText tex='r=2' /> se extiende una unidad en la dirección del eje.</p>
        <MathText block tex='V_{\text{erróneo}}=\pi\int_0^1 (3-2)^2\,dx=\pi' />
      </div>
      <div className='theory-diagnostic-correct'>
        <h4>Corrección · Restar las áreas concéntricas</h4>
        <p>Quita al cilindro grande el volumen del cilindro interior del mismo grosor.</p>
        <MathText block tex='V=\pi\int_0^1(3^2-2^2)\,dx=5\pi' />
      </div>
    </>
  );
}

function AxisCase() {
  return (
    <>
      <div className='theory-diagnostic-error'>
        <h4>Error · Sumar coordenadas o aceptar radios negativos</h4>
        <p>Un punto a altura <MathText tex='y=2' /> gira alrededor de <MathText tex='y=-1' />. Evaluar <MathText tex='2+(-1)' /> da <MathText tex='1' />. Restar la curva al eje da <MathText tex='-3' />. Ninguno es la longitud del radio.</p>
      </div>
      <div className='theory-diagnostic-correct'>
        <h4>Corrección · Medir la distancia perpendicular</h4>
        <MathText block tex='R=|y-k|=|2-(-1)|=3' />
        <p>Restar un número negativo equivale a sumar su magnitud. Para ordenar radios, compara distancias y no coordenadas.</p>
      </div>
    </>
  );
}

function ShellBoundsCase() {
  return (
    <>
      <div className='theory-diagnostic-error'>
        <h4>Error · Usar la altura para fijar los límites de radios</h4>
        <p>Gira alrededor de <MathText tex='Y' /> la región bajo <MathText tex='y=2x' /> y sobre <MathText tex='y=0' />, con <MathText tex='1\le x\le2' />. El valor máximo de <MathText tex='y' /> es <MathText tex='4' />.</p>
        <MathText block tex='V_{\text{erróneo}}=2\pi\int_0^4 x(2x)\,dx=\frac{256\pi}{3}' />
      </div>
      <div className='theory-diagnostic-correct'>
        <h4>Corrección · Leer los límites en la variable del diferencial</h4>
        <p>Los casquillos se miden hacia afuera del eje vertical. El radio <MathText tex='x' /> recorre <MathText tex='[1,2]' /> y el grosor es <MathText tex='dx' />.</p>
        <MathText block tex='V=2\pi\int_1^2 x(2x)\,dx=\frac{28\pi}{3}' />
      </div>
    </>
  );
}

const cases = [
  { title: 'Arandelas · ¿Qué se eleva al cuadrado?', content: WasherCase },
  { title: 'Ejes desplazados · ¿Qué distancia mide el radio?', content: AxisCase },
  { title: 'Casquillos · ¿De dónde salen los límites?', content: ShellBoundsCase },
];

export default function PitfallsAndPappusStage({ approach }: { approach: Approach }) {
  return (
    <div className='space-y-5'>
      <section className='theory-card p-4 sm:p-6'>
        <h3 className='text-xl font-bold'>Diagnóstico de errores</h3>
        <p className='mb-4 mt-1 text-sm text-slate-600'>Antes de abrir cada caso, predice qué operación o límite corregirías.</p>
        <div className='space-y-3'>
          {cases.map(({ title, content: Content }) => (
            <details key={title} className='theory-diagnostic'>
              <summary className='flex items-center justify-between gap-3 px-4 py-3.5 font-semibold'>
                {title}<ChevronDown size={17} className='shrink-0' aria-hidden='true' />
              </summary>
              <div className='grid min-w-0 gap-3 px-3 pb-3 md:grid-cols-2'>
                <Content />
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className='theory-card theory-lab space-y-4 border-amber-300 p-4 sm:p-6'>
        <header>
          <h3 className='text-xl font-bold'>Teorema del centroide de Pappus</h3>
          <MathText block tex='V=A\,(2\pi\bar d)' />
          <p className='max-w-3xl text-sm leading-relaxed text-slate-700'>
            En una vuelta completa, el volumen es el área <MathText tex='A' /> de la región multiplicada por la distancia que recorre su centroide <MathText tex='(\bar x,\bar y)' />.
            El teorema se aplica cuando el eje coplanar es exterior a la región y esta queda de un solo lado del eje.
          </p>
        </header>
        <div className={approach === 'both' ? 'grid min-w-0 gap-3 lg:grid-cols-2' : 'grid min-w-0 gap-3'}>
          {approach !== 'intuition' && (
            <article className='theory-card theory-formal min-w-0 space-y-2 p-4'>
              <h4 className='font-bold'>Del primer momento al volumen</h4>
              <p>Si <MathText tex='d' /> es la distancia perpendicular al eje, el centroide satisface <MathText tex='A\bar d=\iint_R d\,dA' /> porque la región está de un solo lado. Cada área elemental recorre una circunferencia de longitud <MathText tex='2\pi d' />.</p>
              <MathText block tex='V=\iint_R 2\pi d\,dA=2\pi A\bar d' />
              <p>Para una región de densidad uniforme, el centroide coincide con su centro de masa. Si el eje atraviesa la región, el cálculo anterior puede contar más de una vez parte del volumen.</p>
            </article>
          )}
          {approach !== 'formal' && (
            <article className='theory-card theory-intuition min-w-0 space-y-2 p-4'>
              <h4 className='font-bold'>Una placa que gira como una pieza de torno</h4>
              <p>Imagina una placa rectangular entre <MathText tex='x=1' /> y <MathText tex='x=3' />, de altura <MathText tex='2' />. Al girar sobre <MathText tex='Y' />, su centroide situado en <MathText tex='(2,1)' /> recorre <MathText tex='4\pi' /> unidades. Multiplica por el área <MathText tex='4' />.</p>
              <MathText block tex='V=4(4\pi)=16\pi\,\mathrm{u}^3' />
              <p>Puedes obtener el mismo volumen con la diferencia de las áreas de dos círculos de radios <MathText tex='3' /> y <MathText tex='1' />, multiplicada por la altura <MathText tex='2' />.</p>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
