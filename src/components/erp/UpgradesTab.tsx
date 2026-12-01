// language: TypeScript, file: src/components/erp/UpgradesTab.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { UPGRADES } from '../../data/upgrades';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';

export const UpgradesTab: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'click' | 'desk' | 'kromo' | 'dept'>('all');
  const gratitude = useGameStore((s) => s.gratitude);
  const lifetime = useGameStore((s) => s.lifetimeGratitude);
  const gaskets = useGameStore((s) => s.goldenGaskets);
  const purchased = useGameStore((s) => s.purchasedUpgrades);
  const act = useGameStore((s) => s.act);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);

  const ownedSet = new Set(purchased);
  const visible = UPGRADES.filter((u) => {
    if (u.category === 'act2' && act < 2) return false;
    if (u.unlockAtTotal && lifetime < u.unlockAtTotal && !ownedSet.has(u.id)) return false;
    if (filter !== 'all' && u.category !== filter) return false;
    return true;
  }).sort((a, b) => Number(ownedSet.has(a.id)) - Number(ownedSet.has(b.id)) || a.cost - b.cost);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {[
          { id: 'all', label: 'Все' },
          { id: 'click', label: 'Клик' },
          { id: 'desk', label: 'Стол' },
          { id: 'kromo', label: 'Кромофизика' },
          { id: 'dept', label: 'Отделы' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id as typeof filter)}
            className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
              filter === f.id ? 'bg-amber-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visible.map((u) => {
        const isOwned = ownedSet.has(u.id);
        const isGasket = u.currency === 'gaskets';
        const canAfford = isGasket ? gaskets >= u.cost : gratitude >= u.cost;

        return (
          <button
            key={u.id}
            type="button"
            disabled={isOwned || !canAfford}
            onClick={() => buyUpgrade(u.id)}
            className={`w-full text-left p-2.5 rounded-lg border transition cursor-pointer ${
              isOwned
                ? 'bg-emerald-950/30 border-emerald-700/60 opacity-75 cursor-default'
                : canAfford
                ? 'bg-zinc-900 border-amber-500/50 hover:border-amber-400'
                : 'bg-zinc-950/70 border-zinc-800 opacity-60 cursor-not-allowed'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                  {u.category === 'kromo' && <span className="text-[10px] px-1 rounded bg-purple-700 text-white">9.81 Гц</span>}
                  {u.name}
                </div>
                <div className="text-[11px] text-emerald-300 mt-0.5">{u.description}</div>
                <div className="text-[10px] text-zinc-500 italic mt-0.5">{u.flavor}</div>
              </div>
              <div className="text-right shrink-0 font-mono-tech text-xs font-bold">
                {isOwned ? (
                  <span className="text-emerald-400">КУПЛЕНО</span>
                ) : (
                  <span className={canAfford ? 'text-amber-300' : 'text-red-400'}>
                    {formatNum(u.cost)} {isGasket ? 'ПРОКЛ.' : 'БЛГ'}
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
