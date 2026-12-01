// language: TypeScript, file: src/components/modals/ButtonRepairModal.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Wrench, Droplets, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const ButtonRepairModal: React.FC = () => {
  const open = useGameStore((s) => s.buttonRepairOpen);
  const screws = useGameStore((s) => s.repairScrews);
  const wd40 = useGameStore((s) => s.repairWd40);
  const nutTurns = useGameStore((s) => s.repairNutTurns);
  const setButtonRepairOpen = useGameStore((s) => s.setButtonRepairOpen);
  const unscrew = useGameStore((s) => s.repairUnscrewBolt);
  const spray = useGameStore((s) => s.repairSprayWd40);
  const turnNut = useGameStore((s) => s.repairTurnNut);

  if (!open) return null;

  const coverOff = screws.every(Boolean);
  const lubricated = wd40 >= 3;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-zinc-800 to-zinc-950 border-4 border-amber-500/80 shadow-[0_25px_70px_rgba(0,0,0,0.95)] p-4 text-zinc-100">
        <div className="flex items-center justify-between border-b border-zinc-700 pb-2 mb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-amber-400">
              🔧 РЕМОНТНЫЙ ЛЮЧОК ПУЛЬТА «РАХМЕТ-М1»
            </h3>
            <p className="text-[11px] text-zinc-400">
              {!coverOff
                ? 'Этап 1: Выкрути кликами все 4 ржавых винта на защитной крышке!'
                : !lubricated
                ? `Этап 2: Пшикни WD-40 в заклинившую шестерню (${wd40}/3)!`
                : `Этап 3: Прокрути центральную гайку ключом (${nutTurns}/3)!`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setButtonRepairOpen(false)}
            className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Интерактивный механизм внутри корпуса */}
        <div className="relative h-64 rounded-xl bg-[#111318] border-2 border-zinc-700 overflow-hidden flex items-center justify-center shadow-inner">
          {/* Внутренний механизм под крышкой (шестерня + гайка) */}
          <div className="flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="w-44 h-44 transition-transform duration-300"
              style={{ transform: `rotate(${nutTurns * 45}deg)` }}
            >
              {/* Шестерня: ржавая -> чистая после WD-40 */}
              <circle
                cx="90"
                cy="90"
                r="62"
                fill={lubricated ? '#64748b' : '#78350f'}
                stroke={lubricated ? '#cbd5e1' : '#b45309'}
                strokeWidth="12"
                strokeDasharray="16 10"
              />
              <circle cx="90" cy="90" r="42" fill="#1e293b" stroke="#475569" strokeWidth="4" />
              {/* Центральная шестигранная гайка */}
              <polygon
                points="90,56 118,73 118,107 90,124 62,107 62,73"
                fill={lubricated ? '#eab308' : '#92400e'}
                stroke="#0f172a"
                strokeWidth="3"
              />
              <circle cx="90" cy="90" r="14" fill="#0f172a" />
            </svg>
          </div>

          {/* Пена WD-40 */}
          {coverOff && wd40 > 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                style={{ opacity: wd40 * 0.28 }}
                className="w-40 h-40 rounded-full bg-cyan-300/35 blur-md animate-pulse"
              />
            </div>
          )}

          {/* Защитная стальная крышка с 4 винтами (исчезает когда все выкручены) */}
          {!coverOff && (
            <div className="absolute inset-4 rounded-xl bg-gradient-to-br from-zinc-600 via-zinc-700 to-zinc-800 border-2 border-zinc-500 shadow-2xl flex items-center justify-center">
              <div className="text-center font-mono-tech">
                <div className="text-xs font-bold text-amber-300">КРЫШКА ЗАКЛИНИЛА</div>
                <div className="text-[10px] text-zinc-300 mt-1">Кликни по всем 4 винтам по углам</div>
              </div>
              {[
                { idx: 0, pos: 'top-3 left-3' },
                { idx: 1, pos: 'top-3 right-3' },
                { idx: 2, pos: 'bottom-3 left-3' },
                { idx: 3, pos: 'bottom-3 right-3' },
              ].map((b) => (
                <button
                  key={b.idx}
                  type="button"
                  disabled={screws[b.idx]}
                  onClick={() => unscrew(b.idx)}
                  className={`absolute ${b.pos} w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                    screws[b.idx]
                      ? 'opacity-0 scale-0 pointer-events-none'
                      : 'bg-amber-700 border-amber-400 hover:scale-110 shadow-lg'
                  }`}
                  title="Выкрутить винт отвёрткой"
                >
                  <div className="w-6 h-1 bg-zinc-950 rotate-45" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Кнопки этапов 2 и 3 */}
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={!coverOff || lubricated}
            onClick={spray}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
              coverOff && !lubricated
                ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-lg animate-pulse'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            <Droplets className="w-4 h-4" /> ПШИКНУТЬ WD-40 ({wd40}/3)
          </button>

          <button
            type="button"
            disabled={!lubricated}
            onClick={turnNut}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
              lubricated
                ? 'bg-amber-400 hover:bg-amber-300 text-black shadow-lg animate-bounce'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            <Wrench className="w-4 h-4" /> КРУТИТЬ КЛЮЧОМ ({nutTurns}/3)
          </button>
        </div>
      </div>
    </div>
  );
};
