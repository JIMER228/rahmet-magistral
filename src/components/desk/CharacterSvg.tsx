// language: TypeScript, file: src/components/desk/CharacterSvg.tsx, target: Web (React 19 + Vite)
import React from 'react';

export const ArchitectFaceSvg: React.FC<{
  evil?: boolean;
  sly?: boolean;
  talking?: boolean;
  className?: string;
}> = ({ evil = false, sly = false, talking = false, className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 100 100" className={className}>
    <defs>
      <radialGradient id="skinGrad2" cx="42%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#f8d2b4" />
        <stop offset="65%" stopColor="#de9e74" />
        <stop offset="100%" stopColor="#b0704b" />
      </radialGradient>
      <linearGradient id="capGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={evil ? '#dc2626' : '#2563eb'} />
        <stop offset="100%" stopColor={evil ? '#7f1d1d' : '#1e3a8a'} />
      </linearGradient>
    </defs>

    {/* Шея и воротник спецовки */}
    <rect x="37" y="76" width="26" height="18" rx="4" fill="#c98962" stroke="#1f1712" strokeWidth="2" />
    <path d="M24 96 L36 82 L50 92 L64 82 L76 96 Z" fill={evil ? '#991b1b' : '#1d4ed8'} stroke="#0f172a" strokeWidth="2" />

    {/* Голова и уши */}
    <ellipse cx="20" cy="54" rx="5.5" ry="9.5" fill="#d99a72" stroke="#1f1712" strokeWidth="2" />
    <ellipse cx="80" cy="54" rx="5.5" ry="9.5" fill="#d99a72" stroke="#1f1712" strokeWidth="2" />
    <ellipse cx="50" cy="54" rx="28" ry="31" fill="url(#skinGrad2)" stroke="#1f1712" strokeWidth="2.4" />
    {/* Щетина */}
    <path d="M26 62 Q50 88 74 62 Q71 84 50 86 Q29 84 26 62 Z" fill="#5c341a" opacity="0.22" />

    {/* Кепка мастера с нашивкой 9.81 */}
    <path d="M19 39 C21 12, 79 12, 81 39 Z" fill="url(#capGrad)" stroke="#0f172a" strokeWidth="2.4" />
    <path d="M14 38 Q50 47 88 38 L83 44 Q50 50 17 44 Z" fill={evil ? '#691212' : '#172554'} stroke="#0f172a" strokeWidth="2" />
    <rect x="39" y="20" width="22" height="10" rx="2" fill="#f59e0b" stroke="#111" strokeWidth="1.4" />
    <text x="50" y="27.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#111">
      9.81
    </text>

    {/* Брови */}
    <path
      d={evil ? 'M28 44 L44 50' : sly ? 'M29 48 Q37 42 44 47' : 'M29 47 Q37 44 44 47'}
      stroke="#3f2314"
      strokeWidth="3.6"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d={evil ? 'M72 44 L56 50' : sly ? 'M56 49 Q63 45 71 44' : 'M56 47 Q63 44 71 47'}
      stroke="#3f2314"
      strokeWidth="3.6"
      strokeLinecap="round"
      fill="none"
    />

    {/* Глаза */}
    <ellipse cx="37" cy="53" rx="5.5" ry={sly ? 3.2 : 4.2} fill="#fff" stroke="#111" strokeWidth="1.5" />
    <ellipse cx="63" cy="53" rx="5.5" ry={sly ? 3.2 : 4.2} fill="#fff" stroke="#111" strokeWidth="1.5" />
    <circle cx="38" cy="53" r="2.3" fill={evil ? '#dc2626' : '#1e293b'} />
    <circle cx="64" cy="53" r="2.3" fill={evil ? '#dc2626' : '#1e293b'} />
    <circle cx="39" cy="52" r="0.8" fill="#fff" />
    <circle cx="65" cy="52" r="0.8" fill="#fff" />

    {/* Нос картошкой + морщинки */}
    <path d="M48 53 Q56 63 46 65" fill="#d28d62" stroke="#2c1a10" strokeWidth="2" strokeLinecap="round" />

    {/* Рыжеватые густые усы и бородка */}
    <path d="M31 70 Q50 63 69 70 Q60 76 50 72 Q40 76 31 70 Z" fill="#7c3f1c" stroke="#231208" strokeWidth="1.4" />
    <path d="M37 79 Q50 89 63 79 Q56 87 50 87 Q44 87 37 79 Z" fill="#6d3516" />

    {/* Рот */}
    {evil || talking ? (
      <path d="M37 72 Q50 84 63 72 Z" fill={evil ? '#fff' : '#3a1414'} stroke="#111" strokeWidth="1.6" />
    ) : (
      <path d="M39 73 Q52 79 62 71" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" />
    )}
  </svg>
);

export const RepairmanFullBodySvg: React.FC<{
  evil?: boolean;
  walking?: boolean;
  climbing?: boolean;
  toolMode?: 'idle' | 'wrench' | 'level' | 'weld';
  facingLeft?: boolean;
}> = ({ evil = false, walking = false, climbing = false, toolMode = 'idle', facingLeft = true }) => (
  <div className={walking || climbing ? 'animate-walk-bob' : ''}>
    <svg
      viewBox="0 0 130 185"
      className="w-28 h-40 drop-shadow-[0_10px_14px_rgba(0,0,0,0.85)]"
      style={{ transform: facingLeft ? 'scaleX(1)' : 'scaleX(-1)' }}
    >
      {/* Тень на полу */}
      {!climbing && <ellipse cx="64" cy="176" rx="30" ry="6" fill="rgba(0,0,0,0.45)" />}

      {/* Левая нога */}
      <g
        style={{
          transformOrigin: '50px 124px',
          animation: walking || climbing ? 'leg-swing-a 0.44s ease-in-out infinite' : undefined,
        }}
      >
        <rect x="42" y="122" width="16" height="38" rx="5" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.4" />
        <path d="M36 156 H59 V170 H34 Z" fill="#1c1917" stroke="#000" strokeWidth="2" />
      </g>

      {/* Правая нога */}
      <g
        style={{
          transformOrigin: '78px 124px',
          animation: walking || climbing ? 'leg-swing-b 0.44s ease-in-out infinite' : undefined,
        }}
      >
        <rect x="70" y="122" width="16" height="38" rx="5" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.4" />
        <path d="M68 156 H93 V170 H68 Z" fill="#1c1917" stroke="#000" strokeWidth="2" />
      </g>

      {/* Комбинезон со светоотражателями и поясом инструментов */}
      <rect x="37" y="68" width="54" height="59" rx="10" fill={evil ? '#7f1d1d' : '#1d4ed8'} stroke="#0f172a" strokeWidth="2.5" />
      <rect x="37" y="92" width="54" height="10" fill="#f97316" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="36" y="114" width="56" height="8" rx="2" fill="#451a03" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="59" y="113" width="10" height="10" rx="1.5" fill="#eab308" stroke="#111" strokeWidth="1.2" />
      {/* Нагрудный карман с торчащей отвёрткой */}
      <rect x="48" y="75" width="32" height="14" rx="2" fill={evil ? '#991b1b' : '#1e40af'} stroke="#0f172a" strokeWidth="1.5" />
      <line x1="72" y1="67" x2="72" y2="79" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />

      {/* Левая рука: латунный «Краемер-М1» */}
      <g
        style={{
          transformOrigin: '37px 78px',
          transform: toolMode === 'level' ? 'rotate(55deg)' : climbing ? 'rotate(40deg)' : 'rotate(-10deg)',
          transition: 'transform 0.25s ease',
        }}
      >
        <rect x="16" y="73" width="24" height="13" rx="6" fill={evil ? '#991b1b' : '#2563eb'} stroke="#0f172a" strokeWidth="2" />
        <circle cx="15" cy="79" r="6.5" fill="#eab308" stroke="#0f172a" strokeWidth="2" />
        {/* Прибор Краемер-М1 */}
        <g transform="translate(-12, 60)">
          <rect x="0" y="0" width="32" height="9" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="1.5" />
          <rect x="10" y="1.5" width="12" height="6" rx="1" fill="#84cc16" />
          <circle cx="16" cy="4.5" r="1.8" fill="#fef08a" />
        </g>
      </g>

      {/* Правая рука: ключ или сварочная горелка */}
      <g
        style={{
          transformOrigin: '91px 78px',
          transform:
            toolMode === 'wrench'
              ? 'rotate(-55deg)'
              : toolMode === 'weld'
              ? 'rotate(-68deg)'
              : climbing
              ? 'rotate(-40deg)'
              : 'rotate(14deg)',
          transition: 'transform 0.18s ease',
        }}
      >
        <rect x="88" y="73" width="24" height="13" rx="6" fill={evil ? '#991b1b' : '#2563eb'} stroke="#0f172a" strokeWidth="2" />
        <circle cx="112" cy="79" r="6.5" fill="#eab308" stroke="#0f172a" strokeWidth="2" />

        {toolMode === 'weld' ? (
          <g>
            <rect x="109" y="42" width="6" height="38" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1.8" />
            <line x1="112" y1="42" x2="112" y2="20" stroke="#94a3b8" strokeWidth="2.5" />
            {/* Вспышка электросварки */}
            <circle cx="112" cy="18" r="10" fill="#fde047" className="animate-weld-arc" />
            <circle cx="112" cy="18" r="5" fill="#ffffff" />
          </g>
        ) : (
          <g>
            <rect x="109" y="34" width="6.5" height="45" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
            <path d="M104 34 C104 21, 121 21, 121 34 L117 36 L116 29 L109 29 L108 36 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
          </g>
        )}
      </g>

      {/* Голова */}
      <g transform="translate(30, 5) scale(0.68)">
        <ArchitectFaceSvg evil={evil} sly={!evil} className="w-24 h-24" />
      </g>
    </svg>
  </div>
);
