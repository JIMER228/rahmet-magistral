// language: TypeScript, file: src/components/erp/EnterprisePanel.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Factory, Skull, Activity, Volume2, VolumeX, Menu } from 'lucide-react';
import { calcEconomy } from '../../core/EconomyCalculator';
import { formatNum } from '../../core/formatters';
import { useGameStore } from '../../store/useGameStore';
import { ProductionTab } from './ProductionTab';
import { CampaignTab, SummaryTab } from './CampaignAndSummaryTabs';

export const EnterprisePanel: React.FC = () => {
  const s = useGameStore();
  const econ = calcEconomy(s);

  const toggleMute = () => {
    s.updateSettings({ muted: !s.settings.muted });
  };

  return (
    <aside className="flex flex-col h-full bg-[#0b0f14]/98 border-l border-zinc-700 w-full md:w-[395px] lg:w-[430px] shrink-0 overflow-hidden font-mono-tech">
      {/* Строгая шапка ведомственного терминала */}
      <div className="p-3 bg-[#0e131a] border-b border-zinc-700">
        <div className="flex items-center justify-between text-[9px] text-zinc-400 uppercase tracking-widest mb-1.5 border-b border-zinc-800 pb-1">
          <span>ТЕРМИНАЛ УЧЁТА · УЗЕЛ 02-АЛМАТЫ</span>
          <span className="text-amber-400 font-bold">ГРИФ: ДСП</span>
        </div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">
              ИНДЕКС ОТПРАВЛЕННОЙ ПРИЗНАТЕЛЬНОСТИ
            </div>
            <div className="text-2xl md:text-3xl font-display font-bold text-amber-400 leading-none mt-1">
              {formatNum(s.gratitude)} <span className="text-xs text-amber-200 tracking-widest">ЕД. БЛГ</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs">
              <span className="text-emerald-400">ТЕМП: +{formatNum(econ.tps)}/С</span>
              {s.fridgeBoostSec > 0 && (
                <span className="px-1.5 py-0.2 bg-cyan-950 border border-cyan-500/60 text-cyan-300 text-[10px]">
                  ОХЛ. x2 ({Math.ceil(s.fridgeBoostSec)}С)
                </span>
              )}
              {s.act === 2 && (
                <span className="text-red-400 font-bold">НДС: {formatNum(s.ndsGratitude)}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              title={s.settings.muted ? 'Включить звук' : 'Выключить звук'}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
            >
              {s.settings.muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={() => s.setPauseMenuOpen(true)}
              title="Оперативная пауза и выход в меню (ESC)"
              className="px-2.5 py-2 bg-zinc-900 hover:bg-amber-500 hover:text-black border border-zinc-600 text-zinc-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition uppercase"
            >
              <Menu className="w-3.5 h-3.5" /> ESC
            </button>
          </div>
        </div>
      </div>

      {/* 3 строгие ведомственные вкладки */}
      <div className="grid grid-cols-3 border-b border-zinc-700 bg-[#090c10] text-[11px] font-bold uppercase tracking-wider">
        {[
          { id: 'production' as const, label: 'ДИРЕКТИВЫ', icon: <Factory className="w-3.5 h-3.5" /> },
          { id: 'campaign' as const, label: `ДЕЛО · ГЛ.${s.storyChapter}`, icon: <Skull className="w-3.5 h-3.5" /> },
          { id: 'summary' as const, label: 'РЕЕСТР', icon: <Activity className="w-3.5 h-3.5" /> },
        ].map((tab) => {
          const active = s.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => s.setActiveTab(tab.id)}
              className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
                active
                  ? 'border-amber-400 text-amber-300 bg-zinc-900'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {s.activeTab === 'production' && <ProductionTab />}
        {s.activeTab === 'campaign' && <CampaignTab />}
        {s.activeTab === 'summary' && <SummaryTab />}
      </div>
    </aside>
  );
};
