// language: TypeScript, file: src/components/erp/DepartmentsTab.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { DEPARTMENTS } from '../../data/departments';
import { getDeptCost } from '../../core/EconomyCalculator';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';

export const DepartmentsTab: React.FC = () => {
  const [bulk, setBulk] = useState<1 | 10>(1);
  const act = useGameStore((s) => s.act);
  const gratitude = useGameStore((s) => s.gratitude);
  const deptCounts = useGameStore((s) => s.deptCounts);
  const buyDept = useGameStore((s) => s.buyDept);

  const visibleDepts = DEPARTMENTS.filter((d) => (d.act ?? 1) <= act);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs px-1">
        <span className="text-zinc-400">Отделы логистики благодарностей</span>
        <div className="flex gap-1">
          {([1, 10] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setBulk(n)}
              className={`px-2 py-0.5 rounded font-mono-tech cursor-pointer ${
                bulk === n ? 'bg-amber-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              x{n}
            </button>
          ))}
        </div>
      </div>

      {visibleDepts.map((dept) => {
        const owned = deptCounts[dept.id] ?? 0;
        let cost = 0;
        for (let i = 0; i < bulk; i++) {
          cost += getDeptCost(dept, owned + i);
        }
        const canAfford = gratitude >= cost;

        return (
          <button
            key={dept.id}
            type="button"
            onClick={() => buyDept(dept.id, bulk)}
            disabled={!canAfford}
            className={`w-full text-left p-2.5 rounded-lg border transition flex items-center justify-between gap-2 cursor-pointer ${
              canAfford
                ? 'bg-zinc-900/95 border-zinc-700 hover:border-amber-400 hover:bg-zinc-800/80'
                : 'bg-zinc-950/70 border-zinc-800/80 opacity-65 cursor-not-allowed'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="text-2xl leading-none shrink-0 mt-0.5">{dept.icon}</span>
              <div className="min-w-0">
                <div className="font-bold text-xs text-zinc-100 truncate">{dept.name}</div>
                <div className="text-[10px] text-zinc-400 line-clamp-2">{dept.subtitle}</div>
                <div className="text-[10px] font-mono-tech text-emerald-400 mt-0.5">
                  +{formatNum(dept.baseTps)} БЛГ/с · Штат: {owned}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className={`text-xs font-mono-tech font-bold ${canAfford ? 'text-amber-300' : 'text-red-400'}`}>
                {formatNum(cost)}
              </div>
              <div className="text-[9px] text-zinc-500 uppercase">БЛГ</div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
