// language: TypeScript, file: src/components/erp/ProductionTab.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DEPARTMENTS } from '../../data/departments';
import { UPGRADES } from '../../data/upgrades';
import { getDeptCost } from '../../core/EconomyCalculator';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';

export const ProductionTab: React.FC = () => {
  const [bulk, setBulk] = useState<1 | 10>(1);
  const [showAllUpgrades, setShowAllUpgrades] = useState(false);

  const act = useGameStore((s) => s.act);
  const gratitude = useGameStore((s) => s.gratitude);
  const lifetime = useGameStore((s) => s.lifetimeGratitude);
  const gaskets = useGameStore((s) => s.goldenGaskets);
  const deptCounts = useGameStore((s) => s.deptCounts);
  const purchased = useGameStore((s) => s.purchasedUpgrades);
  const buyDept = useGameStore((s) => s.buyDept);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);

  const ownedSet = new Set(purchased);
  const availableUpgrades = UPGRADES.filter((u) => {
    if (ownedSet.has(u.id)) return false;
    if (u.category === 'act2' && act < 2) return false;
    if (u.currency === 'gaskets' && gaskets <= 0 && lifetime < 10_000_000) return false;
    if (u.unlockAtTotal && lifetime < u.unlockAtTotal) return false;
    return true;
  }).sort((a, b) => a.cost - b.cost);

  const displayedUpgrades = showAllUpgrades ? availableUpgrades : availableUpgrades.slice(0, 4);
  const visibleDepts = DEPARTMENTS.filter((d) => (d.act ?? 1) <= act);

  return (
    <div className="space-y-3 font-mono-tech">
      {/* Строгий реестр доступных директив и модернизаций */}
      <div className="bg-zinc-950 border border-zinc-700 p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider border-b border-zinc-800 pb-1">
          <span className="font-bold text-amber-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> ДИРЕКТИВЫ МОДЕРНИЗАЦИИ ({availableUpgrades.length})
          </span>
          {availableUpgrades.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllUpgrades((v) => !v)}
              className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
            >
              {showAllUpgrades ? 'СВЕРНУТЬ' : `ВСЕ (${availableUpgrades.length})`}
            </button>
          )}
        </div>

        {displayedUpgrades.length === 0 ? (
          <div className="text-[10px] text-zinc-500">
            Ожидание достижения целевых показателей для допуска к следующим директивам.
          </div>
        ) : (
          <div className="space-y-1">
            {displayedUpgrades.map((u) => {
              const isGasket = u.currency === 'gaskets';
              const canAfford = isGasket ? gaskets >= u.cost : gratitude >= u.cost;
              return (
                <button
                  key={u.id}
                  type="button"
                  disabled={!canAfford}
                  onClick={() => buyUpgrade(u.id)}
                  className={`w-full text-left p-2 border transition flex items-center justify-between gap-2 cursor-pointer ${
                    canAfford
                      ? 'bg-zinc-900 border-amber-500/70 hover:bg-zinc-800'
                      : 'bg-black/50 border-zinc-800 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-zinc-100 truncate uppercase">
                      {u.category === 'kromo' ? '[9.81] ' : ''}
                      {u.name}
                    </div>
                    <div className="text-[10px] text-emerald-400 truncate font-sans">{u.description}</div>
                  </div>
                  <div className={`shrink-0 text-xs font-bold ${canAfford ? 'text-amber-300' : 'text-red-400'}`}>
                    {formatNum(u.cost)} {isGasket ? 'ПР' : ''}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Подразделения отправки благодарностей */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider px-0.5 text-zinc-400">
          <span className="font-bold">ШТАТНЫЕ ПОДРАЗДЕЛЕНИЯ ОТПРАВКИ</span>
          <div className="flex gap-1">
            {([1, 10] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setBulk(n)}
                className={`px-2 py-0.5 border text-[10px] cursor-pointer ${
                  bulk === n ? 'bg-amber-500 border-amber-400 text-black font-bold' : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                }`}
              >
                ПАРТИЯ x{n}
              </button>
            ))}
          </div>
        </div>

        {visibleDepts.map((dept, idx) => {
          const owned = deptCounts[dept.id] ?? 0;
          let cost = 0;
          for (let i = 0; i < bulk; i++) cost += getDeptCost(dept, owned + i);
          const canAfford = gratitude >= cost;

          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => buyDept(dept.id, bulk)}
              disabled={!canAfford}
              className={`w-full text-left p-2 border transition flex items-center justify-between gap-2 cursor-pointer ${
                canAfford
                  ? 'bg-zinc-900/95 border-zinc-700 hover:border-amber-400'
                  : 'bg-zinc-950/70 border-zinc-800/80 opacity-55 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-1.5 py-1 bg-zinc-950 border border-zinc-800 text-[10px] text-amber-400 font-bold shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[11px] text-zinc-100 truncate uppercase">{dept.name}</div>
                  <div className="text-[10px] text-emerald-400">
                    +{formatNum(dept.baseTps)}/С · ЕДИНИЦ: {owned}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className={`text-xs font-bold ${canAfford ? 'text-amber-300' : 'text-red-400'}`}>
                  {formatNum(cost)}
                </div>
                <div className="text-[9px] text-zinc-500">ЕД.</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
