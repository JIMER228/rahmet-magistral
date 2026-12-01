// language: TypeScript, file: src/App.tsx, target: Web (React 19 + Vite)
import React, { useEffect } from 'react';
import { AlertOctagon, RotateCcw, Sparkles } from 'lucide-react';
import { AudioManager } from './core/AudioManager';
import { useGameStore } from './store/useGameStore';
import { TopPipelineBar } from './components/pipe/TopPipelineBar';
import { ClickerButton } from './components/desk/ClickerButton';
import { ToolboxDrawer } from './components/desk/ToolboxDrawer';
import { FridgeProp } from './components/desk/FridgeProp';
import { WorkerCharacter } from './components/desk/WorkerCharacter';
import { LaptopDeskPreview, LaptopShell } from './components/laptop/LaptopShell';
import { EnterprisePanel } from './components/erp/EnterprisePanel';
import { SludgeCanvas } from './components/canvas/SludgeCanvas';
import { PassportRevealModal } from './components/modals/PassportRevealModal';
import { AuditOverlay, BlissEndingModal, FridgeModal } from './components/modals/BlissAndFridgeModals';
import { DialogueSubtitleBar } from './components/modals/DialogueSubtitleBar';
import { ButtonRepairModal } from './components/modals/ButtonRepairModal';
import { BossArenaBanner } from './components/desk/BossArenaBanner';
import { AchievementToast, NewsTicker } from './components/desk/NewsTicker';
import { MainMenuOverlay } from './components/menu/MainMenuOverlay';
import { PauseMenuModal } from './components/menu/PauseMenuModal';

