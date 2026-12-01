// language: TypeScript, file: src/components/modals/PassportRevealModal.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { AudioManager } from '../../core/AudioManager';
import { useGameStore } from '../../store/useGameStore';
import { ArchitectFaceSvg } from '../desk/CharacterSvg';

export const PassportRevealModal: React.FC = () => {
  const open = useGameStore((s) => s.passportModalOpen);
  const closePassportModal = useGameStore((s) => s.closePassportModal);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-xl w-full rounded-2xl bg-[#1a0d0e] border-4 border-red-600 shadow-[0_0_80px_rgba(220,38,38,0.6)] p-5 text-zinc-100 relative overflow-hidden">
        <div className="text-center mb-3">
          <span className="px-3 py-1 rounded bg-red-700 text-white text-xs font-mono-tech uppercase tracking-widest font-bold animate-pulse">
            ШОК-РАЗОБЛАЧЕНИЕ В ДИСПЕТЧЕРСКОЙ!
          </span>
          <h2 className="mt-2 font-display text-2xl text-red-400 font-bold">
            МАСТЕР ВЫТАЩИЛ СВОЙ НАСТОЯЩИЙ ПАСПОРТ...
          </h2>
        </div>

        {/* Разворот паспорта */}
        <div className="grid grid-cols-1 sm:grid-cols-2 rounded-xl overflow-hidden border-4 border-[#5c1218] bg-[#f4e8d1] text-stone-900 shadow-2xl">
          {/* Левая страница: Фото слесаря и подпись */}
          <div className="p-4 border-b sm:border-b-0 sm:border-r-2 border-stone-400/70 flex flex-col items-center justify-between bg-[radial-gradient(circle,#fbf4e4_0%,#e7d4b1_100%)]">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-red-900 font-bold">
              УДОСТОВЕРЕНИЕ ЛИЧНОСТИ № 980-665
            </div>

            <div className="my-2 p-2 bg-stone-200 border-2 border-stone-700 shadow-inner relative">
              <ArchitectFaceSvg evil className="w-28 h-28" />
              {/* Круглая печать поверх фото */}
              <div className="absolute -bottom-3 -right-4 w-16 h-16 rounded-full border-2 border-red-700/80 text-red-700/90 flex items-center justify-center text-[7px] font-bold text-center rotate-[-18deg] bg-red-500/10 pointer-events-none">
                КРОМО-НАДЗОР
                <br />
                9.80665 Гц
              </div>
            </div>

            <div className="w-full text-center text-xs font-mono-tech border-t border-stone-400 pt-1.5">
              Личная подпись: <span className="italic font-bold">~ШароверыСюда~</span>
            </div>
          </div>

          {/* Правая страница: Крупные красные печати */}
          <div className="p-4 flex flex-col justify-between bg-[radial-gradient(circle,#fbf4e4_0%,#e7d4b1_100%)] relative">
            <div className="space-y-1.5 text-xs">
              <div>
                <span className="text-[10px] text-stone-500 block">ПОЗЫВНОЙ / Ф.И.О.:</span>
                <strong className="text-sm font-bold text-stone-950">ВИТАЛИЙ АРКАДЬЕВИЧ</strong>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 block">ДОЛЖНОСТЬ:</span>
                <strong className="text-red-800">ПРОЕКТИРОВЩИК ГОВНО-МАГИСТРАЛИ</strong>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 block">НАУЧНАЯ СТЕПЕНЬ:</span>
                <strong>Магистр Мембранной Дискодинамики</strong>
              </div>
            </div>

            {/* Штампы 280 УК РФ и Архитектор-Экстремист */}
            <div className="my-3 space-y-2">
              <div className="border-4 border-red-700 text-red-700 px-2 py-1 text-center font-display font-black text-base tracking-wider rotate-[-4deg] bg-red-600/10">
                АРХИТЕКТОР-ЭКСТРЕМИСТ
              </div>
              <div className="border-2 border-red-900 text-red-900 px-2 py-0.5 text-center font-mono-tech font-bold text-xs rotate-[3deg]">
                ОСОБАЯ ОТМЕТКА: ст. 280 УК РФ
              </div>
            </div>

            <div className="text-[10px] text-stone-600 italic leading-tight">
              «Трубу в Алматы построил лично, чтобы стряхивать весь самарский поток в ваш узел Хладни! АХАХАХА!»
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            AudioManager.play('evil_laugh', { vol: 0.7 });
            closePassportModal();
          }}
          className="mt-4 w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm cursor-pointer shadow-lg"
        >
          ВОТ ТЫ ГДЕ, ГАД! ПРОДОЛЖИТЬ СМЕНУ!
        </button>
      </div>
    </div>
  );
};
