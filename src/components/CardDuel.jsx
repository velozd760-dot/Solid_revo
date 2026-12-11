import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Toaster, toast } from 'sonner';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import { extraBatches } from '../math/challengeBatches';
import ProfileIllustration from './ProfileIllustration';
import KatexBlock from './KatexBlock';
import { playError, playSuccess, playVictory } from '../utils/soundEngine';

/* ==========================================================================
   ILUSTRACIONES SVG GENERADAS POR CÓDIGO ("Gráfica 2D" y "Sólido 3D")
   ========================================================================== */

const Graph2DSvg = memo(function Graph2DSvg({ variant, compact = false }) {
  const heightClass = compact ? 'h-10' : 'h-12 xl:h-14';

  if (variant === 'semicircle') {
    return (
      <svg viewBox="0 0 190 92" className={`w-full ${heightClass}`} fill="none" aria-hidden="true">
        <line x1="14" y1="74" x2="176" y2="74" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="95" y1="8" x2="95" y2="84" stroke="#94a3b8" strokeWidth="1.5" />
        <path
          d="M 39 74 A 56 56 0 0 1 151 74 Z"
          fill="rgba(37, 99, 235, 0.20)"
          stroke="#2563eb"
          strokeWidth="2.4"
        />
        <rect x="109" y="27" width="9" height="47" fill="rgba(251, 191, 36, 0.80)" stroke="#d97706" strokeWidth="1.2" />
        <line x1="14" y1="74" x2="176" y2="74" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="134" y="24" fill="#1d4ed8" fontSize="10.5" fontWeight="700" fontFamily="monospace">
          √(4−x²)
        </text>
        <text x="33" y="86" fill="#64748b" fontSize="9.5" fontFamily="monospace">
          -2
        </text>
        <text x="148" y="86" fill="#64748b" fontSize="9.5" fontFamily="monospace">
          2
        </text>
      </svg>
    );
  }

  if (variant === 'cone-line') {
    return (
      <svg viewBox="0 0 190 92" className={`w-full ${heightClass}`} fill="none" aria-hidden="true">
        <line x1="20" y1="74" x2="172" y2="74" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="30" y1="10" x2="30" y2="84" stroke="#94a3b8" strokeWidth="1.5" />
        <path
          d="M 30 74 L 156 18 L 156 74 Z"
          fill="rgba(37, 99, 235, 0.20)"
          stroke="#2563eb"
          strokeWidth="2.4"
        />
        <rect x="106" y="40" width="9" height="34" fill="rgba(251, 191, 36, 0.80)" stroke="#d97706" strokeWidth="1.2" />
        <line x1="20" y1="74" x2="172" y2="74" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="68" y="30" fill="#1d4ed8" fontSize="10.5" fontWeight="700" fontFamily="monospace">
          f(x) = 0.5x
        </text>
        <text x="152" y="86" fill="#64748b" fontSize="9.5" fontFamily="monospace">
          4
        </text>
      </svg>
    );
  }

  // two-curves: f(x)=sqrt(x) y g(x)=x^2 en [0, 1]
  return (
    <svg viewBox="0 0 190 92" className={`w-full ${heightClass}`} fill="none" aria-hidden="true">
      <line x1="22" y1="76" x2="170" y2="76" stroke="#94a3b8" strokeWidth="1.5" />
      <line x1="32" y1="10" x2="32" y2="84" stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M 32 76 Q 68 22 150 16 Q 108 68 32 76 Z" fill="rgba(37, 99, 235, 0.22)" />
      <path d="M 32 76 Q 68 22 150 16" stroke="#2563eb" strokeWidth="2.4" />
      <path d="M 32 76 Q 108 68 150 16" stroke="#6366f1" strokeWidth="2.2" />
      <rect x="86" y="35" width="9" height="24" fill="rgba(251, 191, 36, 0.82)" stroke="#d97706" strokeWidth="1.2" />
      <text x="58" y="22" fill="#1d4ed8" fontSize="10" fontWeight="700" fontFamily="monospace">
        √x
      </text>
      <text x="114" y="64" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="monospace">
        x²
      </text>
    </svg>
  );
});

