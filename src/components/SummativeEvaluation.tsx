/// <reference types="vite/client" />
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock } from 'lucide-react';
import KatexBlock from './KatexBlock';

const MAX_SCORE = 10;
const DEFAULT_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzxL5Vb2oawJfHPhX5-dEg0ys7teAGlfcYMayLHquj-25IELeq7L0PJ7jw2G6oVcvw_/exec';
const endpoint = import.meta.env.VITE_GOOGLE_SCRIPT_URL?.trim() || DEFAULT_ENDPOINT;
const tex = String.raw;
type Question = {
  prompt: string;
  region: string;
  end: number;
  top: (x: number) => number;
  bottom?: (x: number) => number;
  vertical?: boolean;
  shift?: number;
  options: string[];
  correct: number;
  explanation: string;
};
const questions: Question[] = [
  {
    prompt: 'Al girar alrededor del eje y, ¿qué método usa las franjas verticales indicadas?',
    region: tex`0\le y\le 1+x,\quad 0\le x\le 2`,
    end: 2, top: x => 1 + x, vertical: true,
    options: [tex`\text{Discos con }dy`, tex`\text{Arandelas con }dy`, tex`\text{Casquillos con }dx`, tex`\text{Discos con }dx`],
    correct: 2, explanation: 'La franja es paralela al eje y. Su giro forma un casquillo de radio x.',
  },
  {
    prompt: '¿Qué integral representa el volumen por discos al girar alrededor del eje x?',
    region: tex`0\le y\le \sqrt{x},\quad 0\le x\le 4`,
    end: 4, top: Math.sqrt,
    options: [tex`\pi\int_0^4 x\,dx`, tex`\pi\int_0^4\sqrt x\,dx`, tex`2\pi\int_0^4 x\,dx`, tex`\pi\int_0^2 x^2\,dx`],
    correct: 0, explanation: 'El cuadrado del radio √x es x. Los límites se leen sobre el eje x.',
  },
  {
    prompt: '¿Qué integral de arandelas corresponde al giro alrededor de y = 2?',
    region: tex`x^2\le y\le x,\quad 0\le x\le 1`,
    end: 1, top: x => x, bottom: x => x*x, shift: 2,
    options: [tex`\pi\int_0^1(x-x^2)^2\,dx`, tex`\pi\int_0^1[(2-x)^2-(2-x^2)^2]\,dx`,
      tex`\pi\int_0^1(x^2-x^4)\,dx`, tex`\pi\int_0^1[(2-x^2)^2-(2-x)^2]\,dx`],
    correct: 3, explanation: 'El eje está arriba. La parábola es el borde más lejano y determina el radio exterior 2 − x².',
  },
  {
    prompt: 'Al girar alrededor del eje y, ¿cómo planteas el volumen por casquillos?',
    region: tex`0\le y\le\sin x,\quad 0\le x\le\pi`,
    end: Math.PI, top: Math.sin, vertical: true,
    options: [tex`\pi\int_0^\pi\sin^2 x\,dx`, tex`2\pi\int_0^\pi x\sin x\,dx`,
      tex`2\pi\int_0^\pi\sin x\,dx`, tex`\pi\int_0^\pi x\sin x\,dx`],
    correct: 1, explanation: 'Multiplica la circunferencia 2πx por la altura sen(x) y el espesor dx.',
  },
  {
    prompt: '¿Qué volumen exacto se obtiene al girar esta región alrededor del eje x?',
    region: tex`0\le y\le 2x,\quad 0\le x\le 3`,
    end: 3, top: x => 2*x,
    options: ['9\\pi', '18\\pi', '36\\pi', '108\\pi'],
    correct: 2, explanation: 'El cono tiene radio 6 y altura 3. Su volumen es π · 6² · 3 / 3.',
  },
];

