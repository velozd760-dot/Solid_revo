import { useState } from 'react';
import { challenges, diagnose } from '../math/integralChallenges';
import KatexBlock from './KatexBlock';

const methods = ['Disco', 'Arandela', 'Casquillos'];

function dimensions(task, method) {
  if (!method) return [];
  if (method === 'Casquillos') return [
    ['radius', 'Radio r', ['y+1', 'y', 'y^2']],
    ['height', 'Altura h', ['2-y', '2-\\sqrt y', '\\sqrt y']],
  ];
  const fields = [['outer', 'Radio exterior R', task.radii]];
  if (method === 'Arandela') fields.push(['inner', 'Radio interior r', task.holes || ['0', '1', '2']]);
  return fields;
}

function formula(answer) {
  const { variable, factor, lower, upper, method, outer, inner, radius, height } = answer;
  const slot = '\\square';
  let area = slot;
  if (method === 'Casquillos') area = '(' + (radius || slot) + ')(' + (height || slot) + ')';
  if (method === 'Disco' || method === 'Arandela') {
    area = '(' + (outer || slot) + ')^2';
    if (method === 'Arandela') area = '[' + area + '-(' + (inner || slot) + ')^2]';
  }
  return 'V=' + (factor || slot) + '\\int_{' + (lower || slot) + '}^{' + (upper || slot) + '}' + area + '\\,' + (variable || slot);
}

// Values of the available radii at the representative cut u = 1.
const sampleRadii = {
  x: 1, y: 1, 'x^2': 1, '2-x': 1, 'x+1': 2, 'y+1': 2,
  'x+2': 3, 'x+3': 4, '3-y': 2, '4-y': 3,
};

function Region({ task, variable, method, lower, upper, outer, inner }) {
  const disk = method === 'Disco';
  const shell = method === 'Casquillos';
  const gap = disk && task.inner;
  const perpendicular = variable === (task.vertical ? 'dy' : 'dx');
  const point = (u, v) => task.vertical ? [42 + v * 49, 230 - u * 49] : [42 + u * 49, 230 - v * 49];
  const edge = Array.from({ length: 65 }, (_, i) => point(i / 32, task.high(i / 32)));
  const base = [point(2, task.low), point(0, task.low)];
  const [v, start, end] = task.slice;
  const cut = perpendicular ? [point(1, task.low), point(1, task.high(1))] : [point(start, v), point(end, v)];
  const axis = task.vertical ? 'translate(' + (42 + task.axis * 49) + ' 247) rotate(-90)' :
    'translate(25 ' + (230 - task.axis * 49) + ')';
  const near = task.vertical && task.axis === 4 ? edge : base;
  const distances = [Math.abs(task.axis - task.low), Math.abs(task.axis - task.high(1))];
  const holeRadius = 50 * Math.min(...distances) / Math.max(...distances);
  return (
    <svg viewBox="0 0 420 312" className="mx-auto w-full max-w-lg lg:max-h-[clamp(240px,calc(100dvh-440px),380px)]" role="img"
      aria-label={task.title + (variable ? variable === 'dx' ? ', corte vertical' : ', corte horizontal' : '') + (gap ? ', hueco incluido por error' : '')}>
      <g stroke="#e2e8f0">
        {[0,1,2,3,4].map(i => <path key={i} d={'M18 ' + (230-i*49) + 'h245 M' + (42+i*49) + ' 20v260'} />)}
      </g>
      <path d="M18 230H265l-6 -4m6 4-6 4M42 280V12l-4 6m4-6 4 6" fill="none" stroke="#475569" strokeWidth="1.5"/>
      <polygon points={[...edge, ...base].join(' ')} fill="#bfdbfe" stroke="#2563eb" strokeWidth="2.5"/>
      {gap && <polygon points={[...near, point(task.axis === 4 ? 2 : 0, task.axis), point(task.axis === 4 ? 0 : 2, task.axis)].join(' ')}
        fill="#fbbf24" fillOpacity=".5" stroke="#d97706"/>}
      {variable && <polyline points={cut.join(' ')} stroke="#059669" strokeWidth="7"/>}
      {variable && [lower, upper].map((bound, i) => bound && (
        <circle key={i} cx={variable === 'dx' ? 42 + 49 * Number(bound) : 42}
          cy={variable === 'dy' ? 230 - 49 * Number(bound) : 230} r="4" fill="#2563eb"/>
      ))}
      {perpendicular && !shell && [outer, method === 'Arandela' && inner].map((value, i) => {
        if (!value) return null;
        const length = sampleRadii[value] ?? Number(value);
        const u = i ? 1.17 : .83;
        const tip = point(u, task.axis + (task.axis === 4 ? -length : length));
        return <polyline key={i} points={[point(u, task.axis), tip].join(' ')} stroke={i ? '#b45309' : '#1d4ed8'} strokeWidth="3"/>;
      })}
      <g transform={axis} stroke="#d97706" strokeWidth="2" fill="none">
        <path d="M0 0H239" strokeDasharray="6 4"/>
        <path d="M205 -11C185 -23 185 23 205 11l-7-1m7 1-3 7"/>
      </g>
      <g fill="#334155" fontSize="14" stroke="white" strokeWidth="3" paintOrder="stroke">
        <text x="52" y="18">y</text><text x="272" y="234">x</text>
        <text x="26" y="247">0</text>
        {[1,2,3,4].map(i => <g key={i}><text x={38+i*49} y="248">{i}</text><text x="21" y={235-i*49}>{i}</text></g>)}
        <text x="50" y="305" fill="#92400e">Eje de giro · {task.vertical ? 'x' : 'y'} = {task.axis}</text>
        {gap && <text x="326" y="191" fill="#92400e">Hueco</text>}
      </g>
      {method && <g transform="translate(348 125)" stroke="#2563eb" strokeWidth="2" fill="#dbeafe">
        {shell ? <>
          <path d="M-42 -42V42a42 13 0 0 0 84 0V-42" />
          <ellipse cy="-42" rx="42" ry="13"/><ellipse cy="-42" rx="35" ry="9" fill="white"/>
          <path d="M0 -42H41" stroke="#f59e0b"/>
        </> : <>
          <circle r="50"/>
          {task.inner && <circle r={holeRadius} fill={disk ? '#fde68a' : 'white'} stroke={disk ? '#d97706' : '#2563eb'}/>}
          <path d="M0 0L30 -40" stroke="#2563eb"/>
          {!disk && <path d={'M0 0H' + (-holeRadius)} stroke="#d97706"/>}
        </>}
        <text y="91" stroke="none" fill="#1e40af" textAnchor="middle" fontSize="14">{method}</text>
      </g>}
    </svg>
  );
}