const Solid3DSvg = memo(function Solid3DSvg({ variant, compact = false }) {
  const heightClass = compact ? 'h-10' : 'h-12 xl:h-14';

  if (variant === 'sphere') {
    return (
      <svg viewBox="0 0 190 92" className={`w-full ${heightClass}`} fill="none" aria-hidden="true">
        <line x1="12" y1="46" x2="178" y2="46" stroke="#e11d48" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="95" cy="46" r="34" fill="rgba(59, 130, 246, 0.22)" stroke="#2563eb" strokeWidth="2.2" />
        <ellipse cx="95" cy="46" rx="13" ry="34" fill="rgba(251, 191, 36, 0.45)" stroke="#f59e0b" strokeWidth="2" />
        <ellipse cx="95" cy="46" rx="34" ry="11" stroke="#60a5fa" strokeWidth="1.4" strokeDasharray="3 3" />
        <text x="136" y="22" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="monospace">
          Esfera 3D
        </text>
      </svg>
    );
  }

  // paraboloid (Trompeta parabólica)
  return (
    <svg viewBox="0 0 190 92" className={`w-full ${heightClass}`} fill="none" aria-hidden="true">
      <line x1="12" y1="46" x2="178" y2="46" stroke="#e11d48" strokeWidth="1.5" strokeDasharray="4 3" />
      <path
        d="M 34 46 Q 78 13 148 13 L 148 79 Q 78 79 34 46 Z"
        fill="rgba(59, 130, 246, 0.22)"
        stroke="#2563eb"
        strokeWidth="2.2"
      />
      <ellipse cx="148" cy="46" rx="11" ry="33" fill="rgba(147, 197, 253, 0.45)" stroke="#1d4ed8" strokeWidth="2" />
      <ellipse cx="102" cy="46" rx="8" ry="25" fill="rgba(251, 191, 36, 0.55)" stroke="#f59e0b" strokeWidth="2" />
      <text x="30" y="21" fill="#1d4ed8" fontSize="10" fontWeight="700" fontFamily="monospace">
        Trompeta 3D
      </text>
    </svg>
  );
});

/* ==========================================================================
   4 DESAFÍOS CONCEPTUALES Y 8 CARTAS (2 POR PROBLEMA)
   ========================================================================== */

const CHALLENGE_GROUPS = [
  {
    groupId: 'esfera',
    title: '1. Esfera de Revolución',
    method: 'Método de Discos',
    subtitle: 'Semicírculo f(x) = √(4 − x²) en [−2, 2] sobre eje y = 0',
  },
  {
    groupId: 'cono',
    title: '2. Cono Recto',
    method: 'Método de Discos',
    subtitle: 'Recta generatriz f(x) = 0.5x en [0, 4] sobre eje y = 0',
  },
  {
    groupId: 'paraboloide',
    title: '3. Trompeta Parabólica',
    method: 'Método de Discos',
    subtitle: 'Curva radical f(x) = √x en [0, 4] sobre eje y = 0',
  },
  {
    groupId: 'arandela',
    title: '4. Arandela entre dos Curvas',
    method: 'Método de Arandelas',
    subtitle: 'Región entre f(x) = √x y g(x) = x² en [0, 1] sobre y = 0',
  },
];

const INITIAL_CARDS = [
  // Problema 1: Esfera (Gráfica 2D + Sólido 3D)
  {
    id: 'card-esfera-2d',
    groupId: 'esfera',
    category: 'Gráfica 2D',
    svgType: '2d',
    variant: 'semicircle',
    caption: 'Región f(x) = √(4 − x²) en [−2, 2]',
  },
  {
    id: 'card-esfera-3d',
    groupId: 'esfera',
    category: 'Sólido 3D',
    svgType: '3d',
    variant: 'sphere',
    caption: 'Esfera maciza · V = (32/3)π u³',
  },

  // Problema 2: Cono (Gráfica 2D + Fórmula Integral)
  {
    id: 'card-cono-2d',
    groupId: 'cono',
    category: 'Gráfica 2D',
    svgType: '2d',
    variant: 'cone-line',
    caption: 'Triángulo generatriz f(x) = 0.5x en [0, 4]',
  },
  {
    id: 'card-cono-int',
    groupId: 'cono',
    category: 'Fórmula Integral',
    tex: 'V = \\pi \\int_{0}^{4} (0.5x)^{2}\\,dx = \\frac{16}{3}\\pi',
    caption: 'Discos: R(x) = 0.5x en [0, 4]',
  },

  // Problema 3: Trompeta Parabólica (Sólido 3D + Fórmula Integral)
  {
    id: 'card-parab-3d',
    groupId: 'paraboloide',
    category: 'Sólido 3D',
    svgType: '3d',
    variant: 'paraboloid',
    caption: 'Campana parabólica · V = 8π u³',
  },
  {
    id: 'card-parab-int',
    groupId: 'paraboloide',
    category: 'Fórmula Integral',
    tex: 'V = \\pi \\int_{0}^{4} \\left(\\sqrt{x}\\right)^{2} dx = 8\\pi',
    caption: 'Integrando lineal R(x)² = x',
  },

  // Problema 4: Arandela entre dos curvas (Gráfica 2D + Fórmula Integral)
  {
    id: 'card-aran-2d',
    groupId: 'arandela',
    category: 'Gráfica 2D',
    svgType: '2d',
    variant: 'two-curves',
    caption: 'Región acotada por √x y x² en [0, 1]',
  },
  {
    id: 'card-aran-int',
    groupId: 'arandela',
    category: 'Fórmula Integral',
    tex: 'V = \\pi \\int_{0}^{1} \\left[(\\sqrt{x})^{2} - (x^{2})^{2}\\right] dx',
    caption: 'Volumen entre las curvas · V = 3π/10 u³',
  },
];

