export default function TheoryHeaderMascot() {
  return (
    <svg aria-hidden='true' focusable='false' viewBox='0 0 160 116'
      className='hidden h-28 w-auto shrink-0 md:block' fill='none'
      strokeLinecap='round' strokeLinejoin='round'>
      <defs>
        <linearGradient id='theory-base-body' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#3B82F6' />
          <stop offset='100%' stopColor='#1D4ED8' />
        </linearGradient>
        <linearGradient id='theory-base-top' x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0%' stopColor='#93C5FD' />
          <stop offset='50%' stopColor='#60A5FA' />
          <stop offset='100%' stopColor='#3B82F6' />
        </linearGradient>
      </defs>
      <g stroke='#60A5FA' strokeWidth='.8'>
        <path d='M118 24h16 M118 82h16 M130 24v58 M127 28l3-4 3 4 M127 78l3 4 3-4' />
      </g>
      {/* Sombra suave en el suelo */}
      <ellipse cx='80' cy='107' rx='35' ry='3.5' fill='#93C5FD' fillOpacity='.35' />
      {/* Base cilíndrica baja y redondeada en perspectiva, integrada con el sólido */}
      <path d='M45 84 v11 a35 10 0 0 0 70 0 v-11 Z'
        fill='url(#theory-base-body)' stroke='#1E40AF' strokeWidth='1.1' />
      <ellipse cx='80' cy='84' rx='35' ry='7.5' fill='url(#theory-base-top)' stroke='#2563EB' strokeWidth='1.1' />
      {/* Sombra de contacto del sólido sobre la base */}
      <ellipse cx='80' cy='83.5' rx='24' ry='4.5' fill='#1E3A8A' fillOpacity='.22' />
      {/* Carita sonriente en el frente de la base azul */}
      <circle cx='69' cy='96' r='2.1' fill='#FFFFFF' />
      <circle cx='91' cy='96' r='2.1' fill='#FFFFFF' />
      <ellipse cx='62.5' cy='98.6' rx='2.5' ry='1.4' fill='#FBBF24' />
      <ellipse cx='97.5' cy='98.6' rx='2.5' ry='1.4' fill='#FBBF24' />
      <path d='M75 98.8 Q80 102.6 85 98.8' stroke='#FFFFFF' strokeWidth='1.7' />
      {/* Sólido de revolución asentado directamente sobre la base */}
      <path d='M67 24 C69 41 49 50 51 66 Q52 76 58 82
        A22 4.8 0 0 0 102 82 Q108 76 109 66 C111 50 91 41 93 24Z'
        fill='#60A5FA' fillOpacity='.25' stroke='#3B82F6' strokeWidth='1.2' />
      <ellipse cx='80' cy='24' rx='13' ry='3.5' fill='white' stroke='#60A5FA' />
      <ellipse cx='80' cy='64' rx='29' ry='5.8' stroke='#60A5FA' strokeDasharray='2 4' />
      <path d='M80 83V9 M77 13L80 9L83 13' stroke='#2563EB' strokeWidth='1.5' />
      <g className='theory-mascot-profile'>
        <path d='M80 24H93 C91 41 111 50 109 66 Q108 76 102 82H80Z'
          fill='#FBBF24' fillOpacity='.28' />
        <path d='M93 24 C91 41 111 50 109 66 Q108 76 102 82'
          stroke='#F59E0B' strokeWidth='2.5' />
      </g>
    </svg>
  );
}