export function App() {
  const tick = useGameStore((s) => s.tick);
  const activeEvents = useGameStore((s) => s.activeEvents);
  const floatingTexts = useGameStore((s) => s.floatingTexts);
  const spawnEventManually = useGameStore((s) => s.spawnEventManually);
  const resetSave = useGameStore((s) => s.resetSave);
  const act = useGameStore((s) => s.act);
  const screenCracked = useGameStore((s) => s.screenCracked);
  const screenShakeUntil = useGameStore((s) => s.screenShakeUntil);
  const shakeEnabled = useGameStore((s) => s.settings.screenShakeEnabled);
  const pipeStage = useGameStore((s) => s.pipeStage);
  const pipePressure = useGameStore((s) => s.pipePressure);
  const isShaking = shakeEnabled && Date.now() < screenShakeUntil;
  const isEmergency = pipeStage === 'leaking' || pipePressure > 115;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const st = useGameStore.getState();
      if (st.inMainMenu) return;
      if (st.passportModalOpen) {
        st.closePassportModal();
        return;
      }
      if (st.buttonRepairOpen) {
        st.setButtonRepairOpen(false);
        return;
      }
      if (st.fridgeModalOpen) {
        st.toggleFridgeModal(false);
        return;
      }
      if (st.laptopOpen) {
        st.setLaptopOpen(false);
        return;
      }
      st.setPauseMenuOpen(!st.pauseMenuOpen);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const unlockAudio = () => {
      AudioManager.preloadAll();
      window.removeEventListener('pointerdown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);

    let raf = 0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      tick(dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', unlockAudio);
    };
  }, [tick]);

  return (
    <div
      className={`h-screen w-screen flex flex-col bg-[#0c0e12] text-zinc-100 overflow-hidden relative ${
        isShaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Главная говно-магистраль сверху */}
      <TopPipelineBar />

      {/* Основной рабочий зал: стол диспетчера + Enterprise ERP справа */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 relative">
        {/* Левая/центральная рабочая зона — Реальная комната диспетчерской Алматы */}
        <main
          className="relative flex-1 flex flex-col justify-between p-3 md:p-4 overflow-hidden bg-cover bg-left-bottom"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(10,12,16,0.34) 0%, rgba(10,12,16,0.1) 55%, rgba(6,8,12,0.52) 100%), url('/assets/images/dispatch_bg.jpg')",
          }}
        >
          {/* Интерактивный хотспот поверх реального холодильника на полу слева */}
          <FridgeProp />

          {/* Аварийная красная подсветка сирены при ЧП */}
          {isEmergency && (
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(220,38,38,0.32),transparent_65%)] animate-pulse" />
          )}

          {/* Верхняя полоса активных событий */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 min-h-[30px]">
            <div className="flex flex-wrap gap-1.5">
              {activeEvents.map((ev) => (
                <div
                  key={ev.id}
                  className={`px-2.5 py-1 rounded-md border text-xs font-bold flex items-center gap-1.5 shadow ${
                    ev.type === 'golden_surge'
                      ? 'bg-yellow-500/20 border-yellow-400 text-yellow-200'
                      : 'bg-red-950/90 border-red-500 text-red-200'
                  }`}
                >
                  {ev.type === 'golden_surge' ? (
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  ) : (
                    <AlertOctagon className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                  )}
                  <span>{ev.title}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-1.5 ml-auto text-[10px]">
              <button
                type="button"
                onClick={() => spawnEventManually()}
                className="px-2 py-1 rounded bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
                title="Симулировать внешнее событие"
              >
                ⚡ Ивент
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Сбросить прогресс смены?')) resetSave();
                }}
                className="p-1 rounded bg-zinc-900/85 hover:bg-red-900/80 border border-zinc-700 text-zinc-400 hover:text-red-200 cursor-pointer"
                title="Сброс сохранения"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Эпичная арена босса при активном бое */}
          <BossArenaBanner />

          {/* Нижняя зона: Кнопка и Ноутбук реально стоят НА поверхности стального стола (справа от холодильника) */}
          <div className="relative z-20 mt-auto flex flex-col gap-2 pl-[18%] pr-2 pb-0.5">
            <div className="flex flex-col sm:flex-row items-end justify-around gap-4">
              {/* Пульт кликера на столе */}
              <div className="scale-[0.88] origin-bottom">
                <ClickerButton />
              </div>

              {/* Ноутбук АЛМАБУК-98 на столе с контактной тенью */}
              <div className="flex flex-col items-center w-full max-w-[265px] pb-1">
                <LaptopDeskPreview />
                <div className="w-60 h-3.5 -mt-1.5 rounded-full bg-black/80 blur-md pointer-events-none" />
              </div>
            </div>

            {/* Выдвижной лоток с инструментами прямо в передней кромке стола */}
            <div className="flex items-end justify-between gap-3">
              <div className="w-full max-w-xl">
                <ToolboxDrawer />
              </div>
              <div className="hidden xl:block text-[10px] font-mono-tech text-zinc-300/80 text-right bg-black/50 px-2 py-1 rounded border border-zinc-800/80 shrink-0">
                <div>Алматы · Узел Хладни</div>
                <div className={act === 2 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                  {act === 2 ? 'АКТ II · НДС-ПОТОК' : '9.80665 Гц'}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Правая ERP-панель */}
        <EnterprisePanel />
      </div>

      {/* Живые оверлеи поверх всего экрана */}
      <LaptopShell />
      <WorkerCharacter />
      <SludgeCanvas />

      {/* Летающие тактические выноски с конкретной разновидностью благодарности */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {floatingTexts.map((f) => (
          <div
            key={f.id}
            style={{ left: f.x, top: f.y }}
            className="absolute animate-float-up -translate-x-1/2 flex flex-col items-center"
          >
            <span
              style={{ color: f.color }}
              className="font-display font-bold text-base tracking-wider drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]"
            >
              {f.text}
            </span>
            {f.subLabel && (
              <span className="px-1.5 py-0.2 bg-[#090d12]/90 border border-amber-500/60 text-[9px] font-mono-tech text-amber-200 whitespace-nowrap">
                {f.subLabel}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Бегущая строка новостей FM 9.81 */}
      <NewsTicker />

      <AuditOverlay />
      <DialogueSubtitleBar />
      <AchievementToast />
      <ButtonRepairModal />
      <FridgeModal />
      <PassportRevealModal />
      <BlissEndingModal />
      <PauseMenuModal />
      <MainMenuOverlay />

      {/* Визуальные трещины экрана после обрушения Акта II */}
      {screenCracked && (
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          className="pointer-events-none fixed inset-0 z-50 w-full h-full opacity-40"
        >
          <path d="M0 0 L240 160 L380 280 L290 420 L410 600" fill="none" stroke="#f8fafc" strokeWidth="1.5" />
          <path d="M240 160 L490 95 L720 140" fill="none" stroke="#e2e8f0" strokeWidth="1.1" />
          <path d="M1000 60 L780 210 L650 310 L760 520" fill="none" stroke="#f8fafc" strokeWidth="1.4" />
        </svg>
      )}
    </div>
  );
}

export default App;
