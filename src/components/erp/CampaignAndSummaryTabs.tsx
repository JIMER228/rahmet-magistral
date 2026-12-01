// language: TypeScript, file: src/components/erp/CampaignAndSummaryTabs.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Award, CheckCircle2, FileSearch, Lock, MessageSquare, RotateCcw, Skull } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievements';
import { BOSSES } from '../../data/bosses';
import { GRATITUDE_TYPES } from '../../data/gratitudeTypes';
import { STORY_CHAPTERS } from '../../data/storyCampaign';
import { calcPendingGaskets } from '../../core/EconomyCalculator';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';
import { ArchitectFaceSvg } from '../desk/CharacterSvg';

export const CampaignTab: React.FC = () => {
  const s = useGameStore();
  const currentDef = STORY_CHAPTERS.find((c) => c.chapter === s.storyChapter) ?? STORY_CHAPTERS[0];
  const nextDef = STORY_CHAPTERS.find((c) => c.chapter === s.storyChapter + 1);
  const clueChapters = STORY_CHAPTERS.filter((c) => c.clueId);

  const boss = BOSSES[s.activeBossIndex] ?? BOSSES[BOSSES.length - 1];
  const canFight = s.lifetimeGratitude >= boss.unlockTotalBlg;
  const hpPct = Math.max(0, (s.bossHp / boss.maxHp) * 100);
  const pendingGaskets = calcPendingGaskets(s.lifetimeGratitude, s.goldenGaskets);

  return (
    <div className="space-y-3">
      {/* Текущая глава сюжета */}
      <div className="p-3 rounded-xl bg-gradient-to-b from-amber-950/50 to-zinc-950 border border-amber-500/60 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase text-amber-400">
          <span>Дело №980-665 · Глава {s.storyChapter}/{STORY_CHAPTERS.length}</span>
          {currentDef.dialogues[0] && (
            <button
              type="button"
              onClick={() =>
                s.enqueueDialogue(
                  currentDef.dialogues[0].speaker,
                  currentDef.dialogues[0].mood,
                  currentDef.dialogues[0].text,
                  7
                )
              }
              className="flex items-center gap-1 text-cyan-300 hover:underline cursor-pointer"
            >
              <MessageSquare className="w-3 h-3" /> Повтор диалога
            </button>
          )}
        </div>
        <div className="text-sm font-bold text-white">{currentDef.title}</div>
        <p className="text-xs text-amber-100/90 leading-snug">{currentDef.objective}</p>
        {nextDef && (
          <div className="pt-1 text-[10px] font-mono-tech text-zinc-400 border-t border-zinc-800">
            След. глава: при {formatNum(nextDef.unlockBlg)} всего БЛГ
          </div>
        )}
      </div>

      {/* Текущий босс */}
      <div className="p-3 rounded-xl bg-gradient-to-b from-red-950/60 to-zinc-950 border border-red-700/70 space-y-2">
        <div className="flex items-center gap-3">
          {boss.isArchitect ? (
            <ArchitectFaceSvg evil className="w-12 h-12 shrink-0" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-red-900/70 border border-red-500 flex items-center justify-center shrink-0">
              <Skull className="w-6 h-6 text-red-300" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[10px] font-mono-tech text-red-400 uppercase">
              Босс {s.activeBossIndex + 1}/{BOSSES.length} · Акт {boss.act}
            </div>
            <div className="text-xs font-bold text-white leading-tight">{boss.name}</div>
            <div className="text-[10px] text-amber-300 truncate">{boss.title}</div>
          </div>
        </div>

        {s.bossActive ? (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono-tech text-red-300">
              <span>HP:</span>
              <span>{formatNum(s.bossHp)} / {formatNum(boss.maxHp)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-black border border-red-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-red-600 to-amber-400" style={{ width: `${hpPct}%` }} />
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={!canFight}
            onClick={s.engageBoss}
            className={`w-full py-2 rounded-lg font-bold text-xs cursor-pointer ${
              canFight ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse' : 'bg-zinc-800 text-zinc-500'
            }`}
          >
            {canFight ? '⚔️ НАЧАТЬ БОЙ С БОССОМ' : `Нужно ${formatNum(boss.unlockTotalBlg)} всего БЛГ`}
          </button>
        )}
      </div>

      {/* Улики расследования */}
      <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
        <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
          <FileSearch className="w-3.5 h-3.5" /> Улики ({s.cluesFound.length}/{clueChapters.length})
        </div>
        {clueChapters.map((c) => {
          const found = c.clueId ? s.cluesFound.includes(c.clueId) : false;
          return (
            <div key={c.chapter} className="p-2 rounded bg-zinc-900/70 border border-zinc-800 text-[11px]">
              <div className="flex items-center gap-1.5 font-bold">
                {found ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-zinc-600" />}
                <span className={found ? 'text-zinc-100' : 'text-zinc-500'}>
                  {found ? c.clueTitle : `Засекречено (Глава ${c.chapter})`}
                </span>
              </div>
              {found && <p className="text-[10px] text-zinc-400 mt-0.5">{c.clueDesc}</p>}
            </div>
          );
        })}
      </div>

      {/* Престиж */}
      <div className="p-2.5 rounded-xl bg-zinc-900 border border-amber-500/40 space-y-1.5">
        <div className="flex justify-between text-xs font-bold text-amber-300">
          <span>🏅 Престиж (Прокладки)</span>
          <span className="font-mono-tech">{s.goldenGaskets} шт</span>
        </div>
        <button
          type="button"
          disabled={pendingGaskets <= 0}
          onClick={s.doPrestige}
          className={`w-full py-1.5 rounded font-bold text-xs flex items-center justify-center gap-1 cursor-pointer ${
            pendingGaskets > 0 ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-500'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {pendingGaskets > 0 ? `Перезапуск (+${pendingGaskets} прокл.)` : 'Доступно с 15 млн БЛГ'}
        </button>
      </div>
    </div>
  );
};

export const SummaryTab: React.FC = () => {
  const s = useGameStore();
  return (
    <div className="space-y-3">
      {/* Состояние узлов */}
      <div className="grid grid-cols-3 gap-1.5 text-center font-mono-tech text-[10px]">
        <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-zinc-400">Шов трубы</div>
          <div className="text-sm font-bold text-emerald-400">{Math.round(s.pipeIntegrity)}%</div>
        </div>
        <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-zinc-400">Износ кнопки</div>
          <div className="text-sm font-bold text-amber-300">{Math.round(s.buttonWear)}%</div>
        </div>
        <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800">
          <div className="text-zinc-400">Бирюса</div>
          <div className="text-sm font-bold text-cyan-300">{Math.round(s.fridgeFill)}%</div>
        </div>
      </div>

      {/* Государственный реестр 12 разновидностей благодарностей (ГОСТ-Рахмет) */}
      <div className="p-2.5 bg-zinc-950 border border-zinc-800 space-y-1.5 font-mono-tech">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-amber-400 border-b border-zinc-800 pb-1">
          <span>РЕЕСТР ФОРМ ПРИЗНАТЕЛЬНОСТИ (12 КАТ.)</span>
          <span>ОТПРАВЛЕНО</span>
        </div>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {GRATITUDE_TYPES.map((g) => {
            const count = s.gratitudeBreakdown[g.id] ?? 0;
            return (
              <div
                key={g.id}
                className={`flex items-center justify-between text-[10px] py-0.5 px-1.5 border ${
                  count > 0
                    ? 'bg-zinc-900/90 border-zinc-700 text-zinc-200'
                    : 'bg-black/40 border-zinc-900 text-zinc-600'
                }`}
              >
                <div className="truncate pr-2">
                  <span className="text-amber-400">[{g.code}]</span> {g.name}
                </div>
                <span className={count > 0 ? 'text-emerald-400 font-bold shrink-0' : 'shrink-0'}>
                  {formatNum(count, 0)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Достижения */}
      <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
        <div className="flex justify-between text-xs font-bold text-amber-300">
          <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> Достижения ({s.unlockedAchievements.length}/{ACHIEVEMENTS.length})</span>
          <span className="text-emerald-400 font-mono-tech">+{s.unlockedAchievements.length * 5}%</span>
        </div>
        <div className="grid grid-cols-2 gap-1">
          {ACHIEVEMENTS.map((a) => {
            const has = s.unlockedAchievements.includes(a.id);
            return (
              <div key={a.id} title={a.desc} className={`p-1.5 rounded border text-[10px] flex items-center gap-1 ${has ? 'bg-amber-950/35 border-amber-500/60 text-amber-100' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 opacity-60'}`}>
                <span>{has ? a.icon : '🔒'}</span>
                <span className="truncate">{a.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Краткий журнал */}
      <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
        <div className="text-[11px] font-mono-tech text-zinc-400 mb-1.5">Последние события смены</div>
        <div className="space-y-1 max-h-48 overflow-y-auto font-mono-tech text-[10px]">
          {s.logs.slice(0, 15).map((l) => (
            <div key={l.id} className={l.level === 'crit' || l.level === 'boss' ? 'text-red-400' : l.level === 'warn' ? 'text-amber-300' : l.level === 'kromo' ? 'text-purple-300' : 'text-zinc-300'}>
              <span className="text-zinc-500">[{l.time}]</span> {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
