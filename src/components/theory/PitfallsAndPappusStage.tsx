import { useState } from 'react';
import M from './TheoryMath';

const cases = [
  ['Área de una arandela','(R-r)^2','R^2-r^2','Resta las áreas de dos círculos. Con radios 3 y 1, el área es ocho veces pi, no cuatro.'],
  ['Cambio de variable','\\int_0^4 A(y)\\,dy','\\int_0^2 A(y)\\,dy','La curva alcanza una altura máxima de 2. Al integrar respecto de la altura, usa los extremos de la proyección vertical.'],
];

export default function PitfallsAndPappusStage(){
  const [distance,setDistance]=useState(3);
  const radius=distance*32;
  return <div className="theory-pair">
    <section className="theory-card">
      <h2>Dos errores que cambian el volumen</h2>
      {cases.map(([title,bad,good,why],i)=><article key={title} className="space-y-2 border-t border-slate-100 pt-3">
        <h3>{i+1}. {title}</h3>
        {i===1 && <M block tex="0\le x\le4,\quad 0\le y\le\sqrt{x}"/>}
        <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
          <div className="min-w-0 rounded-xl bg-rose-50 py-3 text-rose-800">× Evita este error<M block tex={bad}/></div>
          <div className="min-w-0 rounded-xl bg-emerald-50 py-3 text-emerald-800">✓ Forma correcta<M block tex={good}/></div>
        </div>
        <p>{why}</p>
      </article>)}
    </section>
    <section className="theory-card">
      <h2>El atajo de Pappus</h2>
      <p>Gira una región plana alrededor de un eje coplanar exterior. Su centroide recorre una circunferencia. Multiplica ese recorrido por el área de la región.</p>
      <div className="theory-highlight"><M block tex="V=2\pi\bar d\cdot A"/></div>
      <svg viewBox="0 0 380 190" className="mx-auto w-full max-w-sm" role="img" aria-label="Toro en perspectiva con un disco generador de radio uno y su centroide">
        <g transform="translate(190 95) scale(1 .56)">
          <circle r={radius} fill="none" stroke="#bfdbfe" strokeWidth="64"/>
          <circle r={radius+32} fill="none" stroke="#2563eb"/>
          <circle r={radius-32} fill="none" stroke="#2563eb"/>
          <circle r={radius} fill="none" stroke="#0F35D6" strokeWidth="3" strokeDasharray="5 5"/>
        </g>
        <path d="M190 6V184" stroke="#475569" strokeDasharray="4 4"/>
        <ellipse cx={190+radius} cy="95" rx="32" ry="27" fill="#FACC15" fillOpacity=".65" stroke="#b45309"/>
        <path d={'M190 95h'+radius} stroke="#b45309" strokeWidth="2"/>
        <circle cx={190+radius} cy="95" r="4" fill="#92400e"/>
      </svg>
      <label className="block">Distancia del centroide al eje · {distance}
        <input type="range" min="2" max="4" step=".5" value={distance} onChange={e=>setDistance(e.target.valueAsNumber)}/>
      </label>
      <p>El disco dorado de radio uno sigue la órbita azul y forma una dona.</p>
      <M block tex={'A=\\pi,\\quad V=2\\pi('+distance+')\\pi='+2*distance+'\\pi^2'}/>
    </section>
  </div>;
}
