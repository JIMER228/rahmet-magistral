// language: TypeScript, file: src/components/modals/BlissAndFridgeModals.tsx, target: Web (React 19 + Vite)
import React, { useEffect } from 'react';
import { Stamp, X, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const BlissEndingModal: React.FC = () => {
  const endingPhase = useGameStore((s) => s.endingPhase);
  const triggerShatterTwist = useGameStore((s) => s.triggerShatterTwist);

  useEffect(() => {
    if (endingPhase !== 'bliss') return;
    const t = setTimeout(() => {
      triggerShatterTwist();
    }, 5200);
    return () => clearTimeout(t);
  }, [endingPhase, triggerShatterTwist]);

  if (endingPhase !== 'bliss') return null;

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-sky-100 via-white to-amber-100 text-slate-900 flex flex-col items-center justify-center p-6 text-center transition-all duration-1000">
      <Sparkles className="w-16 h-16 text-amber-500 animate-spin mb-4" />
      <h1 className="font-display text-4xl md:text-5xl font-black tracking-tight text-amber-700">
        ВЕЧНОЕ БЛАЖЕНСТВО ДОСТИГНУТО
      </h1>
      <p className="mt-3 max-w-lg text-base text-slate-700 font-medium">
        Архитектор-Экстремист побеждён! Говно-магистраль «Самара — Алматы» торжественно остановлена.
        В воздухе пахнет горными яблоками и чистым эфиром...
      </p>
      <button
        type="button"
        onClick={triggerShatterTwist}
        className="mt-8 px-8 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-xl cursor-pointer"
      >
        ✨ Наслаждаться вечностью
      </button>
      <span className="mt-4 text-xs text-slate-400 animate-pulse">Подождите пару секунд...</span>
    </div>
  );
};

export const FridgeModal: React.FC = () => {
  const open = useGameStore((s) => s.fridgeModalOpen);
  const fridgeFill = useGameStore((s) => s.fridgeFill);
  const openCount = useGameStore((s) => s.fridgeOpenCount);
  const toggleFridgeModal = useGameStore((s) => s.toggleFridgeModal);
  const claimFridgeBonus = useGameStore((s) => s.claimFridgeBonus);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl bg-slate-900 border-2 border-cyan-500/70 p-4 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-cyan-300">🧊 Холодильник «Бирюса-АЛМ» (на кухне)</h3>
          <button
            type="button"
            onClick={() => toggleFridgeModal(false)}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Старая «Бирюса» в углу подключена трубой прямо к параллельному унитазу в твоём ноутбуке («Унитаз-Мечты 2004»).
          Охлаждённый концентрат работает как <strong>аварийный теплообменник</strong> для главной магистрали!
        </p>
        <div className="my-3 p-3 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono-tech space-y-1">
          <div>Заполнение буфера: <strong className="text-amber-400">{Math.round(fridgeFill)}%</strong></div>
          <div className="text-cyan-300">Эффект слива: <strong>-40 АТМ давления, +25% шва, x2 TPS на 45 сек</strong></div>
          <div className="text-zinc-400">Всего циклов охлаждения: {openCount}</div>
        </div>
        <button
          type="button"
          disabled={fridgeFill < 20}
          onClick={claimFridgeBonus}
          className={`w-full py-2 rounded-lg font-bold text-xs cursor-pointer ${
            fridgeFill >= 20
              ? 'bg-cyan-500 hover:bg-cyan-400 text-black'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          {fridgeFill >= 20
            ? '📦 РАЗГРУЗИТЬ ХОЛОДИЛЬНИК И ПОЛУЧИТЬ БОНУС БЛГ!'
            : 'Нужно хотя бы 20% заполнения (играй в Унитаз-Мечты на ноуте!)'}
        </button>
      </div>
    </div>
  );
};

export const AuditOverlay: React.FC = () => {
  const audit = useGameStore((s) => s.activeEvents.find((e) => e.type === 'audit_sla'));
  const stampAudit = useGameStore((s) => s.stampAudit);

  if (!audit) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-xs rounded-xl bg-amber-950/95 border-2 border-amber-400 p-3 shadow-2xl">
      <div className="text-xs font-bold text-amber-300 mb-1">📋 ВНЕЗАПНЫЙ АУДИТ СЭС / ГОСТ</div>
      <p className="text-[11px] text-amber-100 mb-2">
        Быстро проставь печати согласования, пока проверяющий не оштрафовал смену! Осталось: {audit.subTargetsRemaining}
      </p>
      <button
        type="button"
        onClick={stampAudit}
        className="w-full py-1.5 rounded bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Stamp className="w-4 h-4" /> ШТАМП «ВСЁ ПО ГОСТУ!»
      </button>
    </div>
  );
};
