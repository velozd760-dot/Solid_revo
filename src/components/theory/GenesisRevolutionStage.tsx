import { useState } from 'react';
import RevolutionSweep from './RevolutionSweep';
import M from './TheoryMath';

const shapes = [
  ['Rectángulo','Cilindro','El lado sobre el eje fija la altura. El lado perpendicular marca el radio. El lado opuesto traza la pared cilíndrica.', 'V=\\pi r^2h'],
  ['Triángulo','Cono','Un cateto fija la altura y el otro es el radio de la base. La hipotenusa es la generatriz que dibuja la superficie lateral.', 'V=\\tfrac13\\pi r^2h'],
  ['Semicírculo','Esfera','El diámetro queda fijo sobre el eje. El arco genera la superficie y la región interior llena la esfera de igual radio.', 'V=\\tfrac43\\pi r^3'],
];

export default function GenesisRevolutionStage(){
  const [shape,setShape]=useState(0);
  const [flat,solid,description,volume]=shapes[shape];
  return <div className="theory-pair">
    <section className="theory-card">
      <div className="grid grid-cols-3 gap-2">{shapes.map(([name,result],i)=>
        <button key={name} aria-pressed={shape===i} className="theory-choice px-1" onClick={()=>setShape(i)}>
          {name}<span className="block text-blue-700">→ {result}</span>
        </button>)}</div>
      <RevolutionSweep shape={shape}/>
    </section>
    <section className="theory-card">
      <h2>{flat} → {solid}</h2>
      <p>Un sólido de revolución se forma al hacer girar una figura plana (2D) alrededor de un eje fijo, como un torno de alfarero.</p>
      <p>{description}</p>
      <div className="rounded-xl bg-blue-50 p-2 text-center text-blue-800">Volumen de una vuelta completa<M block tex={volume}/></div>
      <div className="theory-highlight"><h3>De las rebanadas al volumen</h3>
        <p>Multiplica el área de cada corte por su grosor y suma. Al afinar los cortes, la suma se acerca al volumen.</p>
        <M block tex="V=\lim_{n\to\infty}\sum_{i=1}^n\Delta V_i=\int_a^b A(x)\,dx"/>
      </div>
      <details><summary>¿Por qué funciona el límite?</summary>
        <p>Si <M tex="A"/> es continua en <M tex="[a,b]"/>, dividimos el intervalo en partes de ancho <M tex="\Delta x=(b-a)/n"/>. En cada parte elegimos un punto <M tex="x_i^*"/>. Los volúmenes aproximados <M tex="\Delta V_i=A(x_i^*)\Delta x"/> forman una suma de Riemann que converge a la integral.</p>
      </details>
    </section>
  </div>;
}