export default function IntegralBuilderGame({ step, onComplete }) {
  const task = challenges[step];
  const [answer, setAnswer] = useState({});
  const [checked, setChecked] = useState(false);
  const fields = [
    ['variable', 'Diferencial', ['dx', 'dy']],
    ['factor', 'Factor', ['\\pi', '2\\pi']],
    ['method', 'Método', methods],
    ['lower', 'Límite inferior', ['0', '1', '2']],
    ['upper', 'Límite superior', ['1', '2', '4']],
    ...dimensions(task, answer.method),
  ];
  const complete = fields.every(([key]) => answer[key]);
  const issue = diagnose(task, answer);

  function select(key, value) {
    setChecked(false);
    setAnswer({ ...answer, [key]: value });
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-3 pb-2 sm:px-6">
      <p className="mb-3 text-sm leading-relaxed text-slate-700">
        <strong>Reto {step + 1} · {task.title}.</strong> {task.dual ? 'Elige discos o casquillos.' : 'Usa cortes perpendiculares al eje.'} Gira la región <KatexBlock display={false} tex={task.region}/> alrededor de <KatexBlock display={false} tex={(task.vertical ? 'x=' : 'y=') + task.axis}/>.
      </p>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
          <Region task={task} {...answer}/>
          <div aria-live="polite" className="rounded-xl bg-blue-50 p-2 text-blue-900">
            <KatexBlock tex={formula(answer)}/>
          </div>
          <p role="status" className="px-2 pt-3 text-sm text-slate-700">
            {(answer.method === 'Disco' && task.inner) || (answer.method === 'Casquillos' && !task.dual) ? issue :
              answer.variable ? 'Corte ' + (answer.variable === 'dx' ? 'vertical' : 'horizontal') +
                (answer.variable === (task.vertical ? 'dy' : 'dx') ? ', perpendicular al eje.' : ', paralelo al eje.') :
                'Elige un diferencial para ver el corte en verde.'}
          </p>
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          {fields.map(([key, label, options]) => (
            <fieldset key={key} className={'min-w-0 ' + (key === 'method' || key === 'outer' && answer.method === 'Disco' ? 'col-span-2' : '')}>
              <legend className="mb-1 text-sm font-semibold text-slate-700">{label}</legend>
              <div className="flex flex-wrap gap-1">
                {options.map(option => (
                  <label key={option} className="relative flex min-h-11 min-w-fit flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-200 px-1 text-sm text-slate-700 has-checked:border-amber-400 has-checked:bg-amber-100 has-checked:text-blue-900 has-focus-visible:outline-2 has-focus-visible:outline-blue-600">
                    <input type="radio" className="sr-only" name={key} value={option} aria-label={option.replace('\\pi',' pi')}
                      checked={answer[key] === option} onChange={() => select(key, option)}
                      onKeyDown={event => { if (event.key === 'Enter') select(key, option); }}/>
                    {key === 'method' ? option : <KatexBlock display={false} tex={option}/>}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button disabled={!complete} onClick={() => { setChecked(true); if (!issue) onComplete(); }}
            className="col-span-2 min-h-11 cursor-pointer rounded-xl bg-blue-600 font-semibold text-white enabled:hover:bg-blue-700 disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-600">
            Comprobar integral
          </button>
          <div role="status" className={'col-span-2 text-sm ' + (checked && !issue ? 'text-emerald-700' : 'text-slate-700')}>
            {checked ? issue || '¡Correcto! ' + task.result :
              complete ? 'Ya puedes comprobar tu planteamiento.' : 'Selecciona una opción de cada grupo.'}
          </div>
        </div>
      </div>
    </section>
  );
}
