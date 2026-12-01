// language: TypeScript, file: src/components/desk/NewsTicker.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Award, Radio } from 'lucide-react';
import { NEWS_TICKER_ACT1, NEWS_TICKER_ACT2 } from '../../data/newsFeed';
import { useGameStore } from '../../store/useGameStore';

export const NewsTicker: React.FC = () => {
  const act = useGameStore((s) => s.act);
  const feed = act === 2 ? NEWS_TICKER_ACT2 : NEWS_TICKER_ACT1;
  const line = feed.join('   ★   ');

  return (
    <div className="relative z-30 h-7 bg-[#090b0f] border-t border-zinc-800 flex items-center overflow-hidden text-[11px] font-mono-tech">
      <div className="px-2.5 h-full bg-amber-500 text-black font-black flex items-center gap-1 shrink-0 z-10">
        <Radio className="w-3.5 h-3.5" />
        FM 9.81
      </div>
      <div className="flex-1 overflow-hidden whitespace-nowrap">
        <div className="inline-block pl-8 text-amber-200/90 animate-[marquee_42s_linear_infinite]">
          {line} &nbsp;&nbsp;★&nbsp;&nbsp; {line}
        </div>
      </div>
    </div>
  );
};

export const AchievementToast: React.FC = () => {
  const recent = useGameStore((s) => s.recentAchievement);
  if (!recent) return null;

  return (
    <div className="fixed top-24 right-6 z-50 rounded-xl bg-gradient-to-r from-amber-950/95 to-zinc-950/95 border-2 border-amber-400 px-4 py-2.5 shadow-[0_12px_35px_rgba(245,158,11,0.45)] flex items-center gap-3 animate-bounce">
      <div className="text-2xl">{recent.icon}</div>
      <div>
        <div className="text-[10px] font-mono-tech uppercase text-amber-400 flex items-center gap-1">
          <Award className="w-3.5 h-3.5" /> Достижение (+5% ко всему доходу!)
        </div>
        <div className="text-sm font-bold text-white">{recent.title}</div>
      </div>
    </div>
  );
};
