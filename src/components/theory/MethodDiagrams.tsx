import { memo } from 'react';
import { end, inner, outer } from './methodsModel';
import type { Dimension, Method, Slice } from './methodsModel';

const plotX = (x: number) => 34 + x * 62;
const plotY = (y: number) => 142 - y * 37;
const plotBottom = plotY(0);

function ovalPath(x: number, y: number, rx: number, ry: number) {
  return ['M', x - rx, y, 'a', rx, ry, 0, 1, 0, rx * 2, 0, 'a', rx, ry, 0, 1, 0, -rx * 2, 0, 'Z'].join(' ');
}

function annulus(x: number, y: number, rx: number, ry: number, hole: number) {
  return ovalPath(x, y, rx, ry) + (hole > 0 ? ' ' + ovalPath(x, y, rx * hole, ry * hole) : '');
}

export const PartitionDiagrams = memo(function PartitionDiagrams({ method, slices }: { method: Method; slices: Slice[] }) {
  const isShell = method === 'shells';
  const isWasher = method === 'washers';
  return (
    <div className='grid min-w-0 gap-3 sm:grid-cols-2'>
      <figure className='theory-method-figure'>
        <svg className='block w-full' viewBox='0 0 312 168' role='img' aria-label='Perfil plano y rectángulos de punto medio'>
          <path d='M24 142H297m-5-4 5 4-5 4M34 150V12m-4 5 4-5 4 5' fill='none' stroke='var(--theory-svg-axis)' />
          {slices.map(({ left, dx, radius, hole }, index) => (
            <rect key={index} x={plotX(left)} y={plotY(radius)} width={dx * 62} height={(radius - hole) * 37}
              fill={index===Math.floor(slices.length/2)?'#FACC15':'var(--theory-svg-surface)'} fillOpacity={index===Math.floor(slices.length/2)?.85:.23} stroke='var(--theory-svg-line)' strokeOpacity='.68' strokeWidth='.65' />
          ))}
          <path d={['M', plotX(0), plotY(outer(0)), 'L', plotX(end), plotY(outer(end))].join(' ')} stroke='var(--theory-svg-line)' strokeWidth='2' />
          {isWasher && <path d={['M', plotX(0), plotY(inner(0)), 'L', plotX(end), plotY(inner(end))].join(' ')} stroke='var(--theory-svg-gold)' strokeWidth='2' />}
          <path d={isShell ? 'M34 142V14' : 'M34 142H292'} stroke='var(--theory-svg-gold)' strokeDasharray='4 4' />
          <g fill='var(--theory-svg-axis)' fontSize='11'><text x='23' y={plotBottom + 14}>0</text><text x='279' y={plotBottom + 14}>4</text><text x='300' y='146'>x</text><text x='23' y='15'>y</text></g>
        </svg>
        <figcaption>Perfil y {slices.length} tiras {isShell ? 'paralelas' : 'perpendiculares'} al eje dorado</figcaption>
      </figure>
      <figure className='theory-method-figure'>
        <svg className='block w-full' viewBox='0 0 312 168' role='img'
          aria-label={isShell ? 'Casquillos cilíndricos concéntricos' : isWasher ? 'Arandelas apiladas sobre el eje' : 'Discos apilados sobre el eje'}>
          <path d={isShell ? 'M156 8V156' : 'M20 84H295'} stroke='var(--theory-svg-gold)' strokeDasharray='4 5' />
          {slices.slice().reverse().map(({ left, dx, radius, hole }, index) => {
            if (isShell) {
              const rx = (left + dx) * 31;
              const ry = rx * .24;
              const y = 119 - radius * 25;
              const ratio = left / (left + dx);
              return (
                <g key={index} stroke='var(--theory-svg-line)' strokeOpacity='.72' strokeWidth='.72'>
                  <path d={['M', 156 - rx, y, 'V119', 'a', rx, ry, 0, 0, 0, rx * 2, 0, 'V', y].join(' ')}
                    fill='var(--theory-svg-side)' fillOpacity='.22' />
                  <path d={annulus(156, y, rx, ry, ratio)} fill='var(--theory-svg-surface)' fillRule='evenodd' fillOpacity='.42' />
                </g>
              );
            }
            const x = 42 + left * 55;
            const thickness = dx * 55;
            const height = radius * 20;
            const face = annulus(x, 84, height * .24, height, hole / radius);
            return (
              <g key={index} stroke='var(--theory-svg-line)' strokeWidth='.72' strokeOpacity='.78'>
                <path d={['M', x, 84 - height, 'h', thickness, 'a', height * .24, height, 0, 0, 1, 0, height * 2, 'h', -thickness].join(' ')}
                  fill='var(--theory-svg-side)' />
                <path d={face} fill='var(--theory-svg-face)' fillRule='evenodd' />
              </g>
            );
          })}
        </svg>
        <figcaption>{isShell ? 'Capas cilíndricas de radio creciente' : 'Secciones apiladas en la dirección del eje'}</figcaption>
      </figure>
    </div>
  );
});

export function DifferentialDiagram({ method, active }: { method: Method; active: Dimension | null }) {
  return (
    <svg className='mx-auto block w-full max-w-[420px]' viewBox='0 0 348 154' role='img'
      aria-label={method === 'shells' ? 'Casquillo abierto verticalmente y desplegado como lámina de largo, alto y grosor' : 'Sección con sus radios y espesor'}>
      {method === 'shells' ? (
        <>
          <path d='M32 44v61a41 13 0 0 0 82 0V44' fill='var(--theory-svg-side)' stroke='var(--theory-svg-line)' />
          <path d={annulus(73, 44, 41, 13, .78)} fill='var(--theory-svg-face)' fillRule='evenodd' stroke='var(--theory-svg-line)' />
          <path d='M73 57v61' stroke='var(--theory-svg-gold)' strokeDasharray='3 4' />
          <path d='M124 76h34m-6-5 6 5-6 5' fill='none' stroke='var(--theory-svg-gold)' strokeWidth='2' />
          <path d='M181 46l11-10h126l-11 10v66l11-10V36m-11 76H181V46h126' fill='var(--theory-svg-side)' stroke='var(--theory-svg-line)' />
          <path className='theory-dimension' data-active={active === 'circumference'} d='M181 127h126m-126-4v8m126-8v8' />
          <path className='theory-dimension' data-active={active === 'height'} d='M168 46v66m-4-66h8m-8 66h8' />
          <path className='theory-dimension' data-active={active === 'thickness'} d='M310 43l11-10m-15 7 7 7m4-17 7 7' />
        </>
      ) : (
        <>
          <path d='M139 28h63a25 49 0 0 1 0 98h-63' fill='var(--theory-svg-side)' stroke='var(--theory-svg-line)' />
          <path d={annulus(139, 77, 25, 49, method === 'washers' ? .46 : 0)} fill='var(--theory-svg-face)' fillRule='evenodd' stroke='var(--theory-svg-line)' />
          <path className='theory-dimension' data-active={active === 'radius'} d='M139 77v-49m-4 0h8' />
          {method === 'washers' && <path className='theory-dimension' data-active={active === 'inner'} d='M139 77v22m-4 0h8' />}
          <path className='theory-dimension' data-active={active === 'thickness'} d='M139 137h63m-63-5v10m63-10v10' />
          <circle cx='139' cy='77' r='2' fill='var(--theory-svg-axis)' />
        </>
      )}
    </svg>
  );
}
