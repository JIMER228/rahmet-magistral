// language: TypeScript, file: src/components/laptop/LaptopShell.tsx, target: Web (React 19 + Vite)
import React from 'react';
import { Mail, Wifi, BookOpen, X, ArrowLeft, Minus, Square } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { MailApp } from './MailApp';
import { ToiletMiniGame } from './ToiletMiniGame';
import { KromopediaApp, VpnApp } from './VpnAndLoreApps';

export const LaptopDeskPreview: React.FC = () => {
  const pipeStage = useGameStore((s) => s.pipeStage);
  const activeEvents = useGameStore((s) => s.activeEvents);
  const vpnOnline = useGameStore((s) => s.vpnOnline);
  const unread = useGameStore((s) => s.inbox.filter((m) => !m.read).length);
  const setLaptopOpen = useGameStore((s) => s.setLaptopOpen);
  const setLaptopApp = useGameStore((s) => s.setLaptopApp);

  const urgentMail =
    pipeStage === 'leaking' || activeEvents.some((e) => e.type === 'mail_ddos' || e.type === 'vpn_drop');

  return (
    <button
      type="button"
      onClick={() => {
        setLaptopOpen(true);
        if (pipeStage === 'leaking') setLaptopApp('mail');
      }}
      className={`group relative w-full max-w-[270px] transition-transform hover:-translate-y-1 cursor-pointer text-left ${
        urgentMail ? 'animate-pulse' : ''
      }`}
    >
      {/* Крышка и экран реалистичного промышленного ноутбука */}
      <div
        className={`rounded-t-xl p-2 bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-900 border-2 shadow-2xl ${
          urgentMail ? 'border-red-500 shadow-[0_0_28px_rgba(239,68,68,0.55)]' : 'border-zinc-600 group-hover:border-amber-400'
        }`}
      >
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-950 border border-zinc-500" />
          <span className="w-1 h-1 rounded-full bg-emerald-400" />
        </div>
        {/* Мини-экран с обоями гор Алматы и иконками */}
        <div className="relative h-28 rounded bg-gradient-to-b from-[#0f2942] via-[#133b5c] to-[#1e293b] border-2 border-black overflow-hidden p-2 flex flex-col justify-between">
          {/* Силуэт гор на обоях */}
          <svg viewBox="0 0 220 70" className="absolute inset-x-0 bottom-4 w-full opacity-35 pointer-events-none">
            <polygon points="0,70 45,20 95,70" fill="#0f172a" />
            <polygon points="70,70 135,12 195,70" fill="#1e293b" />
            <polygon points="150,70 200,26 220,70" fill="#0f172a" />
          </svg>
          <div className="relative z-10 flex items-center justify-between text-[9px] font-mono-tech text-cyan-200">
            <span className="px-1 rounded bg-black/40">AlmatyOS 98</span>
            <span className={vpnOnline ? 'text-emerald-300' : 'text-red-400 font-bold'}>
              {vpnOnline ? '● VPN OK' : '● НЕТ СЕТИ'}
            </span>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            <div className="px-2 py-1 rounded bg-amber-500/20 border border-amber-400/60 text-[10px] font-bold text-amber-200">
              ✉️ {unread > 0 ? `${unread} нов.` : 'Почта'}
            </div>
            <div className="px-2 py-1 rounded bg-cyan-500/20 border border-cyan-400/60 text-[10px] font-bold text-cyan-200">
              🚽 Унитаз
            </div>
          </div>
          <div className="relative z-10 bg-slate-950/90 -mx-2 -mb-2 px-2 py-0.5 text-[9px] font-mono-tech flex justify-between items-center border-t border-slate-700">
            <span className="text-amber-300 font-bold truncate">
              {pipeStage === 'leaking' ? '🚨 СРОЧНО В GOVNOMAIL!' : 'Кликни, чтобы открыть'}
            </span>
            <span className="text-zinc-400">9.81</span>
          </div>
        </div>
      </div>

      {/* Нижняя клавиатурная база ноутбука с перспективой и наклейками */}
      <div className="mx-[-8px] h-7 rounded-b-xl bg-gradient-to-b from-zinc-600 via-zinc-700 to-zinc-900 border-x-2 border-b-2 border-zinc-950 px-3 pt-1 flex items-center justify-between shadow-xl">
        <div className="flex gap-1 items-center">
          <span className="px-1 py-0.2 rounded-sm bg-amber-400 text-[7px] font-black text-black">9.81Hz</span>
          <span className="px-1 py-0.2 rounded-sm bg-cyan-400 text-[7px] font-black text-black">KZ</span>
        </div>
        <div className="w-14 h-3 rounded-sm bg-zinc-800 border border-zinc-600" />
        <div className="flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className={`w-1.5 h-1.5 rounded-full ${urgentMail ? 'bg-red-500 animate-ping' : 'bg-amber-400'}`} />
        </div>
      </div>
    </button>
  );
};

