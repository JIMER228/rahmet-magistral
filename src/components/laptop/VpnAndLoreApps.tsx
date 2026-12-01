// language: TypeScript, file: src/components/laptop/VpnAndLoreApps.tsx, target: Web (React 19 + Vite)
import React, { useState } from 'react';
import { Wifi, WifiOff, BookOpen, Terminal } from 'lucide-react';
import { KROMOPEDIA_CHAPTERS } from '../../data/kromoLore';
import { AudioManager } from '../../core/AudioManager';
import { useGameStore } from '../../store/useGameStore';

export const VpnApp: React.FC = () => {
  const vpnOnline = useGameStore((s) => s.vpnOnline);
  const reconnectVpn = useGameStore((s) => s.reconnectVpn);
  const [step, setStep] = useState(0);
  const [termLogs, setTermLogs] = useState<string[]>([
    '> ОШИБКА: потерян маршрут до шлюза samara-0.volga (таймаут 9806мс)',
  ]);

  const runStep = (nextStep: number, cmd: string, output: string) => {
    AudioManager.play('key_tap_1', { vol: 0.7 });
    setTermLogs((prev) => [...prev, `$ ${cmd}`, output]);
    setStep(nextStep);
    if (nextStep >= 3) {
      setTimeout(() => {
        reconnectVpn();
        setStep(0);
        setTermLogs(['> ОШИБКА: потерян маршрут до шлюза samara-0.volga (таймаут 9806мс)']);
      }, 450);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 rounded border border-zinc-700 p-4">
      {vpnOnline ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <Wifi className="w-12 h-12 text-emerald-400 mb-3" />
          <h3 className="text-base font-bold text-emerald-300">VPN «Самара-Коннект» стабилен</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm">
            Туннель Алматы → Самара открыт (пинг 14 мс, частота несущей 9.80665 Гц). GovnoMail готов к работе.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
            <WifiOff className="w-5 h-5 animate-pulse" />
            <span>ДИАГНОСТИКА РАЗРЫВА VPN «САМАРА-КОННЕКТ»</span>
          </div>

          <div className="flex-1 rounded-lg bg-black border border-zinc-800 p-3 font-mono-tech text-xs text-emerald-400 space-y-1 overflow-y-auto">
            <div className="flex items-center gap-1.5 text-zinc-500 pb-1 border-b border-zinc-800">
              <Terminal className="w-3.5 h-3.5" /> almaty-console:/etc/kromo-vpn
            </div>
            {termLogs.map((line, i) => (
              <div key={i} className={line.startsWith('>') ? 'text-red-400' : line.startsWith('$') ? 'text-amber-300' : 'text-emerald-300'}>
                {line}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={step !== 0}
              onClick={() => runStep(1, 'ping -c 1 samara-0.ru', 'OK: обнаружен сбой эфирного шлюза.')}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                step === 0 ? 'bg-amber-500 hover:bg-amber-400 text-black' : 'bg-zinc-800 text-zinc-500'
              }`}
            >
              1. Ping Самара
            </button>
            <button
              type="button"
              disabled={step !== 1}
              onClick={() => runStep(2, 'ip route flush cache', 'OK: старый кривой маршрут очищен.')}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                step === 1 ? 'bg-cyan-500 hover:bg-cyan-400 text-black' : 'bg-zinc-800 text-zinc-500'
              }`}
            >
              2. Сброс кэша
            </button>
            <button
              type="button"
              disabled={step !== 2}
              onClick={() => runStep(3, 'vpn-up --freq=9.80665', 'OK: туннель поднят! Связь восстановлена!')}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                step === 2 ? 'bg-emerald-500 hover:bg-emerald-400 text-black' : 'bg-zinc-800 text-zinc-500'
              }`}
            >
              3. Поднять VPN
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const KromopediaApp: React.FC = () => (
  <div className="h-full overflow-y-auto bg-[#1b1812] text-amber-100 rounded border border-amber-700/50 p-3 space-y-3">
    <div className="flex items-center gap-2 border-b border-amber-800/60 pb-2">
      <BookOpen className="w-4 h-4 text-amber-400" />
      <h3 className="font-mono-tech font-bold text-xs text-amber-300">
        Кромопедия.txt — Основы Мембранной Дискодинамики
      </h3>
    </div>
    <div className="p-2 rounded bg-black/40 border border-amber-800/40 font-mono-tech text-[11px] text-amber-200">
      K_пл = (ν_плиты · ρ_воды / cos(α_купола)) · ln(R_стены / h_уровня)
    </div>
    {KROMOPEDIA_CHAPTERS.map((ch) => (
      <div key={ch.title} className="p-2.5 rounded bg-black/25 border border-amber-900/50">
        <div className="font-bold text-xs text-amber-300 mb-1">{ch.title}</div>
        <p className="text-[11px] leading-relaxed text-zinc-200">{ch.body}</p>
      </div>
    ))}
  </div>
);
