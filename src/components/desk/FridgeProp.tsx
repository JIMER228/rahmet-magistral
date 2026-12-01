// language: TypeScript, file: src/components/desk/FridgeProp.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Snowflake } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

/**
 * Интерактивный хотспот, наложенный ровно поверх реального советского холодильника
 * «Бирюса» на фоне диспетчерской (left 8..26%, top 31..80%).
 */
export const FridgeProp: React.FC = () => {
  const fridgeFill = useGameStore((s) => s.fridgeFill);
  const fridgeBoostSec = useGameStore((s) => s.fridgeBoostSec);
  const toggleFridgeModal = useGameStore((s) => s.toggleFridgeModal);

  const rumbling = fridgeFill >= 60;
  const readyToDrain = fridgeFill >= 20;

  return (
    <button
      type="button"
      onClick={() => toggleFridgeModal(true)}
      title="Холодильник «Бирюса» (теплообменник от мини-игры на ноутбуке). Кликни, чтобы слить холод в магистраль!"
      style={{
        left: '6.5%',
        top: '31%',
        width: '17%',
        height: '49%',
      }}
      className={`group absolute z-10 rounded-2xl transition cursor-pointer flex flex-col items-center justify-between py-4 px-2 border-2 ${
        readyToDrain
          ? 'border-cyan-400/50 hover:border-cyan-300 bg-cyan-400/5 hover:bg-cyan-400/15 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
          : 'border-transparent hover:border-white/30 hover:bg-white/5'
      } ${rumbling ? 'animate-fridge-rumble' : ''}`}
    >
      {/* Магнитная наклейка-индикатор на дверце холодильника */}
      <div className="w-full max-w-[125px] rounded-md bg-zinc-950/90 border border-amber-500/70 px-2 py-1 shadow-lg text-center">
        <div className="text-[9px] font-mono-tech uppercase tracking-wider text-amber-300 font-bold">
          БИРЮСА · БУФЕР
        </div>
        <div className="mt-1 h-2 w-full rounded-sm bg-zinc-800 overflow-hidden border border-zinc-700">
          <div
            className={`h-full transition-all duration-300 ${
              fridgeFill >= 85 ? 'bg-red-500 animate-pulse' : 'bg-gradient-to-r from-amber-700 to-cyan-400'
            }`}
            style={{ width: `${fridgeFill}%` }}
          />
        </div>
        <div className="mt-0.5 text-[10px] font-mono-tech font-bold text-cyan-300">
          {fridgeBoostSec > 0 ? (
            <span className="inline-flex items-center gap-0.5 text-cyan-200">
              <Snowflake className="w-3 h-3 animate-spin" /> x2 ({Math.ceil(fridgeBoostSec)}с)
            </span>
          ) : readyToDrain ? (
            `Слить (${Math.round(fridgeFill)}%)`
          ) : (
            `${Math.round(fridgeFill)}%`
          )}
        </div>
      </div>

      {/* Лужица на полу у подножия холодильника при переполнении */}
      {fridgeFill >= 55 && (
        <div
          className="w-4/5 h-3 rounded-full bg-[#4a2b0d]/85 blur-[1px] shadow-md translate-y-4 pointer-events-none"
        />
      )}
    </button>
  );
};
