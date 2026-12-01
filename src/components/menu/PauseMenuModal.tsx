// language: TypeScript, file: src/components/menu/PauseMenuModal.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { AudioManager } from '../../core/AudioManager';
import { DIFFICULTY_PROFILES } from '../../core/DifficultyConfig';
import { useGameStore } from '../../store/useGameStore';

export const PauseMenuModal: React.FC = () => {
  const [savedToast, setSavedToast] = useState(false);
  const s = useGameStore();

  if (!s.pauseMenuOpen || s.inMainMenu) return null;

  return (
    <div className="fixed inset-0 z-[58] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-[#0b1015] border border-zinc-600 shadow-[0_24px_80px_rgba(0,0,0,0.95)] p-5 text-zinc-100 font-mono-tech">
        {/* Строгие угловые скобы */}
        <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-amber-500" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-amber-500" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-amber-500" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-amber-500" />

        <div className="border-b border-zinc-800 pb-3 mb-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-amber-400 tracking-widest uppercase">
              ПРОТОКОЛ ОПЕРАТИВНОЙ ПАУЗЫ · УЗЕЛ 02-АЛМ
            </div>
            <h2 className="font-display text-xl font-bold tracking-wider text-white mt-0.5 uppercase">
              ДЕЖУРСТВО ПРИОСТАНОВЛЕНО
            </h2>
          </div>
          <span className="px-2 py-0.5 border border-zinc-700 bg-zinc-900 text-[10px] text-zinc-300">
            ESC
          </span>
        </div>

        <div className="mb-4 p-2.5 bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-400 flex justify-between">
          <span>СЛОТ #{s.activeSlot} · ГЛАВА {s.storyChapter}</span>
          <span className="text-amber-300">{DIFFICULTY_PROFILES[s.difficulty].name.toUpperCase()}</span>
        </div>

        {savedToast && (
          <div className="mb-3 p-2 bg-emerald-950/90 border border-emerald-500 text-[11px] text-emerald-200 text-center">
            ПРОТОКОЛ СМЕНЫ ЗАПИСАН В СЛОТ #{s.activeSlot}
          </div>
        )}

        {/* Оперативные настройки звука прямо в паузе */}
        <div className="mb-4 p-3 bg-zinc-950/80 border border-zinc-800 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-zinc-300">УРОВЕНЬ АУДИОСИГНАЛА</span>
            <span className="text-amber-400">{Math.round(s.settings.masterVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(s.settings.masterVolume * 100)}
            onChange={(e) => {
              const vol = Number(e.target.value) / 100;
              s.updateSettings({ masterVolume: vol, muted: vol === 0 });
            }}
            onMouseUp={() => AudioManager.play('btn_click', { vol: 0.85 })}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex items-center justify-between pt-1 border-t border-zinc-800 text-[11px]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={s.settings.muted}
                onChange={(e) => s.updateSettings({ muted: e.target.checked })}
                className="accent-amber-500"
              />
              <span>ОТКЛ. ЗВУК</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={s.settings.screenShakeEnabled}
                onChange={(e) => s.updateSettings({ screenShakeEnabled: e.target.checked })}
                className="accent-amber-500"
              />
              <span>ВИБРООТКЛИК КАМЕРЫ</span>
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => s.setPauseMenuOpen(false)}
            className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs tracking-wider uppercase cursor-pointer"
          >
            [ESC] ВОЗОБНОВИТЬ ДЕЖУРСТВО
          </button>

          <button
            type="button"
            onClick={() => {
              s.saveToSlot(s.activeSlot);
              setSavedToast(true);
              setTimeout(() => setSavedToast(false), 2200);
            }}
            className="w-full py-2 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-xs tracking-wider uppercase cursor-pointer"
          >
            ЗАФИКСИРОВАТЬ СОХРАНЕНИЕ (СЛОТ #{s.activeSlot})
          </button>

          <button
            type="button"
            onClick={() => s.setInMainMenu(true)}
            className="w-full py-2 px-4 bg-red-950/70 hover:bg-red-900 border border-red-700/80 text-red-200 font-bold text-xs tracking-wider uppercase cursor-pointer"
          >
            ВЫЙТИ В ГЛАВНЫЙ ТЕРМИНАЛ МЕНЮ
          </button>
        </div>
      </div>
    </div>
  );
};
