import React, { memo } from 'react';

export default memo(function ProfileIllustration({ card, compact }) {
  const { a, b, outer, inner = () => 0 } = card.profile;
  const planar = card.svgType === '2d';
  const points = Array.from({ length: 49 }, (_, i) => {
    const x = a + (b - a) * i / 48;
    return { x, top: outer(x), bottom: inner(x) };
  });
  const radius = Math.max(...points.map(p => p.top));
  const scale = Math.min(130 / (b - a), (planar ? 56 : 33) / radius);
  const px = x => 95 + (x - (a + b) / 2) * scale;
  const baseline = planar ? 73 : 46;
  const upper = points.map(p => [px(p.x), baseline - scale * p.top]);
  const lower = points.map(p => [px(p.x), baseline + scale * (planar ? -p.bottom : p.top)]);
  const sample = points[30];
  const sliceHeight = sample.top * scale;
  const end = points.at(-1);
  const label = value => value === Math.PI ? 'π' : value;
  return (
    <svg viewBox="0 0 190 92" aria-hidden="true" className={'w-full ' + (compact ? 'h-10' : 'h-12 xl:h-14')}>
      {planar && <path d={`M${px(0)} 8V80`} stroke="#94a3b8" />}
      <polygon points={[...upper, ...lower.reverse()].map(p => p.join(',')).join(' ')}
        stroke="#2563eb" strokeWidth="2.2" fill="#bfdbfe" />
      <path d={`M12 ${baseline}H178`} stroke="#e11d48" strokeDasharray="4 3" />
      {planar ? <>
        <rect x={px(sample.x) - 3} y={baseline - sliceHeight} width="6"
          height={sliceHeight - sample.bottom * scale} fill="#fbbf24" stroke="#d97706" />
        {[a, b].map(x => <text key={x} x={px(x)} y="88" textAnchor="middle" fill="#475569" fontSize="11">{label(x)}</text>)}
      </> : <>
        {[points[0], end].filter(p => p.top > 0.001).map(p => <ellipse key={p.x} cx={px(p.x)} cy={baseline}
          rx={p.top * scale * 0.24} ry={p.top * scale} fill="#93c5fd" stroke="#2563eb" />)}
        <ellipse cx={px(sample.x)} cy={baseline} rx={sliceHeight * 0.24} ry={sliceHeight}
          fill="#fbbf2488" stroke="#d97706" strokeWidth="1.6" />
      </>}
    </svg>
  );
});
