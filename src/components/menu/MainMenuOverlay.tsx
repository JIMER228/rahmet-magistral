// language: TypeScript, file: src/components/menu/MainMenuOverlay.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AudioManager } from '../../core/AudioManager';
import { DIFFICULTY_PROFILES } from '../../core/DifficultyConfig';
import { formatNum } from '../../core/formatters';
import { listSlotSummaries } from '../../core/SaveManager';
import { useGameStore } from '../../store/useGameStore';
import { DifficultyId } from '../../types/game';
import { MenuPipelineAnimation } from './MenuPipelineAnimation';

type MenuScreen = 'home' | 'new_game' | 'saves' | 'settings';

export const MainMenuOverlay: React.FC = () => {
  const [screen, setScreen] = useState<MenuScreen>('home');
  const [selectedDiff, setSelectedDiff] = useState<DifficultyId>('dispatcher');
  const [selectedSlot, setSelectedSlot] = useState<1 | 2 | 3>(1);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [, forceRefresh] = useState(0);

  const s = useGameStore();
  if (!s.inMainMenu) return null;

  const slots = listSlotSummaries();
  const hasAnySave = slots.some((sl) => sl.exists);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3200);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Живой стратегический монитор: Унитазы Самары -> Магистраль -> Алматы -> 12 видов Депеш */}
      <MenuPipelineAnimation />

      {/* Строгий правительственно-военный терминал управления (поднят чуть выше трубы!) */}
      <div className="relative z-10 w-full max-w-lg -mt-24 bg-[#090d12]/92 backdrop-blur-md border border-zinc-600 shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-5 text-zinc-100 font-mono-tech">
        {/* Угловые прицельные скобы */}
        <span className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-amber-500" />
        <span className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-amber-500" />
        <span className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-amber-500" />
        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-amber-500" />

        {/* Государственная шапка */}
        <div className="border-b border-zinc-800 pb-3 mb-4 flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] text-amber-400 tracking-widest uppercase">
              МИНИСТЕРСТВО БИОТРАНЗИТА · ДИРЕКТИВА №980-665
            </div>
            <h1 className="mt-1 font-display text-2xl md:text-3xl font-bold tracking-wider text-white uppercase">
              АСУ ТП «РАХМЕТ-МАГИСТРАЛЬ»
            </h1>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              Оперативный контур: г. Самара (отправка) ───► г. Алматы (приём)
            </div>
          </div>
          <div className="px-2 py-0.5 border border-red-700/80 bg-red-950/50 text-[9px] text-red-300 font-bold shrink-0">
            ГРИФ: ДСП
          </div>
        </div>

        {statusMsg && (
          <div className="mb-3 px-3 py-1.5 bg-emerald-950/90 border border-emerald-600 text-[11px] text-emerald-200 uppercase text-center">
            {statusMsg}
          </div>
        )}

        {screen === 'home' && (
          <div className="space-y-2">
            {hasAnySave && (
              <button
                type="button"
                onClick={() => {
                  AudioManager.preloadAll();
                  s.setInMainMenu(false);
                }}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs tracking-wider uppercase flex items-center justify-between cursor-pointer transition"
              >
                <span>▸ ПРОДОЛЖИТЬ ДЕЖУРСТВО [СЛОТ #{s.activeSlot}]</span>
                <span>ГЛ.{s.storyChapter} · {formatNum(s.gratitude)} ЕД.</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setScreen('new_game')}
              className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs tracking-wider uppercase text-left cursor-pointer transition"
            >
              ▸ НОВАЯ СМЕНА (УСТАНОВКА РЕГЛАМЕНТА СЛОЖНОСТИ)
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setScreen('saves')}
                className="py-2.5 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-[11px] font-bold tracking-wider uppercase cursor-pointer"
              >
                АРХИВ СМЕН (3 СЛОТА)
              </button>
              <button
                type="button"
                onClick={() => setScreen('settings')}
                className="py-2.5 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-[11px] font-bold tracking-wider uppercase cursor-pointer"
              >
                ПАРАМЕТРЫ ТЕРМИНАЛА
              </button>
            </div>
          </div>
        )}

        {screen === 'new_game' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="text-[11px] text-zinc-400 hover:text-white uppercase cursor-pointer"
            >
              ◂ ВОЗВРАТ В ГЛАВНЫЙ ТЕРМИНАЛ
            </button>

            <div className="text-[11px] text-zinc-300 uppercase">
              Уровень допуска и регламент нагрузки <span className="text-amber-400">(не подлежит смене в ходе смены)</span>:
            </div>

            <div className="space-y-1.5">
              {(['intern', 'dispatcher', 'apocalypse'] as const).map((id) => {
                const prof = DIFFICULTY_PROFILES[id];
                const active = selectedDiff === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedDiff(id)}
                    className={`w-full text-left p-2.5 border transition cursor-pointer ${
                      active
                        ? `${prof.badgeColor}`
                        : 'bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold uppercase">
                      <span>{prof.name}</span>
                      <span className="text-[10px] opacity-80">{prof.tagline}</span>
                    </div>
                    <p className="text-[11px] opacity-90 mt-0.5 leading-snug font-sans">{prof.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-zinc-400 uppercase">Ячейка архива:</span>
              <div className="flex gap-1.5">
                {([1, 2, 3] as const).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`px-3 py-1 border text-xs font-bold uppercase cursor-pointer ${
                      selectedSlot === slot
                        ? 'bg-amber-500 border-amber-400 text-black'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-300'
                    }`}
                  >
                    СЛОТ #{slot}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                AudioManager.preloadAll();
                s.startNewGame(selectedDiff, selectedSlot);
                setScreen('home');
              }}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs tracking-wider uppercase cursor-pointer"
            >
              ▸ ПРИНЯТЬ ПРИСЯГУ И ЗАСТУПИТЬ НА СМЕНУ
            </button>
          </div>
        )}

        {screen === 'saves' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="text-[11px] text-zinc-400 hover:text-white uppercase cursor-pointer"
            >
              ◂ ВОЗВРАТ В ГЛАВНЫЙ ТЕРМИНАЛ
            </button>

            <div className="space-y-1.5">
              {slots.map((sl) => (
                <div
                  key={sl.slot}
                  className="p-2.5 bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-amber-400 uppercase">
                      ЯЧЕЙКА #{sl.slot} {s.activeSlot === sl.slot ? '[АКТИВНА]' : ''}
                    </div>
                    {sl.exists ? (
                      <div className="text-[10px] text-zinc-400 truncate">
                        ГЛ.{sl.chapter} · {DIFFICULTY_PROFILES[sl.difficulty ?? 'dispatcher'].name.toUpperCase()} · {formatNum(sl.gratitude ?? 0)} ЕД.
                      </div>
                    ) : (
                      <div className="text-[10px] text-zinc-600 uppercase">НЕТ ЗАПИСИ</div>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        s.saveToSlot(sl.slot);
                        forceRefresh((n) => n + 1);
                        notify(`ЗАПИСЬ СОХРАНЕНА В ЯЧЕЙКУ #${sl.slot}`);
                      }}
                      className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-200 text-[10px] font-bold uppercase cursor-pointer"
                    >
                      ЗАПИСЬ
                    </button>
                    {sl.exists && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            AudioManager.preloadAll();
                            s.loadFromSlot(sl.slot);
                            setScreen('home');
                          }}
                          className="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold uppercase cursor-pointer"
                        >
                          ЗАГРУЗКА
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            s.deleteSlot(sl.slot);
                            forceRefresh((n) => n + 1);
                            notify(`ЯЧЕЙКА #${sl.slot} ОЧИЩЕНА`);
                          }}
                          className="p-1 bg-red-950/70 hover:bg-red-800 border border-red-800 text-red-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-zinc-800 space-y-1.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const code = s.exportSaveCode();
                    navigator.clipboard?.writeText(code).catch(() => {});
                    setImportText(code);
                    notify('ШИФР-КЛЮЧ СКОПИРОВАН В БУФЕР');
                  }}
                  className="flex-1 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-bold uppercase cursor-pointer"
                >
                  ВЫГРУЗИТЬ ШИФР
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (s.importSaveCode(importText)) {
                      notify('ШИФР ПРИНЯТ · СМЕНА ВОССТАНОВЛЕНА');
                      setScreen('home');
                    } else {
                      notify('ОШИБКА КОНТРОЛЬНОЙ СУММЫ ШИФРА');
                    }
                  }}
                  className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] uppercase cursor-pointer"
                >
                  ВВЕСТИ ШИФР
                </button>
              </div>
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Вставьте шифр-строку архива смены..."
                className="w-full px-2.5 py-1.5 bg-black border border-zinc-700 text-[11px] text-zinc-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        )}

        {screen === 'settings' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="text-[11px] text-zinc-400 hover:text-white uppercase cursor-pointer"
            >
              ◂ ВОЗВРАТ В ГЛАВНЫЙ ТЕРМИНАЛ
            </button>

            <div className="space-y-3 p-3 bg-zinc-950 border border-zinc-800 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1.5 uppercase">
                  <span>УРОВЕНЬ АУДИОСИГНАЛА ТЕРМИНАЛА</span>
                  <span className="text-amber-400 font-bold">
                    {Math.round(s.settings.masterVolume * 100)}%
                  </span>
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
                  onMouseUp={() => AudioManager.play('btn_click', { vol: 0.9 })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-zinc-800 uppercase text-[11px]">
                <span>БЛОКИРОВКА АКУСТИЧЕСКОГО ТРАКТА (MUTE)</span>
                <input
                  type="checkbox"
                  checked={s.settings.muted}
                  onChange={(e) => s.updateSettings({ muted: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-zinc-800 uppercase text-[11px]">
                <span>СЕЙСМИЧЕСКИЙ ОТКЛИК КАМЕРЫ (СКРИНШЕЙК)</span>
                <input
                  type="checkbox"
                  checked={s.settings.screenShakeEnabled}
                  onChange={(e) => s.updateSettings({ screenShakeEnabled: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
