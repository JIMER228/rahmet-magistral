// language: TypeScript, file: src/components/desk/WorkerCharacter.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { RepairmanFullBodySvg } from './CharacterSvg';

export const WorkerCharacter: React.FC = () => {
  const phase = useGameStore((s) => s.workerPhase);
  const x = useGameStore((s) => s.workerX);
  const y = useGameStore((s) => s.workerY);
  const subTask = useGameStore((s) => s.workerSubTask);
  const progress = useGameStore((s) => s.workerRepairProgress);
  const facingLeft = useGameStore((s) => s.workerFacingLeft);
  const passportRevealed = useGameStore((s) => s.passportRevealed);

  if (phase === 'absent') return null;

  const showLadder =
    phase === 'placing_ladder' ||
    phase === 'climbing' ||
    phase === 'repairing' ||
    phase === 'descending' ||
    phase === 'revealing_passport';

  const walking = phase === 'arriving' || phase === 'forgot_item' || phase === 'leaving';
  const climbing = phase === 'climbing' || phase === 'descending';

  let toolMode: 'idle' | 'wrench' | 'level' | 'weld' = 'idle';
  if (phase === 'inspecting') toolMode = 'level';
  else if (phase === 'repairing') {
    if (progress < 35) toolMode = Math.floor(Date.now() / 260) % 2 === 0 ? 'wrench' : 'idle';
    else if (progress < 70) toolMode = 'level';
    else toolMode = 'weld';
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* Детализированная А-образная металлическая стремянка прямо под пробоиной */}
      {showLadder && (
        <div style={{ left: '51%', top: '12%' }} className="absolute -translate-x-1/2 w-28 h-[64%]">
          <svg viewBox="0 0 110 320" preserveAspectRatio="none" className="w-full h-full drop-shadow-[0_12px_18px_rgba(0,0,0,0.85)]">
            {/* Задняя подпорка стремянки */}
            <line x1="74" y1="12" x2="102" y2="314" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
            <line x1="30" y1="160" x2="90" y2="160" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 3" />
            {/* Передние жёлтые направляющие */}
            <line x1="22" y1="6" x2="10" y2="316" stroke="#eab308" strokeWidth="7" strokeLinecap="round" />
            <line x1="74" y1="6" x2="86" y2="316" stroke="#eab308" strokeWidth="7" strokeLinecap="round" />
            {/* Верхняя площадка */}
            <rect x="18" y="4" width="60" height="8" rx="2" fill="#ca8a04" stroke="#422006" strokeWidth="1.5" />
            {/* Рифлёные ступени */}
            {[42, 80, 118, 156, 194, 232, 270, 302].map((ry) => (
              <g key={ry}>
                <line x1="17" y1={ry} x2="79" y2={ry} stroke="#a16207" strokeWidth="6" />
                <line x1="19" y1={ry - 1.5} x2="77" y2={ry - 1.5} stroke="#fde047" strokeWidth="1.5" opacity="0.6" />
              </g>
            ))}
          </svg>
        </div>
      )}

      {/* Живой анимированный рабочий */}
      <div
        style={{
          left: `${x}%`,
          top: `${y}%`,
          transform: 'translate(-50%, -35%)',
        }}
        className="absolute flex flex-col items-center"
      >
        {/* Компактная плашка текущего действия + прогресс ремонта */}
        {subTask && (
          <div className="mb-1 px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-amber-500/70 shadow-xl text-[11px] font-mono-tech text-amber-200 whitespace-nowrap">
            <div>{subTask}</div>
            {phase === 'repairing' && (
              <div className="mt-1 h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        )}

        <RepairmanFullBodySvg
          evil={passportRevealed}
          walking={walking}
          climbing={climbing}
          toolMode={toolMode}
          facingLeft={facingLeft}
        />
      </div>
    </div>
  );
};
