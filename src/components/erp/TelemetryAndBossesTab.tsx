// language: TypeScript, file: src/components/erp/TelemetryAndBossesTab.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Skull, RotateCcw } from 'lucide-react';
import { BOSSES } from '../../data/bosses';
import { calcPendingGaskets } from '../../core/EconomyCalculator';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';
import { ArchitectFaceSvg } from '../desk/CharacterSvg';

export const TelemetryTab: React.FC = () => {
  const history = useGameStore((s) => s.tpsHistory);
  const logs = useGameStore((s) => s.logs);
  const max = Math.max(1, ...history);

  return (
    <div className="space-y-3">
      <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
        <div className="text-[11px] font-mono-tech text-zinc-400 mb-2">
          График TPS (Благодарностей/сек, 30 сек)
        </div>
        <div className="h-20 flex items-end gap-1">
          {history.map((val, i) => (
            <div
              key={i}
              style={{ height: `${Math.max(4, (val / max) * 100)}%` }}
              className="flex-1 bg-gradient-to-t from-amber-600 to-emerald-400 rounded-t-sm"
            />
          ))}
        </div>
      </div>

      <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
        <div className="text-[11px] font-mono-tech text-zinc-400 mb-1.5">Журнал диспетчерской:</div>
        <div className="space-y-1 max-h-60 overflow-y-auto font-mono-tech text-[10px]">
          {logs.map((l) => (
            <div
              key={l.id}
              className={`leading-snug ${
                l.level === 'crit' || l.level === 'boss'
                  ? 'text-red-400'
                  : l.level === 'warn'
                  ? 'text-amber-300'
                  : l.level === 'kromo'
                  ? 'text-purple-300'
                  : 'text-zinc-300'
              }`}
            >
              <span className="text-zinc-500">[{l.time}]</span> {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BossesTab: React.FC = () => {
  const s = useGameStore();
  const boss = BOSSES[s.activeBossIndex] ?? BOSSES[BOSSES.length - 1];
  const canFight = s.lifetimeGratitude >= boss.unlockTotalBlg;
  const hpPct = Math.max(0, (s.bossHp / boss.maxHp) * 100);
  const pendingGaskets = calcPendingGaskets(s.lifetimeGratitude, s.goldenGaskets);

  return (
    <div className="space-y-3">
      {/* Текущий босс */}
      <div className="p-3 rounded-xl bg-gradient-to-b from-red-950/60 to-zinc-950 border border-red-700/70 space-y-2">
        <div className="flex items-center gap-3">
          {boss.isArchitect ? (
            <ArchitectFaceSvg evil className="w-14 h-14 shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-red-900/70 border border-red-500 flex items-center justify-center shrink-0">
              <Skull className="w-7 h-7 text-red-300" />
            </div>
          )}
          <div>
            <div className="text-[10px] font-mono-tech text-red-400 uppercase">
              Босс {s.activeBossIndex + 1}/{BOSSES.length} · Акт {boss.act}
            </div>
            <div className="text-sm font-bold text-white leading-tight">{boss.name}</div>
            <div className="text-[11px] text-amber-300">{boss.title}</div>
          </div>
        </div>

        <p className="text-xs text-zinc-300">{boss.description}</p>

        {s.bossActive ? (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono-tech text-red-300">
              <span>HP Задвижки:</span>
              <span>
                {formatNum(s.bossHp)} / {formatNum(boss.maxHp)}
              </span>
            </div>
            <div className="h-3 rounded-full bg-black border border-red-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all" style={{ width: `${hpPct}%` }} />
            </div>
            {s.bossTaunt && (
              <div className="p-2 rounded bg-black/60 border border-red-800/70 text-xs italic text-red-200">
                «{s.bossTaunt}»
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={!canFight}
            onClick={s.engageBoss}
            className={`w-full py-2 rounded-lg font-bold text-xs cursor-pointer ${
              canFight
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg animate-pulse'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            {canFight
              ? `⚔️ АТАКОВАТЬ БОССА (Кликами и TPS)`
              : `Откроется при ${formatNum(boss.unlockTotalBlg)} всего БЛГ`}
          </button>
        )}
      </div>

      {/* Престиж — Совет Директоров */}
      <div className="p-3 rounded-xl bg-zinc-900 border border-amber-500/40 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-amber-300">🏅 Совет Директоров (Престиж)</span>
          <span className="text-xs font-mono-tech text-yellow-300">Прокладки: {s.goldenGaskets}</span>
        </div>
        <p className="text-[11px] text-zinc-400">
          Сбросит отделы и БЛГ, но подарит Золотые Прокладки (+25% к доходу каждая и доступ к вечным перкам).
        </p>
        <button
          type="button"
          disabled={pendingGaskets <= 0}
          onClick={s.doPrestige}
          className={`w-full py-1.5 rounded font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
            pendingGaskets > 0
              ? 'bg-amber-500 hover:bg-amber-400 text-black'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {pendingGaskets > 0 ? `Перезапустить смену (+${pendingGaskets} прокладок)` : 'Нужно >= 15 млн всего БЛГ'}
        </button>
      </div>
    </div>
  );
};
