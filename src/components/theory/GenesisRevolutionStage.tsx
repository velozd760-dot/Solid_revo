import type { Approach } from './TheoryLayout';
import Math from './TheoryMath';
import RevolutionSweep from './RevolutionSweep';

export default function GenesisRevolutionStage({ approach }: { approach: Approach }) {
  return (
    <div className='space-y-5'>
      <RevolutionSweep />

      <div className={approach === 'both' ? 'grid min-w-0 gap-4 xl:grid-cols-2' : 'grid gap-4'}>
        {approach !== 'intuition' && (
          <article className='theory-card theory-formal min-w-0 space-y-5 p-5 sm:p-6'>
            <h3 className='text-xl font-bold'>Definición formal</h3>
            <section className='space-y-2'>
              <h4 className='font-bold'>Región y conjunto de revolución</h4>
              <p>Sean <Math tex='a<b' /> y <Math tex='f\in C([a,b])' /> con <Math tex='f(x)\ge 0' />. La continuidad en el intervalo compacto garantiza que <Math tex='f' /> es acotada. La región es compacta y su rotación también lo es.</p>
              <Math block tex='R=\{(x,y)\in\mathbb R^2:a\le x\le b,\;0\le y\le f(x)\}.' />
              <p>Identificamos el plano con <Math tex='\{z=0\}\subset\mathbb R^3' />. Para una recta coplanar <Math tex='L' />, la rotación de ángulo <Math tex='\varphi' /> que deja fijo el eje se denota por <Math tex='\operatorname{Rot}_{L,\varphi}' />.</p>
              <Math block tex='S_{L,\theta}=\{\operatorname{Rot}_{L,\varphi}(x,y,0):(x,y)\in R,\;0\le\varphi\le\theta\}.' />
              <p>La gráfica <Math tex='y=f(x)' /> es una curva generatriz. Al girar traza una superficie, y los demás tramos de la frontera pueden generar otras caras. Al girar toda la región se obtiene el sólido.</p>
            </section>
            <section className='space-y-2'>
              <h4 className='font-bold'>Secciones perpendiculares al eje</h4>
              <p>Una vuelta completa convierte cada intervalo de radios de una sección en un disco o una arandela. Para el perfil del visor, <Math tex='f(x)=\sqrt{x}+\tfrac12' /> en <Math tex='[0,4]' />, girar respecto a <Math tex='X' /> da discos de radio <Math tex='f(x)' />. Respecto a <Math tex='Y' />, a altura <Math tex='h' /> entre <Math tex='0' /> y <Math tex='\tfrac52' />, el radio exterior es <Math tex='4' /> y el interior es:</p>
              <Math block tex='r(h)=\bigl(\max\{0,h-\tfrac12\}\bigr)^2.' />
              <p>Hasta <Math tex='h=\tfrac12' /> la sección es un disco. Por encima de esa altura aparece un hueco.</p>
            </section>
            <section className='space-y-2'>
              <h4 className='font-bold'>Por qué el volumen crece con el ángulo</h4>
              <p>Cuando la región está de un lado del eje, usamos coordenadas <Math tex='(s,r)' /> en el plano, con <Math tex='s' /> a lo largo del eje y <Math tex='r\ge0' /> como distancia perpendicular. El jacobiano de las coordenadas cilíndricas es <Math tex='r' />. El eje tiene volumen nulo y cada ángulo aporta la misma integral.</p>
              <Math block tex='V(\theta)=\int_0^\theta\iint_R r\,dA\,d\varphi=\theta\iint_R r\,dA.' />
            </section>
            <section className='space-y-2'>
              <h4 className='font-bold'>De las rebanadas a la integral</h4>
              <p>Para el giro alrededor de <Math tex='X' />, particiona <Math tex='[a,b]' /> en <Math tex='n' /> tramos regulares. En cada tramo elige una muestra <Math tex='\xi_i\in[x_{i-1},x_i]' />.</p>
              <Math block tex='P=\{x_0,\ldots,x_n\},\quad \Delta x=\frac{b-a}{n},\quad x_i=a+i\Delta x.' />
              <Math block tex='\Delta V_i:=\pi f(\xi_i)^2\Delta x,\qquad dV=\pi f(x)^2\,dx.' />
              <p>Cada <Math tex='\Delta V_i' /> es el volumen del cilindro que aproxima una rebanada. La continuidad del área transversal asegura la convergencia de la suma.</p>
              <Math block tex='V_X=\lim_{n\to\infty}\sum_{i=1}^n\Delta V_i=\int_a^b dV=\int_a^b\pi f(x)^2\,dx.' />
            </section>
          </article>
        )}

        {approach !== 'formal' && (
          <article className='theory-card theory-intuition min-w-0 space-y-5 p-5 sm:p-6'>
            <h3 className='text-xl font-bold'>Intuición y analogía didáctica</h3>
            <section className='space-y-2'>
              <h4 className='font-bold'>Imagina un torno</h4>
              <p>El eje actúa como el husillo de un torno. La silueta que ves de lado guía el perfil de la pieza. En el visor, la región ámbar marca el final del barrido y la malla azul muestra el espacio que ya recorrió.</p>
              <p>Un punto a distancia <Math tex='r' /> del eje recorre <Math tex='r\theta' /> si el ángulo está en radianes, y <Math tex='2\pi r' /> en una vuelta. Para una porción pequeña de área <Math tex='dA' />, esta longitud aporta una tercera dirección y se traduce en <Math tex='dV=(r\theta)\,dA' /> cuando la región está de un solo lado del eje. Los puntos más alejados recorren más distancia, así que el volumen depende de cómo se distribuye el área.</p>
              <Math block tex='\underbrace{\mathrm{u}^2}_{\text{área}}\times\underbrace{\mathrm{u}}_{\text{distancia}}=\underbrace{\mathrm{u}^3}_{\text{volumen}}' />
            </section>
            <section className='space-y-2'>
              <h4 className='font-bold'>Lee el diferencial antes de operar</h4>
              <p>Como en una impresora 3D, apilas capas. Al girar respecto a <Math tex='X' />, cada capa tiene forma de disco.</p>
              <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-2'>
                <dt><Math tex='\pi f(x)^2' /></dt><dd>Área del disco situado en <Math tex='x' />.</dd>
                <dt><Math tex='dx' /></dt><dd>Espesor en la dirección del eje <Math tex='X' />.</dd>
                <dt><Math tex='dV' /></dt><dd>Área de la sección por espesor.</dd>
                <dt><Math tex='\int_a^b' /></dt><dd>Acumula las capas desde <Math tex='a' /> hasta <Math tex='b' />.</dd>
              </dl>
              <p>Con el eje <Math tex='Y' />, compara las secciones a dos alturas. Las de arriba se parecen a aros de cebolla. Una tira vertical del perfil barre, en cambio, un casquillo cilíndrico completo.</p>
            </section>
            <section className='space-y-2'>
              <h4 className='font-bold'>Compruébalo en el visor</h4>
              <p>Ajusta el ángulo a <Math tex='90^\circ' /> y predice la fracción del volumen. Cambia de eje con el mismo ángulo. ¿Qué se conserva y qué cambia?</p>
              <details className='rounded-xl border border-amber-300 px-3 py-2'>
                <summary className='cursor-pointer font-semibold text-amber-800'>Ver explicación</summary>
                <p className='mt-2'>Se conserva la fracción <Math tex='\tfrac14' />. Cambian la forma del sólido y el volumen total porque cambia la distancia de cada punto al eje.</p>
              </details>
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
