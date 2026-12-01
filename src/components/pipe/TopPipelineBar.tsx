// language: TypeScript, file: src/components/pipe/TopPipelineBar.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { AlertTriangle, Gauge, Radio, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const TopPipelineBar: React.FC = () => {
  const act = useGameStore((s) => s.act);
  const pipeStage = useGameStore((s) => s.pipeStage);
  const pipePressure = useGameStore((s) => s.pipePressure);
  const pipeIntegrity = useGameStore((s) => s.pipeIntegrity);
  const activeTool = useGameStore((s) => s.activeTool);
  const activeEvents = useGameStore((s) => s.activeEvents);
  const applyToolToPipe = useGameStore((s) => s.applyToolToPipe);
  const releasePipeValve = useGameStore((s) => s.releasePipeValve);

  const isLeaking = pipeStage === 'leaking' || pipeStage === 'waiting_worker';
  const isGolden = pipeStage === 'golden';
  const hydro = activeEvents.find((e) => e.type === 'hydro_hammer');
  const leak = activeEvents.find((e) => e.type === 'pipe_leak');

  return (
    <header className="relative z-30 select-none">
      {/* Статическая верхняя панель креплений и телеметрии */}
      <div className="bg-[#121519] border-b border-zinc-800 px-4 py-1.5 flex items-center justify-between text-xs font-mono-tech">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold tracking-wider">
            АСУ ТП «ДерьмоПоток-KZ» {act === 2 ? '· АКТ II [12-СТВОЛЬНАЯ]' : '· АКТ I'}
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-zinc-400">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            Частота плиты: <strong className="text-emerald-300">9.80665 Гц</strong>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded border ${
              pipePressure > 105
                ? 'bg-red-950/80 border-red-500 text-red-200 animate-pulse'
                : 'bg-zinc-900 border-zinc-700 text-zinc-200'
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-amber-400" />
            <span>{Math.round(pipePressure)} АТМ</span>
          </div>
          <div
            className={`px-2 py-0.5 rounded border ${
              pipeIntegrity < 45
                ? 'bg-red-950/80 border-red-500 text-red-300 font-bold animate-pulse'
                : 'bg-zinc-900 border-zinc-700 text-emerald-300'
            }`}
            title="При давлении > 105 АТМ шов изнашивается. На 0% трубу сорвёт! Крути красный вентиль справа."
          >
            Шов: {Math.round(pipeIntegrity)}%
          </div>
          {hydro && (
            <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold animate-bounce">
              ТРОМБ! Жми ВАНТУЗОМ по трубе ({hydro.progress}/{hydro.maxProgress})
            </span>
          )}
          {leak && (
            <span className="px-2 py-0.5 rounded bg-amber-600 text-black font-bold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              {pipeStage === 'waiting_worker'
                ? 'МАСТЕР В ПУТИ / ЧИНИТ ТРУБУ'
                : `ПРОРЫВ ${leak.errorCode} — ПИШИ В GOVNOMAIL!`}
            </span>
          )}
          {isGolden && (
            <span className="px-2 py-0.5 rounded bg-yellow-500 text-black font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> ЗОЛОТОЙ ВЫБРОС x8!
            </span>
          )}
        </div>
      </div>

      {/* Сама физическая труба «Самара -> Алматы», падающая при прорыве */}
      <div
        onClick={applyToolToPipe}
        title={
          activeTool === 'plunger'
            ? 'Кликни, чтобы пробить затор вантузом!'
            : 'Главная говно-магистраль «Самара → Алматы»'
        }
        className={`relative h-14 w-full transition-transform duration-500 ease-in cursor-pointer ${
          hydro ? 'animate-pipe-shake' : ''
        }`}
        style={{
          transformOrigin: 'left top',
          transform: isLeaking ? 'translateY(42px) rotate(3.2deg)' : 'translateY(0) rotate(0deg)',
        }}
      >
        {/* Основной стальной цилиндр трубы */}
        <div
          className={`absolute inset-x-0 top-1 h-11 border-y-2 shadow-[0_12px_26px_rgba(0,0,0,0.85)] flex items-center justify-between px-6 ${
            isGolden
              ? 'bg-gradient-to-b from-yellow-300 via-amber-500 to-yellow-800 border-yellow-200'
              : act === 2
              ? 'bg-gradient-to-b from-red-900 via-zinc-800 to-stone-950 border-red-500/80'
              : 'bg-gradient-to-b from-zinc-500 via-zinc-700 to-stone-900 border-zinc-950'
          }`}
        >
          {/* Заклёпки и фланцы */}
          {[12, 28, 50, 72, 88].map((pos) => (
            <div
              key={pos}
              style={{ left: `${pos}%` }}
              className="absolute top-0 bottom-0 w-3 bg-gradient-to-r from-zinc-400 via-zinc-600 to-zinc-800 border-x border-black/80"
            />
          ))}

          {/* Смотровое стекло потока с бегущей текстурой жижи и пузырьками */}
          <div className="relative z-10 ml-10 px-3.5 py-1 rounded bg-black/80 border border-zinc-600 text-[11px] font-mono-tech text-amber-300 tracking-widest shadow-inner">
            {act === 2 ? 'САМАРА-0 ═══► 12-СТВОЛЬНЫЙ АЛМАТЫ' : 'САМАРА ════► АЛМАТЫ'}
          </div>

          <div className="relative z-10 w-52 h-7 rounded-full bg-stone-950 border-2 border-zinc-500 overflow-hidden shadow-[inset_0_3px_8px_rgba(0,0,0,0.9)]">
            <div
              className="h-full w-full animate-flow-scroll"
              style={{
                backgroundImage: isGolden
                  ? 'repeating-linear-gradient(90deg, #facc15 0px, #fef08a 14px, #d97706 28px, #facc15 40px)'
                  : 'repeating-linear-gradient(90deg, #5c3a16 0px, #855220 14px, #3b2209 28px, #5c3a16 40px)',
              }}
            />
            {/* Стеклянный блик смотрового окошка */}
            <div className="absolute inset-x-3 top-0.5 h-1.5 rounded-full bg-white/25 pointer-events-none" />
          </div>

          {/* Пробоина в трубе при течи */}
          {isLeaking && (
            <div className="absolute left-1/2 -translate-x-1/2 top-2 z-20 flex flex-col items-center">
              <div className="w-16 h-8 bg-[#241304] rounded-full border-2 border-orange-500 shadow-[0_0_20px_rgba(234,88,12,0.8)] flex items-center justify-center">
                <span className="text-[10px] font-bold text-orange-300">ПРОБОИНА</span>
              </div>
              <div className="w-5 h-16 bg-gradient-to-b from-[#6b4417] via-[#4f300d] to-transparent opacity-90 blur-[1px] animate-pulse" />
            </div>
          )}

          {/* Интерактивный красный вентиль сброса давления */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              releasePipeValve();
            }}
            title="Стравить давление (-22 АТМ), чтобы трубу не разорвало!"
            className={`relative z-20 mr-6 flex items-center gap-2 px-2 py-0.5 rounded-full border cursor-pointer transition ${
              pipePressure > 100
                ? 'bg-red-950/90 border-red-400 animate-pulse'
                : 'bg-black/40 border-zinc-600 hover:border-amber-400'
            }`}
          >
            <span className="text-[9px] font-mono-tech font-bold text-amber-200">СБРОС</span>
            <div className="w-8 h-8 rounded-full border-4 border-red-600 bg-zinc-900 flex items-center justify-center shadow-lg hover:rotate-90 active:rotate-180 transition-transform">
              <div className="w-5 h-1 bg-red-500" />
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
