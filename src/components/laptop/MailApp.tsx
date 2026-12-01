// language: TypeScript, file: src/components/laptop/MailApp.tsx, target: Web (React 19 + Vite)
import React, { useEffect, useState } from 'react';
import { Inbox, Send, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { RECIPIENTS } from '../../data/recipients';
import { useGameStore } from '../../store/useGameStore';
import { RU_KEYBOARD_ROWS } from '../../systems/MonkeytypeHelper';

export const MailApp: React.FC = () => {
  const [tab, setTab] = useState<'compose' | 'inbox'>('compose');
  const s = useGameStore();
  const leakEv = s.activeEvents.find((e) => e.type === 'pipe_leak');
  const ddosEv = s.activeEvents.find((e) => e.type === 'mail_ddos');
  const hasHint = s.purchasedUpgrades.includes('desk_address_hint');

  useEffect(() => {
    if (tab !== 'compose' || !s.laptopOpen || s.laptopApp !== 'mail') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        if (e.key.toLowerCase() === 'v') {
          e.preventDefault();
          s.addLog('warn', 'Вставка Ctrl+V заблокирована службой безопасности Самары! Печатай руками!');
        }
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        s.typeMonkeyChar(e.key, e.shiftKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, s.laptopOpen, s.laptopApp, s]);

  const target = s.composerTargetText;
  const idx = s.composerTypedIndex;
  const done = idx >= target.length;
  const unreadCount = s.inbox.filter((m) => !m.read).length;
  const spamCount = s.inbox.filter((m) => m.isSpam).length;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-zinc-100 rounded border border-slate-700 overflow-hidden">
      {/* Шапка GovnoMail */}
      <div className="bg-slate-900 border-b border-slate-700 px-3 py-1.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 font-bold text-amber-400">
          <span>✉️ GovnoMail Enterprise</span>
          {!s.vpnOnline && <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px]">НЕТ СЕТИ!</span>}
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('compose')}
            className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
              tab === 'compose' ? 'bg-amber-500 text-black font-bold' : 'bg-slate-800 text-zinc-300'
            }`}
          >
            Написать заявку
          </button>
          <button
            type="button"
            onClick={() => setTab('inbox')}
            className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 cursor-pointer ${
              tab === 'inbox' ? 'bg-amber-500 text-black font-bold' : 'bg-slate-800 text-zinc-300'
            }`}
          >
            <Inbox className="w-3 h-3" />
            Входящие ({unreadCount})
            {spamCount > 0 && <span className="px-1 rounded bg-red-600 text-white text-[9px]">{spamCount}</span>}
          </button>
        </div>
      </div>

      {tab === 'inbox' ? (
        <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
          {ddosEv && (
            <div className="p-2 rounded bg-red-950/70 border border-red-500 text-xs text-red-200">
              Спам-атака самарских ботов! Удалите все спам-письма (осталось {spamCount}).
            </div>
          )}
          {s.inbox.map((m) => (
            <div
              key={m.id}
              onClick={() => s.markMailRead(m.id)}
              className={`p-2 rounded border text-xs ${
                m.isSpam
                  ? 'bg-red-950/40 border-red-700/70'
                  : m.type === 'twist'
                  ? 'bg-purple-950/50 border-purple-500'
                  : 'bg-slate-900 border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-amber-300 truncate">{m.subject}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-zinc-500 font-mono-tech">{m.timestamp}</span>
                  {m.isSpam && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        s.markSpamCleared(m.id);
                      }}
                      className="px-1.5 py-0.5 rounded bg-red-600 hover:bg-red-500 text-white text-[10px] flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Спам
                    </button>
                  )}
                </div>
              </div>
              <div className="text-[10px] text-zinc-400">От: {m.from}</div>
              <p className="mt-1 text-zinc-200 leading-snug">{m.body}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto">
          {/* Выбор получателя */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">
                Получатель {leakEv ? `(код аварии: ${leakEv.errorCode})` : ''}:
              </span>
              {hasHint && leakEv && (
                <span className="text-emerald-400 font-mono-tech">
                  Шпаргалка: {RECIPIENTS.find((r) => r.id === leakEv.expectedRecipientId)?.name}
                </span>
              )}
            </div>
            <select
              value={s.selectedRecipientId}
              onChange={(e) => s.setRecipient(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-500"
            >
              {RECIPIENTS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.email}) — {r.role}
                </option>
              ))}
            </select>
          </div>
          {/* Monkeytype поле без input */}
          <div className="rounded-lg bg-[#0b111b] border border-slate-700 p-2.5 font-mono-tech text-sm leading-relaxed tracking-wide select-none">
            <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-1.5">
              <span>Печатай физическими клавишами (RU) · Ошибок: {s.composerErrors}</span>
              <span>
                {idx}/{target.length}
              </span>
            </div>
            <div className="flex flex-wrap">
              {target.split('').map((ch, i) => {
                const isTyped = i < idx;
                const isCur = i === idx;
                const isSticky = isCur && Boolean(s.stickyKeys[ch.toLowerCase()]);
                return (
                  <span
                    key={i}
                    className={
                      isTyped
                        ? 'text-emerald-400'
                        : isCur
                        ? isSticky
                          ? 'bg-amber-800 text-amber-100 underline decoration-2 rounded px-0.5 animate-pulse'
                          : 'bg-amber-400 text-black font-bold rounded px-0.5'
                        : 'text-zinc-500'
                    }
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </div>
            {s.lastLayoutWarning && (
              <div className="mt-1.5 text-[11px] text-red-400 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {s.lastLayoutWarning}
              </div>
            )}
          </div>

          {/* Кнопка отправки / прогресс ответа */}
          <div className="flex items-center justify-between gap-2">
            {s.mailSendingTimerSec > 0 ? (
              <div className="flex-1 px-3 py-1.5 rounded bg-amber-950/70 border border-amber-500 text-xs text-amber-200 font-mono-tech animate-pulse">
                Отправка в Самару и ожидание ответа... ({s.mailSendingTimerSec.toFixed(1)}с)
              </div>
            ) : s.pipeStage === 'waiting_worker' ? (
              <div className="flex-1 px-3 py-1.5 rounded bg-emerald-950/70 border border-emerald-500 text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Заявка принята! Мастер уже работает на экране!
              </div>
            ) : (
              <button
                type="button"
                onClick={() => s.sendRepairEmail()}
                disabled={!done}
                className={`flex-1 py-1.5 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  done
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg'
                    : 'bg-slate-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                {done ? 'Отправить заявку в Самару!' : 'Допечатай текст заявки на клавиатуре'}
              </button>
            )}
          </div>

          {/* Клавиатура ноутбука с кляксами и залипанием */}
          <div className="mt-auto rounded-lg bg-slate-900/95 border border-slate-700 p-2 space-y-1">
            {RU_KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1">
                {row.map((ch) => {
                  const sticky = s.stickyKeys[ch];
                  const nextExpected = target[idx]?.toLowerCase() === ch;
                  const dirtThick = sticky ? Math.min(1, sticky.hitsRemaining / Math.max(1, sticky.maxHits)) : 0;

                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        if (s.activeTool === 'rag' || s.activeTool === 'wd40') {
                          s.applyToolToKeyboard(ch);
                        } else {
                          s.typeMonkeyChar(ch);
                        }
                      }}
                      className={`relative ${ch === ' ' ? 'w-44' : 'w-7'} h-7 rounded text-[11px] font-mono-tech uppercase font-bold border transition overflow-hidden cursor-pointer ${
                        sticky
                          ? 'bg-[#4f2e10] border-amber-700 text-amber-200 scale-95'
                          : nextExpected
                          ? 'bg-amber-400 text-black border-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                          : 'bg-slate-800 text-zinc-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {ch === ' ' ? 'ПРОБЕЛ' : ch}
                      {sticky && (
                        <span
                          style={{
                            opacity: 0.55 + dirtThick * 0.42,
                            transform: `scale(${0.75 + dirtThick * 0.35})`,
                          }}
                          className="absolute inset-0 bg-[radial-gradient(circle_at_40%_35%,#7c3f12_25%,#451a03_75%,transparent_95%)] pointer-events-none rounded transition-transform duration-75"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