function Diagram({ question: q, strips }: { question: Question; strips: boolean }) {
  const xs = Array.from({length: 101}, (_, i) => i*q.end/100);
  const max = Math.max(q.shift ?? 0, ...xs.map(q.top));
  const X = (x: number) => 48 + 300*x/q.end;
  const Y = (y: number) => 199 - 155*y/max;
  const bottom = q.bottom ?? (() => 0);
  const upper = xs.map(x => [X(x), Y(q.top(x))]);
  const lower = xs.map(x => [X(x), Y(bottom(x))]).reverse();
  const axis = q.vertical ? 'x = 0' : 'y = ' + (q.shift ?? 0);
  return (
    <svg viewBox="0 0 400 242" className="mx-auto w-full max-w-md" role="img" aria-label={'Región sombreada en azul. Eje de giro ' + axis}>
      {Array.from({length: 11}, (_, i) => <path key={i} stroke="#e2e8f0" d={'M'+(48+i*30)+' 30V199 M48 '+(199-i*15.5)+'H363'}/>)}
      <polygon points={[...upper,...lower].join(' ')} fill="#bfdbfe" stroke="#2563eb" strokeWidth="2.5"/>
      {strips && [.4,.8,1.2,1.6].map(x => <rect key={x} x={X(x)-4} y={Y(q.top(x))} width="8" height={199-Y(q.top(x))} fill="#059669"/>)}
      <path d="M24 199H375l-6 -4m6 4-6 4M48 213V16l-4 6m4-6 4 6" stroke="#475569" fill="none"/>
      <path d={q.vertical ? 'M48 18V209' : 'M25 '+Y(q.shift ?? 0)+'H373'} stroke="#d97706" strokeWidth="3" strokeDasharray="7 4"/>
      <g fill="#334155" fontSize="14">
        <text x="30" y="217">0</text><text x="344" y="219">{q.end === Math.PI ? 'π' : q.end}</text>
        <text x="22" y="48">{max}</text><text x="384" y="204">x</text><text x="32" y="16">y</text>
        <text x="72" y="21" fill="#92400e">Eje de giro · {axis}</text>
      </g>
    </svg>
  );
}

function clock(seconds: number) {
  return [Math.floor(seconds/60), seconds%60].map(n => String(n).padStart(2,'0'));
}

function attemptId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Local classroom networks may serve the app over HTTP.
  return Array.from(crypto.getRandomValues(new Uint8Array(18)), byte =>
    byte.toString(16).padStart(2, '0')).join('');
}

type Grade = { nombre: string; cedula_codigo: string; nota: string; tiempo: string };
type Result = { grade: Grade; id: string; hits: number };
const panel = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6';
const primary = 'min-h-11 cursor-pointer rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-500';

