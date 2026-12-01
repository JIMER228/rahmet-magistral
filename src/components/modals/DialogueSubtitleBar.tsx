// language: TypeScript, file: src/components/modals/DialogueSubtitleBar.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { ChevronRight, MessageSquareQuote } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { ArchitectFaceSvg } from '../desk/CharacterSvg';

export const DialogueSubtitleBar: React.FC = () => {
  const dlg = useGameStore((s) => s.currentDialogue);
  const timer = useGameStore((s) => s.dialogueTimer);
  const queueLen = useGameStore((s) => s.dialogueQueue.length);
  const laptopOpen = useGameStore((s) => s.laptopOpen);
  const inMainMenu = useGameStore((s) => s.inMainMenu);
  const dismissDialogue = useGameStore((s) => s.dismissDialogue);

  if (!dlg || inMainMenu) return null;

  const pct = Math.max(0, Math.min(100, (timer / Math.max(1, dlg.durationSec)) * 100));
  const isEvil = dlg.mood === 'evil';
  const isDispatcher = dlg.mood === 'dispatcher';

  return (
    <div
      className={`fixed z-[45] w-[92%] max-w-xl pointer-events-auto transition-all duration-200 ${
        laptopOpen
          ? 'top-2 left-1/2 -translate-x-1/2'
          : 'top-[102px] left-1/2 lg:left-[34%] -translate-x-1/2'
      }`}
    >
      <div
        className={`relative rounded-2xl border-2 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.92)] backdrop-blur-md flex items-center gap-3.5 ${
          isEvil
            ? 'bg-gradient-to-r from-[#24090b]/95 via-[#1a0a0d]/95 to-[#120709]/95 border-red-500 text-red-50'
            : isDispatcher
            ? 'bg-gradient-to-r from-[#0e1b2a]/95 to-[#0b121c]/95 border-cyan-500/80 text-cyan-50'
            : 'bg-gradient-to-r from-[#1d1a14]/95 to-[#13151a]/95 border-amber-400/90 text-amber-50'
        }`}
      >
        {/* Портрет говорящего */}
        <div
          className={`w-16 h-16 rounded-xl border-2 shrink-0 flex items-center justify-center overflow-hidden ${
            isEvil
              ? 'bg-red-950 border-red-500'
              : isDispatcher
              ? 'bg-cyan-950 border-cyan-500'
              : 'bg-zinc-900 border-amber-500'
          }`}
        >
          {isDispatcher ? (
            <MessageSquareQuote className="w-8 h-8 text-cyan-300" />
          ) : (
            <ArchitectFaceSvg evil={isEvil} sly={dlg.mood === 'sly'} talking className="w-16 h-16" />
          )}
        </div>

        {/* Текст реплики */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`text-xs font-mono-tech font-bold uppercase tracking-wider ${
                isEvil ? 'text-red-400' : isDispatcher ? 'text-cyan-300' : 'text-amber-300'
              }`}
            >
              {dlg.speaker}
            </span>
            <button
              type="button"
              onClick={dismissDialogue}
              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              {queueLen > 0 ? `Далее (${queueLen})` : 'Понял'} <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-sm leading-snug font-medium text-white/95">{dlg.text}</p>

          {/* Полоска авто-таймера */}
          <div className="mt-2 h-1 w-full rounded-full bg-black/50 overflow-hidden">
            <div
              className={`h-full transition-[width] duration-150 ${
                isEvil ? 'bg-red-500' : isDispatcher ? 'bg-cyan-400' : 'bg-amber-400'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