export const LaptopShell: React.FC = () => {
  const laptopOpen = useGameStore((s) => s.laptopOpen);
  const laptopApp = useGameStore((s) => s.laptopApp);
  const vpnOnline = useGameStore((s) => s.vpnOnline);
  const unread = useGameStore((s) => s.inbox.filter((m) => !m.read).length);
  const pipeStage = useGameStore((s) => s.pipeStage);
  const setLaptopOpen = useGameStore((s) => s.setLaptopOpen);
  const setLaptopApp = useGameStore((s) => s.setLaptopApp);

  if (!laptopOpen) return null;

  const appTitles: Record<typeof laptopApp, string> = {
    desktop: 'Рабочий стол AlmatyOS 98',
    mail: 'GovnoMail Enterprise v4.20 — Диспетчерская почта',
    toilet: 'Унитаз-Мечты 2004.exe [Параллельная Вселенная]',
    vpn: 'VPN «Самара-Коннект» — Сетевой шлюз',
    kromopedia: 'Кромопедия.txt — Блокнот (9.80665 Гц)',
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 md:p-5">
      <div className="w-full max-w-4xl h-[86vh] max-h-[690px] rounded-2xl bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-900 p-3 border-4 border-zinc-600 shadow-[0_32px_90px_rgba(0,0,0,0.95)] flex flex-col">
        {/* Верхняя рамка ThinkPad с веб-камерой и индикаторами */}
        <div className="flex items-center justify-between px-2 pb-2 text-xs font-mono-tech text-zinc-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-950 border border-zinc-500 flex items-center justify-center">
              <span className="w-1 h-1 rounded-full bg-emerald-400" />
            </span>
            <span className="font-bold tracking-wider">АЛМАБУК-98 PRO · KROMO EDITION</span>
            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-amber-400 text-black text-[9px] font-black">
              КРАЕМЕР-М1 CERTIFIED
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLaptopOpen(false)}
            className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1 cursor-pointer shadow"
          >
            <X className="w-3.5 h-3.5" /> Закрыть крышку
          </button>
        </div>

        {/* Экран ОС с обоями Заилийского Алатау и парящей трубы */}
        <div className="relative flex-1 rounded-lg border-4 border-zinc-950 overflow-hidden flex flex-col bg-gradient-to-b from-[#0b2545] via-[#133c55] to-[#1e293b]">
          {/* Обои рабочего стола */}
          <svg
            viewBox="0 0 800 450"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
          >
            <circle cx="670" cy="88" r="36" fill="#fde047" opacity="0.55" />
            <polygon points="0,450 160,180 340,450" fill="#0f172a" />
            <polygon points="120,248 160,180 202,248" fill="#e2e8f0" opacity="0.65" />
            <polygon points="220,450 430,130 650,450" fill="#1e293b" />
            <polygon points="382,202 430,130 478,202" fill="#f8fafc" opacity="0.7" />
            <polygon points="520,450 700,200 840,450" fill="#0f172a" />
            <rect x="0" y="34" width="800" height="16" fill="#52525b" opacity="0.45" />
          </svg>

          {/* Контент рабочего стола или активного окна */}
          <div className="relative z-10 flex-1 p-3 overflow-hidden flex flex-col">
            {laptopApp === 'desktop' ? (
              <div className="h-full flex flex-col justify-between">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-2xl">
                  <button
                    type="button"
                    onClick={() => setLaptopApp('mail')}
                    className={`relative flex flex-col items-center p-3.5 rounded-xl bg-slate-950/65 hover:bg-slate-900/90 border-2 transition cursor-pointer shadow-lg ${
                      pipeStage === 'leaking' ? 'border-red-500 animate-pulse' : 'border-white/15 hover:border-amber-400'
                    }`}
                  >
                    {unread > 0 && (
                      <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                        {unread}
                      </span>
                    )}
                    <Mail className="w-11 h-11 text-amber-400 mb-1.5 drop-shadow" />
                    <span className="text-xs font-bold text-white">GovnoMail</span>
                    <span className="text-[10px] text-zinc-300">Почта и заявки</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLaptopApp('toilet')}
                    className="flex flex-col items-center p-3.5 rounded-xl bg-slate-950/65 hover:bg-slate-900/90 border-2 border-white/15 hover:border-cyan-400 transition cursor-pointer shadow-lg"
                  >
                    <span className="text-4xl mb-1 drop-shadow">🚽</span>
                    <span className="text-xs font-bold text-cyan-300">Унитаз-Мечты</span>
                    <span className="text-[10px] text-zinc-300">Мини-кликер 2004</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLaptopApp('vpn')}
                    className="flex flex-col items-center p-3.5 rounded-xl bg-slate-950/65 hover:bg-slate-900/90 border-2 border-white/15 hover:border-emerald-400 transition cursor-pointer shadow-lg"
                  >
                    <Wifi className={`w-11 h-11 mb-1.5 ${vpnOnline ? 'text-emerald-400' : 'text-red-500 animate-pulse'}`} />
                    <span className="text-xs font-bold text-white">VPN Самара</span>
                    <span className="text-[10px] text-zinc-300">{vpnOnline ? 'Туннель OK' : 'Сбой сети!'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLaptopApp('kromopedia')}
                    className="flex flex-col items-center p-3.5 rounded-xl bg-slate-950/65 hover:bg-slate-900/90 border-2 border-white/15 hover:border-yellow-400 transition cursor-pointer shadow-lg"
                  >
                    <BookOpen className="w-11 h-11 text-yellow-300 mb-1.5" />
                    <span className="text-xs font-bold text-white">Кромопедия.txt</span>
                    <span className="text-[10px] text-zinc-300">Лор 9.81 Гц</span>
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-xs text-zinc-200 max-w-2xl shadow-lg">
                  💡 <strong>Совет диспетчера:</strong> в «Унитаз-Мечты 2004» всё, что алматинец пытается отправить в Самару, по скрытой трубе стекает прямо в <strong>холодильник слева в офисе</strong>. А при прорыве магистрали сразу заходи в <strong>GovnoMail</strong>!
                </div>
              </div>
            ) : (
              /* Оформленное окно приложения в стиле классической ОС */
              <div className="flex-1 flex flex-col rounded-lg overflow-hidden border-2 border-slate-600 shadow-2xl bg-slate-950">
                <div className="bg-gradient-to-r from-blue-950 via-slate-800 to-slate-900 px-2.5 py-1.5 flex items-center justify-between border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLaptopApp('desktop')}
                      className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-[11px] text-white flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" /> Стол
                    </button>
                    <span className="text-xs font-bold text-zinc-100 truncate">{appTitles[laptopApp]}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setLaptopApp('desktop')}
                      className="w-5 h-5 rounded bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-zinc-200 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-zinc-500">
                      <Square className="w-2.5 h-2.5" />
                    </span>
                    <button
                      type="button"
                      onClick={() => setLaptopApp('desktop')}
                      className="w-5 h-5 rounded bg-red-600 hover:bg-red-500 flex items-center justify-center text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden p-1.5">
                  {laptopApp === 'mail' && <MailApp />}
                  {laptopApp === 'toilet' && <ToiletMiniGame />}
                  {laptopApp === 'vpn' && <VpnApp />}
                  {laptopApp === 'kromopedia' && <KromopediaApp />}
                </div>
              </div>
            )}
          </div>

          {/* Панель задач AlmatyOS 98 */}
          <div className="relative z-10 h-8 bg-slate-950/95 border-t-2 border-slate-700 px-2.5 flex items-center justify-between text-[11px] font-mono-tech text-zinc-300">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLaptopApp('desktop')}
                className="px-2.5 py-0.5 rounded bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-black font-black cursor-pointer shadow"
              >
                ⊞ ПУСК
              </button>
              <button
                type="button"
                onClick={() => setLaptopApp('mail')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  laptopApp === 'mail' ? 'bg-slate-700 text-amber-300' : 'bg-slate-900 text-zinc-400 hover:text-white'
                }`}
              >
                ✉️ GovnoMail {unread > 0 ? `(${unread})` : ''}
              </button>
              <button
                type="button"
                onClick={() => setLaptopApp('toilet')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  laptopApp === 'toilet' ? 'bg-slate-700 text-cyan-300' : 'bg-slate-900 text-zinc-400 hover:text-white'
                }`}
              >
                🚽 Унитаз-Мечты
              </button>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className={vpnOnline ? 'text-emerald-400' : 'text-red-400 font-bold'}>
                {vpnOnline ? '🌐 VPN: 14ms' : '❌ NO NET'}
              </span>
              <span className="text-zinc-400">RU · 9.81 Гц</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
