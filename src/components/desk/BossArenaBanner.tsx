// language: TypeScript, file: src/components/desk/BossArenaBanner.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { ShieldAlert, Skull } from 'lucide-react';
import { BOSSES } from '../../data/bosses';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';
import { ArchitectFaceSvg } from './CharacterSvg';

export const BossArenaBanner: React.FC = () => {
  const bossActive = useGameStore((s) => s.bossActive);
  const activeBossIndex = useGameStore((s) => s.activeBossIndex);
  const bossHp = useGameStore((s) => s.bossHp);
  const bossPhase = useGameStore((s) => s.bossPhase);
  const bossShield = useGameStore((s) => s.bossShieldActive);
  const bossTaunt = useGameStore((s) => s.bossTaunt);

  if (!bossActive) return null;

  const boss = BOSSES[activeBossIndex];
  if (!boss) return null;
  const pct = Math.max(0, Math.min(100, (bossHp / boss.maxHp) * 100));

  const phaseLabel = boss.isArchitect
    ? bossPhase === 1
      ? 'ФАЗА 1: Чертёж Хаоса'
      : bossPhase === 2
      ? 'ФАЗА 2: СНиП-666'
      : 'ФАЗА 3: Крах Магистрали!'
    : boss.title;

  return (
    <div className="relative z-20 mb-2 rounded-2xl bg-gradient-to-r from-[#2e090c]/95 via-[#1c0a0d]/95 to-[#290b0b]/95 border-2 border-red-500 p-3 shadow-[0_0_35px_rgba(220,38,38,0.55)] flex items-center gap-3">
      <div className="w-16 h-16 rounded-xl bg-red-950 border-2 border-red-500 flex items-center justify-center shrink-0 overflow-hidden">
        {boss.isArchitect ? (
          <ArchitectFaceSvg evil talking className="w-16 h-16" />
        ) : (
          <Skull className="w-9 h-9 text-red-400 animate-pulse" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="font-display font-black text-base text-red-300 tracking-wide truncate">
            ⚔️ {boss.name}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {bossShield && (
              <span className="px-2 py-0.5 rounded bg-amber-500 text-black text-[10px] font-bold flex items-center gap-1 animate-pulse">
                <ShieldAlert className="w-3 h-3" /> ЩИТ СОГЛАСОВАНИЙ
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-red-900/90 border border-red-500/60 text-[10px] font-mono-tech text-amber-200">
              {phaseLabel}
            </span>
          </div>
        </div>

        {/* Огненная полоса HP */}
        <div className="mt-1.5 relative h-4 rounded-full bg-black border border-red-700 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono-tech font-bold text-white drop-shadow">
            HP: {formatNum(bossHp)} / {formatNum(boss.maxHp)} ({pct.toFixed(1)}%)
          </span>
        </div>

        {bossTaunt && (
          <div className="mt-1 text-xs italic text-red-100/90 truncate">«{bossTaunt}»</div>
        )}
      </div>
    </div>
  );
};
