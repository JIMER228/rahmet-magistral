// language: TypeScript, file: src/components/desk/ToolboxDrawer.tsx, target: Web (React 19 + Vite)
import React, { useEffect } from 'react';
import { Hand, Sparkles, Wrench, Droplets, Hammer, CircleDot, ShieldCheck, Ruler } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { ToolId } from '../../types/game';

interface ToolItem {
  id: ToolId;
  hotkey: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  accent: string;
}

const TOOLS: ToolItem[] = [
  { id: 'hand', hotkey: '1', label: 'Рука', hint: 'Жать кнопку и играть (Esc)', icon: <Hand className="w-4 h-4" />, accent: 'border-emerald-500 text-emerald-300 bg-emerald-950/40' },
  { id: 'rag', hotkey: '2', label: 'Тряпка', hint: 'Води мышкой с ЛКМ по грязи', icon: <Sparkles className="w-4 h-4" />, accent: 'border-cyan-400 text-cyan-300 bg-cyan-950/40' },
  { id: 'screwdriver', hotkey: '3', label: 'Отвёртка', hint: 'Этап 1: снять крышку клина', icon: <Hammer className="w-4 h-4" />, accent: 'border-amber-400 text-amber-300 bg-amber-950/40' },
  { id: 'wd40', hotkey: '4', label: 'WD-40', hint: 'Этап 2: смазать кнопку/клаву', icon: <Droplets className="w-4 h-4" />, accent: 'border-blue-400 text-blue-300 bg-blue-950/40' },
  { id: 'wrench', hotkey: '5', label: 'Ключ', hint: 'Этап 3: дотянуть гайку', icon: <Wrench className="w-4 h-4" />, accent: 'border-zinc-300 text-zinc-100 bg-zinc-700/60' },
  { id: 'plunger', hotkey: '6', label: 'Вантуз', hint: 'Пробить тромб в трубе!', icon: <CircleDot className="w-4 h-4" />, accent: 'border-red-400 text-red-300 bg-red-950/40' },
  { id: 'tape', hotkey: '7', label: 'Изолента', hint: 'Синяя! Замотать ток 220В', icon: <ShieldCheck className="w-4 h-4" />, accent: 'border-indigo-400 text-indigo-300 bg-indigo-950/40' },
  { id: 'kraemer', hotkey: '8', label: 'Краемер-М1', hint: 'Калибровка 9.81 Гц / Охлаждение', icon: <Ruler className="w-4 h-4" />, accent: 'border-yellow-400 text-yellow-300 bg-yellow-950/40' },
];

export const ToolboxDrawer: React.FC = () => {
  const activeTool = useGameStore((s) => s.activeTool);
  const selectTool = useGameStore((s) => s.selectTool);
  const laptopOpen = useGameStore((s) => s.laptopOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (laptopOpen) return;
      const found = TOOLS.find((t) => t.hotkey === e.key);
      if (found) selectTool(found.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [laptopOpen, selectTool]);

  const current = TOOLS.find((t) => t.id === activeTool);

  return (
    <div
      data-tool-drawer="true"
      className="relative z-40 bg-[#0d1117]/95 border border-zinc-600 p-2 shadow-[0_12px_30px_rgba(0,0,0,0.9)] font-mono-tech"
    >
      <div className="flex items-center justify-between mb-1.5 text-[10px] uppercase tracking-wider">
        <span className="text-amber-400 font-bold">
          ТАБЕЛЬНЫЙ ИНСТРУМЕНТАРИЙ [КЛАВИШИ 1–8 · ESC ПАУЗА]
        </span>
        <span className="text-zinc-400">
          АКТИВЕН: <strong className="text-white">{current?.label.toUpperCase()}</strong>
        </span>
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
        {TOOLS.map((tool) => {
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => selectTool(tool.id)}
              title={tool.hint}
              className={`relative flex flex-col items-center justify-center py-1.5 px-1 border text-center transition cursor-pointer ${
                active
                  ? `${tool.accent} shadow-[0_0_10px_rgba(245,158,11,0.25)]`
                  : 'bg-zinc-950/90 border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-zinc-100'
              }`}
            >
              <span className="absolute top-0.5 left-1.5 text-[9px] font-mono-tech opacity-50">{tool.hotkey}</span>
              {tool.icon}
              <span className="text-[10px] font-medium mt-1 leading-none">{tool.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
