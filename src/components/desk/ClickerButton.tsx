// language: TypeScript, file: src/components/desk/ClickerButton.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { Wrench, Zap, Flame } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { calcEconomy } from '../../core/EconomyCalculator';
import { formatNum } from '../../core/formatters';

export const ClickerButton: React.FC = () => {
  const [pressed, setPressed] = useState(false);
  const state = useGameStore();
  const econ = calcEconomy(state);

  const jam = state.activeEvents.find((e) => e.type === 'button_jam');
  const zap = state.activeEvents.find((e) => e.type === 'current_leak');
  const heat = state.activeEvents.find((e) => e.type === 'panel_overheat');
  const usingTool = state.activeTool !== 'hand';

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (usingTool) {
      state.applyToolToButton();
      return;
    }
    setPressed(true);
    state.clickMainButton(e.clientX, e.clientY);
    setTimeout(() => setPressed(false), 95);
  };

  const dirtOpacity = Math.max(0, (100 - state.cleanliness) / 100) * 0.85;

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Индикаторы проблем пульта */}
      <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5 min-h-[24px]">
        {jam && (
          <span className="px-2.5 py-0.5 rounded bg-red-600/90 text-white text-xs font-bold flex items-center gap-1 animate-bounce">
            <Wrench className="w-3.5 h-3.5" />
            ЗАЕЛА! Этап {jam.repairSubStep + 1}/3: {['Отвёртка', 'WD-40', 'Ключ'][jam.repairSubStep]}
          </span>
        )}
        {zap && (
          <span className="px-2.5 py-0.5 rounded bg-yellow-500 text-black text-xs font-bold flex items-center gap-1 animate-pulse">
            <Zap className="w-3.5 h-3.5" /> ТОК 220В! Замотай Синей изолентой
          </span>
        )}
        {heat && (
          <span className="px-2.5 py-0.5 rounded bg-orange-600 text-white text-xs font-bold flex items-center gap-1 animate-pulse">
            <Flame className="w-3.5 h-3.5" /> ПЕРЕГРЕВ! Остуди Тряпкой или Краемер-М1
          </span>
        )}
      </div>

      {/* Корпус промышленного пульта с жёлто-чёрной окантовкой */}
      <div className="relative p-5 rounded-3xl bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-950 border-4 border-zinc-600 shadow-[0_24px_55px_rgba(0,0,0,0.92)]">
        {/* Предупреждающая полоска сверху */}
        <div
          className="h-2.5 w-full rounded-t-lg mb-3 opacity-85 border border-black/60"
          style={{
            backgroundImage: 'repeating-linear-gradient(-45deg, #eab308 0 10px, #18181b 10px 20px)',
          }}
        />

        {/* Болты по углам */}
        {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((pos) => (
          <div
            key={pos}
            className={`absolute ${pos} w-3.5 h-3.5 rounded-full bg-zinc-400 border border-zinc-900 flex items-center justify-center shadow`}
          >
            <div className="w-2.5 h-0.5 bg-zinc-900 rotate-45" />
          </div>
        ))}

        {/* Внутренний открытый механизм при заедании кнопки (отвёртка -> WD-40 -> ключ) */}
        {jam && (
          <div className="mb-2 p-2 rounded-lg bg-black/75 border border-amber-500/60 flex items-center justify-between text-[10px] font-mono-tech">
            <span className={jam.repairSubStep >= 1 ? 'text-emerald-400 line-through' : 'text-amber-300 font-bold'}>
              1. Отвёртка
            </span>
            <span className={jam.repairSubStep >= 2 ? 'text-emerald-400 line-through' : jam.repairSubStep === 1 ? 'text-cyan-300 font-bold' : 'text-zinc-500'}>
              2. WD-40
            </span>
            <span className={jam.repairSubStep === 2 ? 'text-amber-300 font-bold' : 'text-zinc-500'}>
              3. Ключ
            </span>
          </div>
        )}

        {/* Сама красная промышленная кнопка */}
        <button
          type="button"
          onClick={handlePress}
          className={`relative w-44 h-44 md:w-48 md:h-48 rounded-full border-8 border-zinc-900 flex flex-col items-center justify-center transition-all duration-75 cursor-pointer overflow-hidden ${
            jam
              ? 'translate-y-3 rotate-3 bg-gradient-to-b from-red-900 to-stone-950 grayscale-[35%]'
              : pressed
              ? 'translate-y-2 scale-[0.97] bg-gradient-to-b from-red-700 to-red-950 shadow-[0_3px_0_#450a0a]'
              : 'bg-gradient-to-b from-red-500 via-red-600 to-red-800 shadow-[0_12px_0_#450a0a,0_18px_32px_rgba(220,38,38,0.45)] hover:brightness-110'
          }`}
        >
          {/* Глянцевый блик */}
          <div className="absolute top-3 left-8 right-8 h-8 rounded-full bg-white/20 blur-[1px] pointer-events-none" />

          <span className="relative z-10 font-display text-2xl md:text-3xl font-bold tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            РАХМЕТ
          </span>
          <span className="relative z-10 text-xs font-mono-tech uppercase tracking-widest text-amber-200 mt-0.5">
            В САМАРУ!
          </span>
          <span className="relative z-10 mt-2 px-2.5 py-0.5 rounded-full bg-black/50 text-[11px] font-mono-tech text-emerald-300 border border-white/15">
            +{formatNum(econ.clickPower)} / клик
          </span>

          {/* Слой налипшей грязи прямо на кнопке */}
          {dirtOpacity > 0.05 && (
            <div
              style={{ opacity: dirtOpacity }}
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_30%_35%,#451a03_0%,transparent_45%),radial-gradient(circle_at_72%_65%,#5a320c_0%,transparent_50%),radial-gradient(circle_at_45%_80%,#3f2108_0%,transparent_40%)]"
            />
          )}
        </button>

        {/* Индикатор комбо, ульты и чистоты под кнопкой */}
        <div className="mt-4 space-y-2">
          {/* Комбо-шкала */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono-tech">
              <span className="text-zinc-400">КОМБО-ТЕМП:</span>
              <span
                className={
                  econ.comboMultiplier >= 6
                    ? 'text-orange-400 font-black animate-pulse'
                    : econ.comboMultiplier > 1
                    ? 'text-amber-300 font-bold'
                    : 'text-zinc-400'
                }
              >
                {econ.comboMultiplier >= 6 ? '🔥 OVERDRIVE x6!' : `x${econ.comboMultiplier}`}
              </span>
            </div>
            <div className="mt-0.5 h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden border border-zinc-700">
              <div
                className="h-full transition-all duration-100 bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500"
                style={{ width: `${state.comboGauge}%` }}
              />
            </div>
          </div>

          {/* Кнопка УЛЬТЫ Мега-Рахмет */}
          <button
            type="button"
            disabled={state.ultCharge < 100}
            onClick={() => state.triggerMegaUlt()}
            className={`w-full py-1.5 rounded-lg text-[11px] font-display font-bold tracking-wider transition cursor-pointer border ${
              state.ultCharge >= 100
                ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 text-black border-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.75)] animate-pulse'
                : 'bg-zinc-900/90 text-zinc-500 border-zinc-800 cursor-not-allowed'
            }`}
          >
            {state.ultCharge >= 100
              ? '⚡ МЕГА-РАХМЕТ ЗАЛП (x55)! ЖМИ!'
              : `⚡ Заряд Ульты: ${Math.round(state.ultCharge)}%`}
          </button>

          {/* Индикаторы чистоты и износа пружины */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono-tech text-zinc-400">
                <span>Чистота:</span>
                <span className={state.cleanliness < 55 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                  {Math.round(state.cleanliness)}%
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden border border-zinc-700">
                <div
                  className="h-full transition-all duration-200 bg-gradient-to-r from-amber-700 via-amber-400 to-emerald-400"
                  style={{ width: `${state.cleanliness}%` }}
                />
              </div>
            </div>
            <div title="На 100% кнопку заклинит! Можно смазать WD-40 заранее.">
              <div className="flex items-center justify-between text-[10px] font-mono-tech text-zinc-400">
                <span>Износ:</span>
                <span className={state.buttonWear > 75 ? 'text-red-400 font-bold animate-pulse' : 'text-zinc-300'}>
                  {Math.round(state.buttonWear)}%
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden border border-zinc-700">
                <div
                  className="h-full transition-all duration-200 bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500"
                  style={{ width: `${state.buttonWear}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Контактная тень корпуса пульта прямо на стальном столе */}
      <div className="w-56 h-4 -mt-2 rounded-full bg-black/80 blur-md pointer-events-none" />
    </div>
  );
};