export default function SummativeEvaluation({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [start, setStart] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [page, setPage] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => questions.map(() => -1));
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<'idle'|'sending'|'sent'|'failed'>('idle');
  const sending = useRef(false);
  const finished = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  const ready = Boolean(name.trim() && code.trim());
  const q = questions[page];
  const complete = answers.every(answer => answer >= 0);

  useEffect(() => {
    if (start === null || result) return;
    const timer = window.setInterval(() => setSeconds(Math.floor((performance.now()-start)/1000)), 500);
    return () => clearInterval(timer);
  }, [start, result]);

  useEffect(() => {
    container.current?.scrollTo(0, 0);
  }, [page, start, result]);

  async function send(attempt: Result) {
    if (sending.current || status === 'sent') return;
    sending.current = true;
    setStatus('sending');
    try {
      const url = new URL(endpoint);
      url.searchParams.set('intento', attempt.id);
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(attempt.grade), signal: AbortSignal.timeout(25000),
      });
      setStatus('sent');
    } catch {
      setStatus('failed');
    } finally {
      sending.current = false;
    }
  }

  function finish() {
    if (start === null || !complete || finished.current) return;
    finished.current = true;
    const hits = questions.filter((item,i) => item.correct === answers[i]).length;
    const [minutes, sec] = clock(Math.floor((performance.now()-start)/1000));
    const attempt = {
      hits, id: attemptId(),
      grade: { nombre: name.trim(), cedula_codigo: code.trim(),
        nota: (hits*MAX_SCORE/questions.length).toFixed(1) + '/' + MAX_SCORE, tiempo: minutes+'m '+sec+'s' },
    };
    setResult(attempt);
    void send(attempt);
  }

  function back() {
    if (start !== null && !result && !window.confirm('¿Salir y descartar las respuestas de este intento?')) return;
    onBack();
  }

  return (
    <div ref={container} className="h-full overflow-y-auto bg-slate-50">
      <div className="mx-auto max-w-6xl px-3 pb-6 sm:px-6">
        <header className="flex items-center justify-between gap-2 text-sm font-semibold text-blue-700">
          <button className="flex min-h-11 cursor-pointer items-center gap-1" onClick={back} disabled={status === 'sending'}>
            <ArrowLeft size={16}/> Volver a Desafíos
          </button>
          {start !== null && !result && <span role="timer" className="flex items-center gap-2 tabular-nums"><Clock size={17}/>{clock(seconds).join(':')}</span>}
        </header>
        {start === null ? (
          <form className="mx-auto mt-4 grid max-w-xl gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            onSubmit={event => { event.preventDefault(); if (ready) setStart(performance.now()); }}>
            <h1 className="text-2xl font-bold tracking-tight text-blue-700">Evaluación Sumativa · Sólidos de Revolución</h1>
            <p className="text-sm leading-relaxed text-slate-600">Responde cinco preguntas de selección múltiple. El cronómetro empieza al iniciar. Puedes revisar tus respuestas antes de finalizar y enviar tu nota sobre {MAX_SCORE}.</p>
            <label className="grid gap-2 font-semibold">Nombre completo del estudiante
              <input required maxLength={150} autoComplete="name" className="rounded-xl border border-slate-300 p-3 font-normal" value={name} onChange={e => setName(e.target.value)}/>
            </label>
            <label className="grid gap-2 font-semibold">Código o Cédula
              <input required maxLength={80} className="rounded-xl border border-slate-300 p-3 font-normal" value={code} onChange={e => setCode(e.target.value)}/>
            </label>
            <button className={primary} disabled={!ready}>Iniciar evaluación</button>
          </form>
        ) : result ? (
          <section className={`${panel} max-w-6xl w-full mx-auto`}>
            <h1 className="text-2xl font-bold text-blue-700">Resultados de la evaluación</h1>
            <p className="my-3 font-semibold">{result.grade.nota} · {result.hits} de 5 aciertos · {result.grade.tiempo}</p>
            <div role="status" className="mb-4 text-sm">
              {status === 'sent' ? 'Solicitud de registro enviada. Confirmación en Google Sheets pendiente.' :
                status === 'failed' ? <>No se completó el envío. <button className={primary} onClick={() => send(result)}>Reintentar envío</button></> :
                'Enviando calificación…'}
            </div>
            <ol className="divide-y divide-slate-200">
              {questions.map((item,i) => (
                <li key={item.prompt} className="flex flex-col gap-2.5 py-4 text-sm md:flex-row md:items-center md:gap-5">
                  <strong className={`md:w-56 shrink-0 ${answers[i] === item.correct ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {i+1} · {answers[i] === item.correct ? 'Correcta' : 'Incorrecta'} · Elegiste {'ABCD'[answers[i]]}
                  </strong>
                  <div className="min-w-0 md:min-w-[260px] flex-1 py-1.5 overflow-x-auto overflow-y-hidden md:overflow-visible">
                    {'ABCD'[item.correct]} · <KatexBlock display={false} className="!overflow-visible py-1" tex={item.options[item.correct]}/>
                  </div>
                  <p className="flex-[1.3] text-slate-600 leading-relaxed">{item.explanation}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl font-bold text-blue-700">Evaluación Sumativa</h1>
              <nav aria-label="Preguntas" className="flex gap-1">
                {questions.map((item,i) => <button key={item.prompt} onClick={() => setPage(i)}
                  aria-current={page === i ? 'step' : undefined} aria-label={'Pregunta '+(i+1)+(answers[i]>=0?', respondida':'')}
                  className={'h-11 w-11 cursor-pointer rounded-xl border font-bold ' +
                    (answers[i]>=0 ? 'border-emerald-500 ' : 'border-slate-200 ') +
                    (page === i ? 'bg-amber-400 text-slate-900' : 'bg-white text-blue-700')}>{i+1}</button>)}
              </nav>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <section className={panel}>
                <h2 className="font-semibold">{page+1}. {q.prompt}</h2>
                <KatexBlock tex={q.region}/>
                <Diagram question={q} strips={page === 0}/>
              </section>
              <section className={panel}>
                <fieldset key={page} className="grid min-w-0 gap-2">
                  <legend className="mb-3 font-semibold text-blue-800">Selecciona una respuesta</legend>
                  {q.options.map((option,i) => (
                    <label key={option} className="flex min-h-[4.5rem] min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:text-base has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:outline-2 has-focus-visible:outline-blue-600">
                      <input className="sr-only" type="radio" name="answer" checked={answers[page] === i}
                        onChange={() => setAnswers(answers.map((value,index) => page === index ? i : value))}/>
                      <strong className="text-blue-700 shrink-0">{'ABCD'[i]}</strong>
                      <div className="min-w-0 flex-1 py-1 overflow-x-auto overflow-y-hidden md:overflow-visible">
                        <KatexBlock display={false} className="!overflow-visible py-1" tex={option}/>
                      </div>
                    </label>
                  ))}
                </fieldset>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button className="min-h-11 cursor-pointer font-semibold text-blue-700 disabled:text-slate-400" disabled={!page} onClick={() => setPage(page-1)}>Anterior</button>
                  {page < questions.length-1 && <button className={primary} onClick={() => setPage(page+1)}>Siguiente</button>}
                  {(complete || page === questions.length-1) && <button className={primary} disabled={!complete} onClick={finish}>Finalizar y enviar calificación</button>}
                </div>
                {!complete && page === questions.length-1 && <p className="mt-2 text-sm">Faltan respuestas. Revisa las preguntas sin borde verde.</p>}
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
