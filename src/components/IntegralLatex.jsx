import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Clipboard, Calculator, AlertTriangle, ChevronDown, Info } from 'lucide-react';
import KatexBlock from './KatexBlock';
import { GLASS, GLASS_INNER } from './GlassCard';

const COLOR = {
  indigo: 'text-blue-900',
  cyan: 'text-blue-800',
  emerald: 'text-slate-800',
  amber: 'text-amber-900',
  slate: 'text-slate-800',
};

const AccordionStep = memo(function AccordionStep({
  index,
  n,
  title,
  formulas,
  color = 'slate',
  isOpen,
  onToggle,
}) {
  const handleClick = useCallback(() => {
    onToggle(index);
  }, [index, onToggle]);

  return (
    <div className={`${GLASS_INNER} rounded-xl border transition-colors hover:border-blue-200`}>
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={isOpen}
        className="w-full min-h-[44px] md:min-h-9 px-2.5 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
      >
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center justify-center size-5 rounded-full text-[11px] font-bold bg-blue-600 text-white shrink-0">
            {n}
          </span>
          <span className="leading-tight">{title}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600' : ''
          }`}
        />
      </button>

      <div
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-2.5 pb-2.5 pt-0.5 border-t border-slate-100">
            {formulas.map((tex, i) => <KatexBlock key={i} tex={tex} className={`text-sm ${COLOR[color]}`} />)}
          </div>
        </div>
      </div>
    </div>
  );
});

const IntegralLatex = memo(function IntegralLatex({
  steps,
  fullVolume,
  currentVolume,
  angleFraction,
  warning,
}) {
  const isWashers = steps.method === 'washers';

  const [openSteps, setOpenSteps] = useState({ 0: true });
  const handleToggleStep = useCallback((index) => {
    setOpenSteps((previous) => ({ ...previous, [index]: !previous[index] }));
  }, []);

  const derivationRows = useMemo(() => [
    { title: 'Fórmula general', formulas: [steps.general], color: 'indigo' },
    { title: isWashers ? 'Radios R(x) y r(x)' : 'Radio y altura de la capa', formulas: [steps.radii] },
    { title: 'Sustitución de límites', formulas: [steps.substituted, steps.integrandSimplified] },
    { title: steps.antiderivative ? 'Antiderivada F(x)' : 'Evaluación en los límites',
      formulas: [steps.antiderivative, steps.evaluated] },
  ].map(row => ({ ...row, formulas: row.formulas.filter(Boolean) }))
    .filter(row => row.formulas.length), [isWashers, steps]);

  const exactResultRow = useMemo(() => {
    if (steps.exact) return { title: 'Resultado exacto', tex: steps.exact };
    if (steps.rationalHint) {
      return { title: 'Resultado ≈ en términos de π', tex: steps.rationalHint };
    }
    return null;
  }, [steps.exact, steps.rationalHint]);

  const [copyStatus, setCopyStatus] = useState('');
  const procedure = [
    steps.title,
    ...derivationRows.map((row, i) => [i + 1 + '. ' + row.title, ...row.formulas].join('\n')),
    ...(steps.notes || []),
    warning,
    exactResultRow?.tex,
    'V ≈ ' + fullVolume.toFixed(4) + ' u³',
  ].filter(Boolean).join('\n\n');

  useEffect(() => {
    if (copyStatus !== 'Copiado') return;
    const timer = setTimeout(() => setCopyStatus(''), 1800);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  async function copyProcedure() {
    try {
      await navigator.clipboard.writeText(procedure);
      setCopyStatus('Copiado');
    } catch {
      setCopyStatus('manual');
    }
  }

  return (
    <div
      translate="no"
      className={`${GLASS} notranslate md:h-full md:overflow-y-auto md:overscroll-contain motion-safe:scroll-smooth p-3 xl:p-4 text-slate-800 space-y-2`}
    >
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
        <Calculator className="w-4 h-4 text-blue-600 shrink-0" />
        <h2 className="text-sm font-bold tracking-tight text-blue-950 leading-snug">
          {steps.title ?? 'Planteamiento del volumen'}
        </h2>
      </div>

      {warning && (
        <div className="flex gap-2 items-start text-[11px] text-amber-900 bg-amber-50 border border-amber-300 rounded-lg p-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
          <span>{warning}</span>
        </div>
      )}

      <div className="space-y-2">
        {derivationRows.map((row, i) => {
          const stepOpen = Boolean(openSteps[i]);
          return (
            <AccordionStep
              key={row.title}
              index={i}
              n={i + 1}
              isOpen={stepOpen}
              onToggle={handleToggleStep}
              {...row}
            />
          );
        })}
      </div>

      {steps.notes?.map((note) => (
        <div key={note} className="flex gap-2 items-start text-[11px] text-slate-500 italic">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
          <span>{note}</span>
        </div>
      ))}

      <div className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
        <h3 className="text-sm font-bold">{exactResultRow?.title ?? 'Resultado numérico'}</h3>
        {exactResultRow && <KatexBlock tex={exactResultRow.tex} className="text-base text-amber-950" />}
        <p className="text-center text-sm tabular-nums" title="Volumen de la vuelta completa">
          <KatexBlock display={false} tex={'V\\approx ' + fullVolume.toFixed(4) + '\\,\\mathrm{u}^3'}/>
        </p>
        {angleFraction < .999 && <p className="text-center text-xs text-blue-800">
          Volumen parcial · {currentVolume.toFixed(4)} u³ ({Math.round(angleFraction * 100)} %)
        </p>}
        <button type="button" aria-label="Copiar procedimiento" onClick={copyProcedure}
          className="mt-2 flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:border-amber-400">
          <Clipboard size={14}/><span role="status">{copyStatus === 'Copiado' ? 'Copiado' : 'Copiar procedimiento'}</span>
        </button>
        {copyStatus === 'manual' && <textarea readOnly aria-label="Procedimiento para copiar"
          onFocus={event => event.target.select()} className="w-full rounded-lg bg-white p-2 text-xs" value={procedure}/>}
      </div>
    </div>
  );
});

export default IntegralLatex;
