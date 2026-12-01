// language: TypeScript, file: src/components/erp/StoryTab.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { FileSearch, CheckCircle2, Lock, MessageSquare, Award } from 'lucide-react';
import { STORY_CHAPTERS } from '../../data/storyCampaign';
import { ACHIEVEMENTS } from '../../data/achievements';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';

export const StoryTab: React.FC = () => {
  const storyChapter = useGameStore((s) => s.storyChapter);
  const cluesFound = useGameStore((s) => s.cluesFound);
  const unlockedAch = useGameStore((s) => s.unlockedAchievements);
  const act = useGameStore((s) => s.act);
  const passportRevealed = useGameStore((s) => s.passportRevealed);
  const enqueueDialogue = useGameStore((s) => s.enqueueDialogue);

  const currentDef = STORY_CHAPTERS.find((c) => c.chapter === storyChapter) ?? STORY_CHAPTERS[0];
  const nextDef = STORY_CHAPTERS.find((c) => c.chapter === storyChapter + 1);
  const clueChapters = STORY_CHAPTERS.filter((c) => c.clueId);

  return (
    <div className="space-y-3">
      {/* Текущая глава и цель */}
      <div className="p-3 rounded-xl bg-gradient-to-b from-amber-950/50 to-zinc-950 border border-amber-500/60 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase text-amber-400">
          <span>Дело №980-665 · Глава {storyChapter}/{STORY_CHAPTERS.length}</span>
          <span>Акт {act}</span>
        </div>
        <div className="text-sm font-bold text-white">{currentDef.title}</div>
        <p className="text-xs text-amber-100/90 leading-snug">{currentDef.objective}</p>
        {nextDef && (
          <div className="pt-1 text-[10px] font-mono-tech text-zinc-400 border-t border-zinc-800">
            След. глава: при {formatNum(nextDef.unlockBlg)} всего БЛГ {nextDef.act > act ? '(Акт II)' : ''}
          </div>
        )}
      </div>

      {/* Доска Улик */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
            <FileSearch className="w-4 h-4" /> Улики расследования ({cluesFound.length}/{clueChapters.length})
          </span>
          {passportRevealed && (
            <span className="px-1.5 py-0.5 rounded bg-red-700 text-white text-[9px] font-bold">
              280 УК РФ РАСКРЫТ
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          {clueChapters.map((c) => {
            const found = c.clueId ? cluesFound.includes(c.clueId) : false;
            return (
              <div
                key={c.chapter}
                className={`p-2 rounded-lg border text-xs ${
                  found
                    ? 'bg-zinc-900 border-cyan-600/60 text-zinc-100'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-500'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {found ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                  )}
                  <span>{found ? c.clueTitle : `Засекречено (Глава ${c.chapter})`}</span>
                </div>
                {found && <p className="text-[11px] text-zinc-300 mt-0.5 leading-snug">{c.clueDesc}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Достижения (+5% к доходу за каждое!) */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-amber-300">
          <span className="flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Достижения ({unlockedAch.length}/{ACHIEVEMENTS.length})
          </span>
          <span className="font-mono-tech text-emerald-400">+{unlockedAch.length * 5}% доход</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {ACHIEVEMENTS.map((a) => {
            const has = unlockedAch.includes(a.id);
            return (
              <div
                key={a.id}
                title={a.desc}
                className={`p-1.5 rounded-lg border text-[10px] flex items-center gap-1.5 ${
                  has
                    ? 'bg-amber-950/35 border-amber-500/60 text-amber-100'
                    : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 opacity-60'
                }`}
              >
                <span className="text-base leading-none">{has ? a.icon : '🔒'}</span>
                <span className="truncate font-medium">{a.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Хронология открытых глав (можно переслушать реплики!) */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
        <div className="text-[11px] font-mono-tech uppercase text-zinc-400">Пройденные главы кампании</div>
        {STORY_CHAPTERS.filter((c) => c.chapter <= storyChapter).map((ch) => (
          <div
            key={ch.chapter}
            className="flex items-center justify-between gap-2 p-2 rounded bg-zinc-900/80 border border-zinc-800 text-xs"
          >
            <div className="min-w-0">
              <div className="font-bold text-zinc-200 truncate">{ch.title}</div>
              <div className="text-[10px] text-zinc-400 truncate">{ch.objective}</div>
            </div>
            {ch.dialogues[0] && (
              <button
                type="button"
                onClick={() =>
                  enqueueDialogue(
                    ch.dialogues[0].speaker,
                    ch.dialogues[0].mood,
                    ch.dialogues[0].text,
                    7.0
                  )
                }
                title="Перечитать диалог главы"
                className="p-1.5 rounded bg-zinc-800 hover:bg-amber-500 hover:text-black text-zinc-300 cursor-pointer shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