const batches = [{ groups: CHALLENGE_GROUPS, cards: INITIAL_CARDS }, ...extraBatches];
const batchKey = 'solid_revo_last_challenge_batch';

function lastBatch() {
  try { return sessionStorage.getItem(batchKey); } catch { return null; }
}

function deal(previous) {
  const candidates = batches.map((_, i) => i).filter(i => String(i) !== String(previous));
  const index = candidates[Math.floor(Math.random() * candidates.length)];
  const { groups, cards } = batches[index];
  return { index, groups, deck: shuffleCards(cards) };
}
function shuffleCards(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ==========================================================================
   CONTENIDO VISUAL DE CADA CARTA
   ========================================================================== */

const CardInnerContent = memo(function CardInnerContent({ card, compact = false }) {
  return (
    <div className="w-full h-full flex flex-col justify-between gap-1 select-none min-h-0">
      <span className="text-xs font-semibold text-slate-500">{card.category}</span>
      <div className="my-auto flex flex-col items-center justify-center w-full text-center min-h-0 overflow-hidden">
        {card.profile && <ProfileIllustration card={card} compact={compact} />}
        {!card.profile && card.svgType === '2d' && <Graph2DSvg variant={card.variant} compact={compact} />}
        {!card.profile && card.svgType === '3d' && <Solid3DSvg variant={card.variant} compact={compact} />}
        {card.tex && (
          <div
            className={`w-full ${
              compact ? 'py-1 px-2' : 'py-1.5 px-2.5'
            } rounded-lg bg-slate-50/90 border border-slate-200/70 text-slate-800 flex items-center justify-center overflow-x-auto overflow-y-hidden`}
          >
            <KatexBlock
              display={false}
              tex={card.tex}
              className={`${compact ? 'text-[11px]' : 'text-xs xl:text-sm'} whitespace-nowrap`}
            />
          </div>
        )}
      </div>

      {card.caption && (
        <p className="text-xs text-slate-500 text-center leading-tight">
          {card.caption}
        </p>
      )}
    </div>
  );
});

/* ==========================================================================
   CARTA INTERACTIVA HÍBRIDA (CLICK-TO-PLACE + DRAG & DROP)
   ========================================================================== */

function DuelCard({ card, staged = false, disabled = false, onClick }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: card.id, data: { card, staged }, disabled,
  });
  return (
    <button disabled={disabled} ref={setNodeRef} {...attributes} {...listeners} onClick={onClick}
      aria-label={(staged ? 'Quitar ' : 'Colocar ') + card.category + ' · ' + card.caption}
      className={'min-w-0 w-full rounded-xl border border-slate-200 bg-white p-2 text-left shadow-sm transition-shadow hover:border-blue-400 hover:shadow-md cursor-grab disabled:cursor-default active:cursor-grabbing ' +
        (isDragging ? 'opacity-30' : '')}>
      <CardInnerContent card={card}/>
    </button>
  );
}

function Slot({ index, card, locked, remove }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'slot-' + index, data: { index }, disabled: !!card });
  return (
    <div ref={setNodeRef} className={'grid min-h-[130px] min-w-0 flex-1 items-stretch rounded-xl border-2 ' +
      (locked ? 'border-emerald-300 bg-emerald-50 p-3' : isOver ? 'border-blue-400 bg-blue-50' : 'border-dashed border-slate-300 bg-slate-50/50')}>
      {locked ? <CardInnerContent card={card}/> : card ?
        <DuelCard staged card={card} onClick={remove}/> :
        <span className="self-center p-3 text-center text-sm text-slate-500">Ranura {index + 1} · Arrastra o haz clic en una carta</span>}
    </div>
  );
}

