// language: TypeScript, file: src/components/laptop/ToiletMiniGame.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';

interface TravellingPoop {
  id: number;
}

const TOILET_UPGRADES = [
  { id: 't_shawarma', name: 'Шаурма с Зелёного базара', desc: '+2 кг/клик', cost: 15, mode: 'click' as const },
  { id: 't_kefir', name: 'Кефир «Самара-Утро»', desc: '+1.5 кг/сек', cost: 35, mode: 'auto' as const },
  { id: 't_kumys', name: 'Выдержанный кумыс', desc: '+8 кг/клик', cost: 70, mode: 'click' as const },
  { id: 't_compote', name: 'Сливовый компот тёти Гули', desc: '+6 кг/сек', cost: 140, mode: 'auto' as const },
  { id: 't_turbo_tank', name: 'Турбо-бачок 9.81 Гц', desc: '+25 кг/клик', cost: 280, mode: 'click' as const },
  { id: 't_biryusa_shelf', name: 'Усиленная полка «Бирюсы»', desc: '+22 кг/сек', cost: 520, mode: 'auto' as const },
];

export const ToiletMiniGame: React.FC = () => {
  const [straining, setStraining] = useState(false);
  const [flushing, setFlushing] = useState(false);
  const [poops, setPoops] = useState<TravellingPoop[]>([]);
  const toilet = useGameStore((s) => s.toilet);
  const fridgeFill = useGameStore((s) => s.fridgeFill);
  const clickToilet = useGameStore((s) => s.clickToilet);
  const flushToiletToFridge = useGameStore((s) => s.flushToiletToFridge);
  const buyToiletUpgrade = useGameStore((s) => s.buyToiletUpgrade);

  const handlePoop = () => {
    setStraining(true);
    clickToilet();
    const id = Date.now() + Math.random();
    setPoops((prev) => [...prev.slice(-7), { id }]);
    setTimeout(() => setStraining(false), 160);
    setTimeout(() => setPoops((prev) => prev.filter((p) => p.id !== id)), 1450);
  };

  const handleFlush = () => {
    setFlushing(true);
    flushToiletToFridge();
    setTimeout(() => setFlushing(false), 900);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d1421] rounded-lg border-2 border-cyan-700/70 p-2.5 text-zinc-100 overflow-y-auto">
      {/* Верхняя строка с телеметрией */}
      <div className="flex items-center justify-between border-b border-cyan-900/70 pb-1.5 mb-2">
        <div>
          <h3 className="text-xs font-bold text-cyan-300 tracking-wide">
            🚽 УНИТАЗ-МЕЧТЫ 2004 · Версия «Прозрачный разрез»
          </h3>
          <p className="text-[10px] text-zinc-400">
            Он клянется, что всё улетает в Самару, но колено под полом выведено прямо в кухонную «Бирюсу»!
          </p>
        </div>
        <div className="text-right font-mono-tech text-xs shrink-0">
          <div className="text-amber-300 font-bold">
            Накоплено: {Math.floor(toilet.poopPoints)} кг
          </div>
          <div className="text-[10px] text-cyan-300">
            Авто: +{toilet.autoPoopPerSec.toFixed(1)}/с · Холодильник: {Math.round(fridgeFill)}%
          </div>
        </div>
      </div>

      {/* Детализированный разрез квартиры: Кухня (слева) + Санузел с прозрачным унитазом (справа) */}
      <div className="relative rounded-xl border-2 border-slate-700 bg-[#131b2b] overflow-hidden shadow-inner">
        <svg viewBox="0 0 600 245" className="w-full h-[225px] block select-none">
          <defs>
            {/* Советский кафель в санузле */}
            <pattern id="tilePat" width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="24" height="24" fill="#1e3a4c" />
              <path d="M24 0 H0 V24" fill="none" stroke="#2c536b" strokeWidth="1.2" />
            </pattern>
            {/* Обои кухни */}
            <pattern id="kitchenWall" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect width="20" height="20" fill="#2c241d" />
              <circle cx="10" cy="10" r="1.5" fill="#44372c" />
            </pattern>
            <linearGradient id="glassToilet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(186,230,253,0.45)" />
              <stop offset="50%" stopColor="rgba(125,211,252,0.16)" />
              <stop offset="100%" stopColor="rgba(56,189,248,0.42)" />
            </linearGradient>
          </defs>

          {/* Левая комната — КУХНЯ */}
          <rect x="0" y="0" width="225" height="190" fill="url(#kitchenWall)" />
          <text x="16" y="18" fontSize="10" fontWeight="bold" fill="#fbbf24" fontFamily="monospace">
            КУХНЯ (Холодильник на фоне офиса)
          </text>

          {/* Правая комната — САНУЗЕЛ */}
          <rect x="235" y="0" width="365" height="190" fill="url(#tilePat)" />
          {/* Капитальная перегородка между кухней и туалетом */}
          <rect x="223" y="0" width="14" height="192" fill="#334155" stroke="#0f172a" strokeWidth="2" />

          {/* Окно в санузле с горами Алматы */}
          <rect x="495" y="18" width="84" height="62" rx="4" fill="#0ea5e9" stroke="#e2e8f0" strokeWidth="4" />
          <polygon points="497,78 525,38 552,78" fill="#475569" />
          <polygon points="516,51 525,38 534,51" fill="#f8fafc" />
          <polygon points="536,78 560,44 577,78" fill="#64748b" />
          <polygon points="553,54 560,44 566,54" fill="#f8fafc" />
          <line x1="537" y1="18" x2="537" y2="80" stroke="#e2e8f0" strokeWidth="3" />

          {/* Пол и подпол с прозрачной трубой */}
          <rect x="0" y="188" width="600" height="57" fill="#18181b" />
          <line x1="0" y1="188" x2="600" y2="188" stroke="#52525b" strokeWidth="3" />

          {/* ХОЛОДИЛЬНИК «БИРЮСА» В РАЗРЕЗЕ НА КУХНЕ */}
          <g transform="translate(36, 36)">
            <rect x="0" y="0" width="112" height="150" rx="8" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
            <rect x="7" y="8" width="98" height="32" rx="4" fill="#bae6fd" stroke="#64748b" strokeWidth="1.5" />
            <text x="56" y="27" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">
              МОРОЗИЛКА БИРЮСА
            </text>
            {/* Внутренняя камера холодильника */}
            <rect x="7" y="46" width="98" height="96" rx="4" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
            {/* Полки, колбаса и кастрюля */}
            <line x1="9" y1="78" x2="103" y2="78" stroke="#94a3b8" strokeWidth="2.5" />
            <line x1="9" y1="110" x2="103" y2="110" stroke="#94a3b8" strokeWidth="2.5" />
            <rect x="18" y="64" width="32" height="12" rx="5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
            <rect x="64" y="54" width="22" height="22" rx="2" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.2" />
            <rect x="58" y="88" width="34" height="20" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
            {/* Уровень заполнения говном внутри холодильника! */}
            <rect
              x="8"
              y={141 - (fridgeFill / 100) * 94}
              width="96"
              height={(fridgeFill / 100) * 94}
              rx="2"
              fill="#6b3e12"
              opacity="0.88"
            />
            <text x="56" y="136" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fef3c7">
              {Math.round(fridgeFill)}% ПОЛНО
            </text>
          </g>

          {/* ОБЛАЧКО МЕЧТЫ АЛМАТИНЦА О САМАРЕ */}
          <g transform="translate(248, 12)">
            <ellipse cx="115" cy="36" rx="108" ry="28" fill="#ffffff" opacity="0.95" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="152" cy="70" r="6" fill="#ffffff" opacity="0.9" />
            <circle cx="164" cy="80" r="3.5" fill="#ffffff" opacity="0.9" />
            <text x="115" y="29" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0f172a">
              «Лети в Самару, родная! ❤️✈️»
            </text>
            <text x="115" y="45" textAnchor="middle" fontSize="9" fill="#475569">
              Алматы ═══► Самара (в его мечтах)
            </text>
          </g>

          {/* ПРОЗРАЧНАЯ СТЕКЛЯННАЯ ТРУБА ОТ УНИТАЗА В ХОЛОДИЛЬНИК */}
          <path
            d="M 412 178 L 412 222 L 94 222 L 94 176"
            fill="none"
            stroke="rgba(103, 232, 249, 0.35)"
            strokeWidth="22"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 412 178 L 412 222 L 94 222 L 94 176"
            fill="none"
            stroke="#67e8f9"
            strokeWidth="2"
            strokeDasharray="16 6"
            opacity="0.7"
          />
          {/* Поток смыва */}
          {flushing && (
            <path
              d="M 412 178 L 412 222 L 94 222 L 94 176"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="12"
              opacity="0.75"
              className="animate-pulse"
            />
          )}

          {/* АНИМИРОВАННЫЕ КАКАШКИ, ЕДУЩИЕ ПО ПРОЗРАЧНОЙ ТРУБЕ В ХОЛОДИЛЬНИК */}
          {poops.map((p) => (
            <g
              key={p.id}
              style={{
                offsetPath: 'path("M 412 152 L 412 222 L 94 222 L 94 150")',
                animation: 'poop-travel 1.4s ease-in-out forwards',
              }}
            >
              <ellipse cx="0" cy="0" rx="10" ry="7" fill="#6b3e12" stroke="#361c06" strokeWidth="1.5" />
              <circle cx="-3" cy="-2" r="2" fill="#9a602a" opacity="0.7" />
            </g>
          ))}

          {/* РУЛОН БУМАГИ НА СТЕНЕ */}
          <rect x="464" y="128" width="18" height="22" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="464" y1="142" x2="482" y2="142" stroke="#cbd5e1" strokeDasharray="3 2" />

          {/* АЛМАТИНЕЦ НА ПРОЗРАЧНОМ УНИТАЗЕ */}
          <g transform="translate(362, 66)">
            {/* Бачок прозрачный стеклянный с водой */}
            <rect x="58" y="34" width="28" height="44" rx="5" fill="url(#glassToilet)" stroke="#7dd3fc" strokeWidth="2.5" />
            <rect x="61" y="54" width="22" height="21" rx="2" fill="rgba(56,189,248,0.45)" />
            <rect x="67" y="29" width="10" height="5" rx="1.5" fill="#cbd5e1" />

            {/* Тело в майке и трениках */}
            <path d="M24 44 C24 30, 56 30, 58 50 L54 78 L22 78 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
            <path d="M22 76 H52 L40 112 H24 L28 84 L12 88 L8 112 H0 L6 78 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2" />
            {/* Ноги в тапках */}
            <rect x="-2" y="110" width="18" height="8" rx="3" fill="#dc2626" />
            <rect x="24" y="110" width="18" height="8" rx="3" fill="#dc2626" />

            {/* Голова (краснеет при натуге!) */}
            <circle
              cx="40"
              cy="22"
              r="16"
              fill={straining ? '#f87171' : '#f3c6a5'}
              stroke="#1f1712"
              strokeWidth="2.2"
            />
            {/* Волосы */}
            <path d="M25 18 C27 4, 54 4, 55 18 Q40 12 25 18 Z" fill="#18181b" />
            {/* Глаза жмурятся при натуге */}
            {straining ? (
              <>
                <path d="M31 20 L37 22 L31 24" fill="none" stroke="#111" strokeWidth="2" />
                <path d="M47 20 L41 22 L47 24" fill="none" stroke="#111" strokeWidth="2" />
                <path d="M34 30 Q40 27 46 30" fill="none" stroke="#7f1d1d" strokeWidth="2.2" />
                {/* Капли пота */}
                <circle cx="20" cy="14" r="2.5" fill="#38bdf8" />
                <circle cx="58" cy="18" r="2.5" fill="#38bdf8" />
              </>
            ) : (
              <>
                <circle cx="34" cy="21" r="2" fill="#111" />
                <circle cx="44" cy="21" r="2" fill="#111" />
                <path d="M34 29 Q40 33 46 29" fill="none" stroke="#111" strokeWidth="1.8" />
              </>
            )}

            {/* САМ ПРОЗРАЧНЫЙ СТЕКЛЯННЫЙ УНИТАЗ */}
            <path
              d="M22 76 H76 L68 112 C62 120, 34 120, 30 110 Z"
              fill="url(#glassToilet)"
              stroke="#7dd3fc"
              strokeWidth="2.8"
            />
            {/* Прозрачная вода внутри унитаза */}
            <ellipse cx="49" cy="100" rx="18" ry="7" fill="rgba(56,189,248,0.4)" />
            {/* Падающий комок внутри чаши */}
            <ellipse
              cx="49"
              cy={straining ? 97 : 90}
              rx={straining ? 9 : 6}
              ry={straining ? 6 : 4}
              fill="#6b3e12"
              opacity={straining ? 1 : 0.75}
            />
            {/* Стеклянный блик */}
            <path d="M30 82 Q34 102 42 110" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.65" strokeLinecap="round" />
          </g>
        </svg>

        {/* Плавающие кнопки управления мини-игрой */}
        <div className="p-2 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handlePoop}
            className="flex-1 py-2 px-3 rounded-lg bg-gradient-to-b from-amber-500 to-amber-700 hover:brightness-110 active:scale-[0.98] text-black font-black text-xs shadow-lg cursor-pointer"
          >
            💩 ПОТУЖИТЬСЯ (+{toilet.poopPerClick} кг в прозрачный унитаз!)
          </button>
          <button
            type="button"
            onClick={handleFlush}
            disabled={toilet.poopPoints < 10}
            className={`py-2 px-4 rounded-lg text-xs font-bold cursor-pointer transition ${
              toilet.poopPoints >= 10
                ? 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-lg'
                : 'bg-slate-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            🌊 СМЫТЬ В ХОЛОДИЛЬНИК (≥10 кг)
          </button>
        </div>
      </div>

      {/* 6 апгрейдов мини-игры */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-2">
        {TOILET_UPGRADES.map((u) => {
          const bought = toilet.upgradesBought.includes(u.id);
          const canBuy = !bought && toilet.poopPoints >= u.cost;
          return (
            <button
              key={u.id}
              type="button"
              disabled={!canBuy}
              onClick={() => buyToiletUpgrade(u.id, u.cost, u.mode)}
              className={`p-1.5 rounded-lg border text-left text-[10px] transition cursor-pointer ${
                bought
                  ? 'bg-emerald-950/40 border-emerald-700/70 text-emerald-300'
                  : canBuy
                  ? 'bg-slate-800 border-amber-500/70 hover:bg-slate-700 text-amber-100'
                  : 'bg-slate-900/90 border-slate-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              <div className="font-bold truncate">{u.name}</div>
              <div className="flex justify-between mt-0.5 font-mono-tech">
                <span className="text-cyan-300">{u.desc}</span>
                <span>{bought ? '✓' : `${u.cost} кг`}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