function Prompt({ subtitle }) {
  return subtitle.split(/(\[[^\]]+\]|(?:[fg]\(x\)|y) = .*?(?= en | e y | y g|$))/g).map((part, i) => {
    if (!part.includes(' = ') && !part.startsWith('[')) return part;
    const tex = part.replaceAll('−', '-').replaceAll('²', '^2').replaceAll('π', '\\pi')
      .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}').replace('√x', '\\sqrt{x}').replace('sen(x)', '\\sin(x)');
    return <KatexBlock key={i} display={false} tex={tex}/>;
  });
}

const CardDuel = memo(function CardDuel({ onNavigate, onBack }) {
  const confettiCanvasRef = useRef(null);
  const [round, setRound] = useState(() => deal(lastBatch()));
  const { index, groups, deck } = round;
  useEffect(() => {
    try { sessionStorage.setItem(batchKey, String(index)); } catch { /* Almacenamiento opcional. */ }
  }, [index]);
  const [placedByGroup, setPlacedByGroup] = useState(() => ({}));
  const [activeCard, setActiveCard] = useState(null);
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState([null, null]);
  const [checked, setChecked] = useState(false);
  const [dragTilt, setDragTilt] = useState(2);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    })
  );

  // Contadores reactivos
  const matchedPairsCount = useMemo(
    () =>
      groups.filter((g) => (placedByGroup[g.groupId]?.length || 0) === 2).length,
    [placedByGroup, groups]
  );

  const lockedIds = useMemo(() => {
    const ids = new Set();
    Object.values(placedByGroup).forEach((arr) => arr.forEach((c) => ids.add(c.id)));
    return ids;
  }, [placedByGroup]);

  const availableCards = useMemo(
    () => deck.filter((c) => !lockedIds.has(c.id)),
    [deck, lockedIds]
  );

  const group = groups[page];
  const confirmed = placedByGroup[group.groupId] || [];
  const slots = [0, 1].map(i => confirmed[i] || draft[i]);
  const complete = confirmed.length === 2;
  const ready = !complete && slots.every(Boolean);

  const fireVictoryCelebration = useCallback(() => {
    playVictory();
    const colors = ['#2563eb', '#10b981', '#fbbf24', '#fde047', '#ffffff'];
    const fire = confettiCanvasRef.current
      ? confetti.create(confettiCanvasRef.current, { resize: true, useWorker: true })
      : confetti;

    fire({
      particleCount: 70,
      angle: 60,
      spread: 65,
      origin: { x: 0.08, y: 0.9 },
      colors,
    });
    fire({
      particleCount: 70,
      angle: 120,
      spread: 65,
      origin: { x: 0.92, y: 0.9 },
      colors,
    });

  }, []);

  function changePage(next) {
    setPage(next);
    setDraft([null, null]);
    setChecked(false);
  }

  function stage(card, slot = slots.findIndex(item => !item)) {
    if (slot < 0 || slots[slot] || slots.includes(card)) return;
    setChecked(false);
    setDraft(draft.map((item, i) => i === slot ? card : item));
  }

  function remove(card) {
    setDraft(draft.map(item => item === card ? null : item));
  }

  function checkCards() {
    if (!ready) return;
    const submitted = draft.filter(Boolean);
    const matches = submitted.filter(card => card.groupId === group.groupId);
    const updated = [...confirmed, ...matches];
    setPlacedByGroup({ ...placedByGroup, [group.groupId]: updated });
    setDraft([null, null]);
    setChecked(true);
    if (matches.length) playSuccess();
    if (matches.length < submitted.length) playError();
    if (updated.length === 2 && matchedPairsCount + 1 === groups.length) {
      fireVictoryCelebration();
    }
  }

  function handleDragEnd({ active, over }) {
    setActiveCard(null);
    const { card, staged } = active.data.current;
    if (staged) {
      if (!over) remove(card);
    } else if (over) stage(card, over.data.current.index);
  }

  const handleResetGame = useCallback((e) => {
    e?.stopPropagation();
    setPlacedByGroup({});
    setActiveCard(null);
    changePage(0);
    setRound(deal(index));
    toast('Nuevo desafío con 8 cartas', {
      duration: 2000,
    });
  }, [index]);

  return (
    <div
      className="mx-auto w-full max-w-6xl px-3 pb-5 sm:px-6"
    >
      {/* Lienzo de confeti */}
      <canvas
        ref={confettiCanvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full z-50"
      />
      <Toaster position="bottom-right" richColors closeButton />

      {matchedPairsCount === groups.length ? (
        <section className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Trophy className="text-amber-500" size={44} aria-hidden/>
          <h1 className="text-2xl font-bold text-blue-700">¡4 de 4 desafíos resueltos con éxito!</h1>
          <p className="text-slate-600">Práctica completada. Has asociado las ocho cartas con sus sólidos.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button className="rounded-xl bg-amber-400 px-4 py-3 font-semibold" onClick={handleResetGame}>Reiniciar partida</button>
            <button className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white" onClick={() => onNavigate('simulator')}>Probar en el Simulador 3D</button>
          </div>
        </section>
      ) : <>
      <header className="sticky top-0 z-20 flex items-center justify-between bg-slate-50 text-sm font-semibold text-blue-700">
        <button autoFocus className="flex min-h-11 cursor-pointer items-center gap-1" onClick={onBack}>
          <ArrowLeft size={16}/> Volver a Desafíos
        </button>
        <button className="flex min-h-11 cursor-pointer items-center gap-1" onClick={handleResetGame}>
          <RotateCcw size={16}/> Reiniciar
        </button>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2 py-2">
        <h1 className="text-2xl font-bold tracking-tight text-blue-700">Duelo de cartas</h1>
        <nav aria-label="Retos del duelo" className="flex gap-1">
          {groups.map(({ groupId }, i) => {
            const done = placedByGroup[groupId]?.length === 2;
            return <button key={groupId} onClick={() => changePage(i)} disabled={i === page}
              aria-current={page === i ? 'step' : undefined} aria-label={'Reto ' + (i + 1) + (done ? ', completado' : '')}
              className={'h-11 w-10 rounded-xl border font-bold enabled:cursor-pointer ' +
                (done ? 'border-emerald-500 ring-1 ring-emerald-500 ' : 'border-slate-200 ') +
                (page === i ? 'bg-amber-400 text-slate-900' : 'bg-white text-blue-700')}>
              {i + 1}
            </button>;
          })}
        </nav>
      </div>
      <p className="mb-3 text-sm leading-relaxed text-slate-700">
        <strong>Reto {page + 1} · {group.title.replace(/^\d+\.\s*/, '')}.</strong> <Prompt subtitle={group.subtitle}/>
      </p>
      <DndContext sensors={sensors}
        onDragStart={({ active }) => {
          setActiveCard(active.data.current.card);
          setDragTilt(Math.random() * 5 - 2.5);
        }}
        onDragEnd={handleDragEnd} onDragCancel={() => setActiveCard(null)}>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6 lg:[@media(max-height:850px)]:py-3">
            <h2 className="text-sm font-semibold text-slate-600">{group.method}</h2>
            {slots.map((card, i) => <Slot key={i} index={i} card={card} locked={!!confirmed[i]} remove={() => remove(card)}/>)}
            <button onClick={checkCards} disabled={!ready}
              className="min-h-11 rounded-xl bg-blue-600 font-semibold text-white enabled:cursor-pointer enabled:hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500">
              Comprobar cartas
            </button>
            <p role="status" className={'text-sm ' + (complete ? 'text-emerald-700' : checked ? 'text-rose-700' : 'text-slate-600')}>
              {complete ? '¡Correcto! Ambas cartas corresponden al reto.' :
                checked ? confirmed.length ? 'Una carta correcta. Prueba otra para la ranura libre.' : 'Revisa las dos cartas e inténtalo de nuevo.' :
                ready ? 'Comprueba la pareja o pulsa una carta para retirarla.' : 'Coloca dos cartas en las ranuras.'}
            </p>
          </section>
          <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6 lg:[@media(max-height:850px)]:py-3">
            <h2 className="font-semibold text-blue-900">Cartas disponibles</h2>
                <div className="grid grid-cols-2 gap-3.5 lg:[@media(max-height:850px)]:gap-2 lg:[@media(max-height:850px)]:[&_button]:py-1 lg:[@media(max-height:850px)]:[&_svg]:max-h-10">
                  {availableCards.filter(card => !draft.includes(card)).map(card => (
                    <DuelCard key={card.id} disabled={ready || complete} card={card} onClick={() => stage(card)}/>
                  ))}
                </div>
          </section>
        </div>

        {/* Overlay flotante con físicas de resorte al arrastrar */}
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }}>
          {activeCard ? (
            <motion.div
              initial={{ scale: 1, rotate: 0 }}
              animate={{ scale: 1.05, rotate: dragTilt }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="bg-white rounded-xl border-2 border-amber-400 ring-4 ring-amber-300/40 shadow-lg p-3 min-h-[120px] flex flex-col justify-between cursor-grabbing w-72 transform-gpu will-change-transform"
            >
              <CardInnerContent card={activeCard} />
            </motion.div>
          ) : null}
        </DragOverlay>
      </DndContext>
      </>}
    </div>
  );
});

export default CardDuel;
