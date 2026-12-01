// language: TypeScript, file: src/store/useGameStore.ts, target: Web (React 19 + Vite)
import { create } from 'zustand';
import { AudioManager } from '../core/AudioManager';
import { calcEconomy, calcPendingGaskets, getDeptCost } from '../core/EconomyCalculator';
import { computeHiddenViscosity, createActiveEvent, getLetterForEvent, pickEventTemplate } from '../core/EventDirector';
import { clamp, formatTimeNow } from '../core/formatters';
import { advanceWorkerTick } from '../core/WorkerDirector';
import { checkStoryProgression } from '../core/StoryDirector';
import { STORY_CHAPTERS } from '../data/storyCampaign';
import { WORKER_IDENTITY } from '../data/kromoLore';
import { ACHIEVEMENTS } from '../data/achievements';
import { pickGratitudeTypeForGain } from '../data/gratitudeTypes';
import { BOSSES } from '../data/bosses';
import { DEPARTMENTS } from '../data/departments';
import { pickRandomLetter } from '../data/letters200';
import { RECIPIENTS } from '../data/recipients';
import { UPGRADES } from '../data/upgrades';
import { buildStickyKeysForLetter, isEnglishLayoutChar } from '../systems/MonkeytypeHelper';
import { StainBus } from '../systems/StainBus';
import { DifficultyId, EventType } from '../types/game';
import { GameStoreState } from './gameTypes';
import { DIFFICULTY_PROFILES } from '../core/DifficultyConfig';
import {
  loadSettings,
  migrateLegacySaveIfNeeded,
  readSlot,
  removeSlot,
  SavedPayload,
  saveSettings,
  writeSlot,
} from '../core/SaveManager';

migrateLegacySaveIfNeeded();
const INITIAL_SETTINGS = loadSettings();
AudioManager.volume = INITIAL_SETTINGS.masterVolume;
AudioManager.muted = INITIAL_SETTINGS.muted;

const INITIAL_INBOX = [
  {
    id: 'welcome_mail',
    from: 'dispatcher@samara-magistral.ru',
    subject: 'Добро пожаловать в смену, оператор Алматы!',
    body: 'Магистраль «Самара — Алматы» запущена. Жмите красную кнопку благодарностей. При прорыве трубы сверху — пишите заявку в GovnoMail на правильный адрес!',
    timestamp: '08:00:00',
    read: false,
    type: 'dispatch' as const,
  },
];

function createDefaultState(difficulty: DifficultyId = 'dispatcher', activeSlot: 1 | 2 | 3 = 1) {
  const diff = DIFFICULTY_PROFILES[difficulty];
  return {
    inMainMenu: true,
    pauseMenuOpen: false,
    difficulty,
    activeSlot,
    settings: loadSettings(),
    act: 1 as 1 | 2,
    gratitude: 0,
    lifetimeGratitude: 0,
    ndsGratitude: 0,
    goldenGaskets: 0,
    gratitudeBreakdown: {} as Record<string, number>,
    deptCounts: {} as Record<string, number>,
    purchasedUpgrades: [] as string[],
    tpsHistory: Array(30).fill(0) as number[],
    cleanliness: 100,
    pipePressure: 58,
    pipeIntegrity: 100,
    buttonWear: 0,
    lastLeakCause: 'pressure' as const,
    fridgeBoostSec: 0,
    pipeStage: 'normal' as const,
    activeTool: 'hand' as const,
    laptopOpen: false,
    laptopApp: 'desktop' as const,
    vpnOnline: true,
    activeEvents: [] as GameStoreState['activeEvents'],
    eventCooldownSec: 65,
    inbox: INITIAL_INBOX,
    selectedRecipientId: RECIPIENTS[0].id,
    composerTargetText: pickRandomLetter('leak').text,
    composerTypedIndex: 0,
    composerErrors: 0,
    composerStartedAt: null as number | null,
    stickyKeys: {},
    mailSendingTimerSec: 0,
    lastLayoutWarning: null as string | null,
    workerPhase: 'absent' as const,
    workerPhaseTimer: 0,
    workerX: 105,
    workerY: 72,
    workerPhrase: '',
    workerSubTask: '',
    workerRepairProgress: 0,
    workerFacingLeft: true,
    workerVisits: 0,
    workerForgotAlready: false,
    passportRevealed: false,
    passportModalOpen: false,
    storyChapter: 1,
    cluesFound: [] as string[],
    dialogueQueue: [] as GameStoreState['dialogueQueue'],
    currentDialogue: {
      id: 'intro_ch1',
      speaker: STORY_CHAPTERS[0].dialogues[0].speaker,
      mood: STORY_CHAPTERS[0].dialogues[0].mood,
      text: STORY_CHAPTERS[0].dialogues[0].text,
      durationSec: 9,
    },
    dialogueTimer: 9,
    activeBossIndex: 0,
    bossHp: Math.round(BOSSES[0].maxHp * diff.bossHpMult),
    bossPhase: 1 as 1 | 2 | 3,
    bossActive: false,
    bossShieldActive: false,
    endingPhase: 'none' as const,
    screenCracked: false,
    bossTaunt: '',
    comboGauge: 0,
    ultCharge: 0,
    screenShakeUntil: 0,
    unlockedAchievements: [] as string[],
    recentAchievement: null as GameStoreState['recentAchievement'],
    buttonRepairOpen: false,
    repairScrews: [false, false, false, false],
    repairWd40: 0,
    repairNutTurns: 0,
    toilet: {
      poopPoints: 0,
      poopPerClick: 1,
      autoPoopPerSec: 0,
      totalFlushedToFridge: 0,
      dreamCounter: 0,
      upgradesBought: [] as string[],
    },
    fridgeFill: 12,
    fridgeOpenCount: 0,
    fridgeModalOpen: false,
    logs: [
      { id: 'l0', time: formatTimeNow(), level: 'info' as const, text: 'АСУ ТП «ДерьмоПоток-KZ» запущена. Давление в норме (64 АТМ).' },
    ],
    floatingTexts: [] as GameStoreState['floatingTexts'],
    activeTab: 'production' as const,
    debugUnlocked: false,
  };
}

function loadInitialSlot(): Partial<GameStoreState> {
  const saved = readSlot(1);
  if (!saved) return {};
  return {
    ...saved,
    inMainMenu: true,
    activeSlot: 1,
    settings: loadSettings(),
  };
}

function extractSavePayload(cur: GameStoreState): SavedPayload {
  return {
    savedAt: new Date().toLocaleString('ru-RU'),
    difficulty: cur.difficulty,
    act: cur.act,
    gratitude: cur.gratitude,
    lifetimeGratitude: cur.lifetimeGratitude,
    ndsGratitude: cur.ndsGratitude,
    goldenGaskets: cur.goldenGaskets,
    gratitudeBreakdown: cur.gratitudeBreakdown,
    deptCounts: cur.deptCounts,
    purchasedUpgrades: cur.purchasedUpgrades,
    workerVisits: cur.workerVisits,
    passportRevealed: cur.passportRevealed,
    storyChapter: cur.storyChapter,
    cluesFound: cur.cluesFound,
    unlockedAchievements: cur.unlockedAchievements,
    screenCracked: cur.screenCracked,
    activeBossIndex: cur.activeBossIndex,
    toilet: cur.toilet,
    fridgeFill: cur.fridgeFill,
    fridgeOpenCount: cur.fridgeOpenCount,
  };
}

let tpsSampleTimer = 0;
let autoSaveTimer = 0;

export const useGameStore = create<GameStoreState>((set, get) => ({
  ...createDefaultState(),
  ...loadInitialSlot(),

  addLog: (level, text) =>
    set((s) => ({
      logs: [{ id: `log_${Date.now()}_${Math.random()}`, time: formatTimeNow(), level, text }, ...s.logs].slice(0, 45),
    })),

  selectTool: (tool) => {
    AudioManager.play('ui_switch', { vol: 0.7 });
    set({ activeTool: tool });
  },

  setLaptopOpen: (open) => {
    AudioManager.play('ui_switch', { vol: 0.65 });
    set({ laptopOpen: open });
  },

  setLaptopApp: (app) => {
    AudioManager.play('ui_switch', { vol: 0.65 });
    set({ laptopApp: app });
  },

  setActiveTab: (tab) => {
    AudioManager.play('ui_switch', { vol: 0.55 });
    set({ activeTab: tab });
  },

  releasePipeValve: () => {
    const s = get();
    if (s.pipeStage === 'leaking' || s.pipeStage === 'waiting_worker') return;
    AudioManager.play('wipe_cloth', { vol: 0.8 });
    const nextP = Math.max(48, s.pipePressure - 22);
    const nextInt = Math.min(100, s.pipeIntegrity + 6);
    set({ pipePressure: nextP, pipeIntegrity: nextInt });
    s.addLog('info', `Вентиль стравлен! Давление снижено до ${Math.round(nextP)} АТМ.`);
  },

  enqueueDialogue: (speaker, mood, text, durationSec = 6.5) =>
    set((s) => {
      const entry = { id: `dlg_${Date.now()}_${Math.random()}`, speaker, mood, text, durationSec };
      if (!s.currentDialogue) {
        return { currentDialogue: entry, dialogueTimer: durationSec };
      }
      return { dialogueQueue: [...s.dialogueQueue.slice(-4), entry] };
    }),

  dismissDialogue: () =>
    set((s) => {
      const [next, ...rest] = s.dialogueQueue;
      return {
        currentDialogue: next ?? null,
        dialogueQueue: rest,
        dialogueTimer: next?.durationSec ?? 0,
      };
    }),

  setRecipient: (id) => {
    AudioManager.play('ui_switch', { vol: 0.6 });
    set({ selectedRecipientId: id });
  },

  clickMainButton: (clientX, clientY) => {
    const s = get();
    if (s.endingPhase !== 'none') return;

    const jamEvent = s.activeEvents.find((e) => e.type === 'button_jam');
    if (jamEvent) {
      AudioManager.play('btn_jam', { vol: 0.85 });
      set({ buttonRepairOpen: true });
      s.addLog('warn', 'Открыт ремонтный лючок пульта! Выкрути 4 болта, пшикни WD-40 и подтяни гайку!');
      return;
    }
    const zapEvent = s.activeEvents.find((e) => e.type === 'current_leak');
    if (zapEvent && Math.random() < 0.35) {
      AudioManager.play('electric_zap', { vol: 0.75 });
      set({ screenShakeUntil: Date.now() + 260 });
      s.addLog('warn', 'Бьёт током 220В! Обмотай пульт Синей изолентой!');
      return;
    }

    const nextCombo = clamp(s.comboGauge + 8.5, 0, 100);
    const nextUlt = clamp(s.ultCharge + 4.5, 0, 100);
    const econ = calcEconomy({ ...s, comboGauge: nextCombo });
    const isCrit = Math.random() < (nextCombo >= 95 ? 0.22 : 0.1);
    const gain = econ.clickPower * (isCrit ? 3 : 1);

    AudioManager.playRandom(['btn_click', 'btn_click_alt'], 0.1, 0.72);
    if (s.cleanliness < 60 && Math.random() < 0.45) {
      AudioManager.playRandom(['sludge_1', 'sludge_2'], 0.12, 0.5);
    }
    if (isCrit || nextCombo >= 95) {
      StainBus.emitSpark({
        xNorm: clientX / window.innerWidth,
        yNorm: clientY / window.innerHeight,
        color: isCrit ? '#facc15' : '#fb923c',
        count: isCrit ? 12 : 6,
      });
    }

    const floatId = `f_${Date.now()}_${Math.random()}`;
    const nextBossHp = s.bossActive ? Math.max(0, s.bossHp - gain) : s.bossHp;
    const nextWear = clamp(s.buttonWear + 0.65, 0, 100);
    const pressureBump = nextCombo >= 80 ? 1.4 : 0.65;
    const nextPressure = clamp(s.pipePressure + pressureBump, 45, 155);
    const grType = pickGratitudeTypeForGain(gain, isCrit, false);

    set((prev) => ({
      gratitude: prev.gratitude + gain,
      lifetimeGratitude: prev.lifetimeGratitude + gain,
      ndsGratitude: prev.act === 2 ? prev.ndsGratitude + gain * 0.15 : prev.ndsGratitude,
      gratitudeBreakdown: {
        ...prev.gratitudeBreakdown,
        [grType.id]: (prev.gratitudeBreakdown[grType.id] ?? 0) + 1,
      },
      bossHp: nextBossHp,
      comboGauge: nextCombo,
      ultCharge: nextUlt,
      buttonWear: nextWear,
      pipePressure: prev.pipeStage === 'normal' ? nextPressure : prev.pipePressure,
      screenShakeUntil: isCrit ? Date.now() + 140 : prev.screenShakeUntil,
      floatingTexts: [
        ...prev.floatingTexts.slice(-12),
        {
          id: floatId,
          x: clientX + (Math.random() * 44 - 22),
          y: clientY - 16,
          text: `${isCrit ? 'КРИТ · ' : ''}+${Math.round(gain).toLocaleString('ru-RU')} ЕД.`,
          subLabel: `${grType.code} · ${grType.shortTag}`,
          color: isCrit ? '#fbbf24' : nextCombo >= 95 ? '#f97316' : '#34d399',
        },
      ],
    }));

    setTimeout(() => {
      set((prev) => ({
        floatingTexts: prev.floatingTexts.filter((f) => f.id !== floatId),
      }));
    }, 850);
  },

  triggerMegaUlt: () => {
    const s = get();
    if (s.ultCharge < 100 || s.endingPhase !== 'none') return;
    const econ = calcEconomy(s);
    const megaGain = Math.max(150, econ.clickPower * 55 + econ.tps * 18);
    AudioManager.play('twist_drop', { vol: 0.9 });
    AudioManager.play('bliss_fanfare', { vol: 0.75 });
    StainBus.emitSpark({ xNorm: 0.35, yNorm: 0.52, color: '#fbbf24', count: 36 });

    const ultType = pickGratitudeTypeForGain(megaGain, true, true);
    set((prev) => ({
      ultCharge: 0,
      gratitude: prev.gratitude + megaGain,
      lifetimeGratitude: prev.lifetimeGratitude + megaGain,
      gratitudeBreakdown: {
        ...prev.gratitudeBreakdown,
        [ultType.id]: (prev.gratitudeBreakdown[ultType.id] ?? 0) + 1,
      },
      bossHp: prev.bossActive ? Math.max(0, prev.bossHp - megaGain) : prev.bossHp,
      screenShakeUntil: Date.now() + 420,
    }));
    s.addLog('info', `⚡ МЕГА-РАХМЕТ ЗАЛП! Отправлено +${Math.round(megaGain).toLocaleString('ru-RU')} БЛГ!`);
  },

  setButtonRepairOpen: (open) => set({ buttonRepairOpen: open }),

  repairUnscrewBolt: (index) => {
    const s = get();
    if (s.repairScrews[index]) return;
    AudioManager.playRandom(['wrench_hit_1', 'wrench_hit_2'], 0.14, 0.75);
    const next = [...s.repairScrews];
    next[index] = true;
    set({ repairScrews: next });
  },

  repairSprayWd40: () => {
    const s = get();
    if (!s.repairScrews.every(Boolean) || s.repairWd40 >= 3) return;
    AudioManager.play('wipe_cloth', { vol: 0.8 });
    StainBus.emitSpark({ xNorm: 0.5, yNorm: 0.5, color: '#38bdf8', count: 10 });
    set({ repairWd40: s.repairWd40 + 1 });
  },

  repairTurnNut: () => {
    const s = get();
    if (s.repairWd40 < 3) return;
    AudioManager.playRandom(['wrench_hit_1', 'wrench_hit_2'], 0.08, 0.85);
    const next = s.repairNutTurns + 1;
    if (next >= 3) {
      AudioManager.play('buy_upgrade', { vol: 0.9 });
      const econ = calcEconomy(s);
      const bonus = Math.max(120, econ.tps * 15 + econ.clickPower * 10);
      set({
        activeEvents: s.activeEvents.filter((e) => e.type !== 'button_jam'),
        buttonRepairOpen: false,
        repairScrews: [false, false, false, false],
        repairWd40: 0,
        repairNutTurns: 0,
        gratitude: s.gratitude + bonus,
        lifetimeGratitude: s.lifetimeGratitude + bonus,
      });
      s.addLog('info', `Кнопка откапиталена! Премия за ремонт: +${Math.round(bonus).toLocaleString('ru-RU')} БЛГ!`);
    } else {
      set({ repairNutTurns: next });
    }
  },
  buyDept: (deptId, amount = 1) => {
    const s = get();
    const def = DEPARTMENTS.find((d) => d.id === deptId);
    if (!def) return;
    let owned = s.deptCounts[deptId] ?? 0;
    let totalCost = 0;
    for (let i = 0; i < amount; i++) {
      totalCost += getDeptCost(def, owned + i);
    }
    if (s.gratitude < totalCost) {
      AudioManager.play('ui_error', { vol: 0.65 });
      return;
    }
    AudioManager.play('buy_upgrade', { vol: 0.75 });
    set({
      gratitude: s.gratitude - totalCost,
      deptCounts: { ...s.deptCounts, [deptId]: owned + amount },
    });
    if (def.kromoNote && owned === 0) {
      get().addLog('kromo', `${def.name}: ${def.kromoNote}`);
    }
  },

  buyUpgrade: (upgradeId) => {
    const s = get();
    if (s.purchasedUpgrades.includes(upgradeId)) return;
    const upg = UPGRADES.find((u) => u.id === upgradeId);
    if (!upg) return;
    if (upg.currency === 'gaskets') {
      if (s.goldenGaskets < upg.cost) {
        AudioManager.play('ui_error', { vol: 0.6 });
        return;
      }
      AudioManager.play('buy_upgrade', { vol: 0.85 });
      set({
        goldenGaskets: s.goldenGaskets - upg.cost,
        purchasedUpgrades: [...s.purchasedUpgrades, upg.id],
      });
      return;
    }
    if (s.gratitude < upg.cost) {
      AudioManager.play('ui_error', { vol: 0.6 });
      return;
    }
    AudioManager.play('buy_upgrade', { vol: 0.8 });
    set({
      gratitude: s.gratitude - upg.cost,
      purchasedUpgrades: [...s.purchasedUpgrades, upg.id],
    });
    get().addLog(upg.category === 'kromo' ? 'kromo' : 'info', `Куплено: ${upg.name}`);
  },

  wipeSpot: (xNorm, yNorm) => {
    const s = get();
    if (s.activeTool !== 'rag') return;
    const removed = StainBus.wipeNear(xNorm, yNorm, 0.14);
    if (removed > 0 || s.cleanliness < 100) {
      AudioManager.play('wipe_cloth', { vol: 0.65 });
      set({ cleanliness: clamp(s.cleanliness + Math.max(4, removed * 6), 0, 100) });
    }
  },

  applyToolToButton: () => {
    const s = get();
    if (s.activeTool === 'rag') {
      AudioManager.play('wipe_cloth', { vol: 0.7 });
      StainBus.wipeNear(0.5, 0.56, 0.2);
      set({ cleanliness: clamp(s.cleanliness + 14, 0, 100) });
      const heat = s.activeEvents.find((e) => e.type === 'panel_overheat');
      if (heat) {
        set({ activeEvents: s.activeEvents.filter((e) => e.id !== heat.id) });
        s.addLog('info', 'Пульт остужен тряпкой!');
      }
      return;
    }

    const jam = s.activeEvents.find((e) => e.type === 'button_jam');
    if (jam) {
      set({ buttonRepairOpen: true });
      return;
    }

    // Профилактическая смазка кнопки WD-40 до того, как её заклинит!
    if (s.activeTool === 'wd40' && s.buttonWear > 0) {
      AudioManager.play('wipe_cloth', { vol: 0.75 });
      set({ buttonWear: Math.max(0, s.buttonWear - 50) });
      s.addLog('info', 'Пружина кнопки смазана WD-40! Износ снижен.');
      return;
    }

    const zap = s.activeEvents.find((e) => e.type === 'current_leak');
    if (zap && s.activeTool === 'tape') {
      AudioManager.play('buy_upgrade', { vol: 0.75 });
      set({ activeEvents: s.activeEvents.filter((e) => e.id !== zap.id) });
      s.addLog('info', 'Провод пульта надёжно замотан синей изолентой!');
      return;
    }

    const heat = s.activeEvents.find((e) => e.type === 'panel_overheat');
    if (heat && s.activeTool === 'kraemer') {
      AudioManager.play('buy_upgrade', { vol: 0.75 });
      set({ activeEvents: s.activeEvents.filter((e) => e.id !== heat.id) });
      s.addLog('kromo', 'Пульт выровнен и остужен прибором Краемер-М1!');
    }
  },
  applyToolToPipe: () => {
    const s = get();
    const hydro = s.activeEvents.find((e) => e.type === 'hydro_hammer');
    if (hydro && s.activeTool === 'plunger') {
      AudioManager.playRandom(['sludge_3', 'bubble_pop'], 0.1, 0.85);
      const next = hydro.progress + 1;
      if (next >= hydro.maxProgress) {
        set({
          pipePressure: 68,
          activeEvents: s.activeEvents.filter((e) => e.id !== hydro.id),
        });
        s.addLog('info', 'Самарский тромб пробит вантузом! Давление в норме.');
      } else {
        set({
          pipePressure: Math.max(70, s.pipePressure - 14),
          activeEvents: s.activeEvents.map((e) => (e.id === hydro.id ? { ...e, progress: next } : e)),
        });
      }
      return;
    }
    if (s.activeTool === 'kraemer') {
      AudioManager.play('buy_upgrade', { vol: 0.6 });
      set({ pipePressure: Math.max(58, s.pipePressure - 6) });
      s.addLog('kromo', 'Калибровка Краемер-М1 стабилизировала колебания плиты на 9,80665 Гц.');
    }
  },

  applyToolToKeyboard: (targetChar) => {
    const s = get();
    if (s.activeTool !== 'rag' && s.activeTool !== 'wd40') return;
    const keys = { ...s.stickyKeys };
    if (targetChar && keys[targetChar]) {
      delete keys[targetChar];
      AudioManager.play('wipe_cloth', { vol: 0.7 });
      set({ stickyKeys: keys });
      return;
    }
    const firstKey = Object.keys(keys)[0];
    if (firstKey) {
      delete keys[firstKey];
      AudioManager.play('wipe_cloth', { vol: 0.7 });
      set({ stickyKeys: keys });
    }
  },

  typeMonkeyChar: (key, _shiftKey) => {
    const s = get();
    if (!s.laptopOpen || s.laptopApp !== 'mail') return;
    if (s.mailSendingTimerSec > 0 || s.pipeStage === 'waiting_worker') return;
    if (s.composerTypedIndex >= s.composerTargetText.length) return;

    if (key.length !== 1) return;
    if (isEnglishLayoutChar(key)) {
      AudioManager.play('ui_error', { vol: 0.5 });
      set({ lastLayoutWarning: 'ПЕРЕКЛЮЧИ РАСКЛАДКУ НА РУССКИЙ (RU)!' });
      return;
    }

    const expected = s.composerTargetText[s.composerTypedIndex];
    const lowerKey = key.toLowerCase();
    const sticky = s.stickyKeys[lowerKey];

    if (sticky && sticky.hitsRemaining > 0) {
      AudioManager.playRandom(['sludge_1', 'sludge_2', 'sludge_3'], 0.14, 0.85);
      const nextHits = sticky.hitsRemaining - 1;
      const nextMap = { ...s.stickyKeys };
      if (nextHits <= 0) {
        delete nextMap[lowerKey];
      } else {
        nextMap[lowerKey] = { ...sticky, hitsRemaining: nextHits };
      }
      set({ stickyKeys: nextMap, lastLayoutWarning: null });
      return;
    }

    const matches = lowerKey === expected.toLowerCase();
    if (matches) {
      AudioManager.playRandom(['key_tap_1', 'key_tap_2', 'key_tap_3'], 0.09, 0.75);
      set({
        composerTypedIndex: s.composerTypedIndex + 1,
        composerStartedAt: s.composerStartedAt ?? Date.now(),
        lastLayoutWarning: null,
      });
    } else {
      AudioManager.play('ui_error', { vol: 0.45 });
      set({
        composerErrors: s.composerErrors + 1,
        lastLayoutWarning: null,
      });
    }
  },

  sendRepairEmail: () => {
    const s = get();
    if (s.composerTypedIndex < s.composerTargetText.length) {
      AudioManager.play('ui_error', { vol: 0.7 });
      s.addLog('warn', 'Сначала допечатай весь текст заявки на клавиатуре!');
      return;
    }
    if (!s.vpnOnline) {
      AudioManager.play('ui_error', { vol: 0.8 });
      s.addLog('crit', 'Нет сети! Перезапусти VPN «Самара-Коннект» на рабочем столе ноута!');
      return;
    }
    const ddos = s.activeEvents.find((e) => e.type === 'mail_ddos');
    if (ddos) {
      AudioManager.play('ui_error', { vol: 0.8 });
      s.addLog('warn', 'Почтовый шлюз забит спамом! Удали спам во Входящих!');
      return;
    }

    const leakEv = s.activeEvents.find((e) => e.type === 'pipe_leak');
    if (leakEv && s.selectedRecipientId !== leakEv.expectedRecipientId) {
      AudioManager.play('ui_error', { vol: 0.85 });
      const wrongRec = RECIPIENTS.find((r) => r.id === s.selectedRecipientId);
      set((prev) => ({
        inbox: [
          {
            id: `bounce_${Date.now()}`,
            from: wrongRec?.email ?? 'noreply@samara.ru',
            subject: `Re: Ошибка маршрутизации (${leakEv.errorCode})`,
            body: `Не наш профиль! По коду ошибки ${leakEv.errorCode} пишите профильному адресату, а не сюда!`,
            timestamp: formatTimeNow(),
            read: false,
            type: 'bounce' as const,
          },
          ...prev.inbox,
        ].slice(0, 20),
      }));
      s.addLog('warn', 'Неверный получатель! Пришла отписка, время уходит!');
      return;
    }

    AudioManager.play('mail_send', { vol: 0.85 });
    const fast = s.purchasedUpgrades.includes('desk_fast_mail');
    set({ mailSendingTimerSec: fast ? 2.2 : 4.0 });
    s.addLog('info', 'Письмо ушло по кабелю в Самару! Ждём ответ диспетчерской...');
  },
  markSpamCleared: (mailId) => {
    const s = get();
    AudioManager.play('ui_switch', { vol: 0.65 });
    const nextInbox = s.inbox.filter((m) => m.id !== mailId);
    const remainingSpam = nextInbox.filter((m) => m.isSpam).length;
    set({
      inbox: nextInbox,
      activeEvents: remainingSpam === 0 ? s.activeEvents.filter((e) => e.type !== 'mail_ddos') : s.activeEvents,
    });
    if (remainingSpam === 0 && s.activeEvents.some((e) => e.type === 'mail_ddos')) {
      s.addLog('info', 'Спам-атака самарских ботов отбита! Почта чиста.');
    }
  },

  markMailRead: (mailId) =>
    set((s) => ({
      inbox: s.inbox.map((m) => (m.id === mailId ? { ...m, read: true } : m)),
    })),

  reconnectVpn: () => {
    const s = get();
    AudioManager.play('buy_upgrade', { vol: 0.75 });
    set({
      vpnOnline: true,
      activeEvents: s.activeEvents.filter((e) => e.type !== 'vpn_drop'),
    });
    s.addLog('info', 'Туннель VPN «Самара-Коннект» поднят! Почта работает.');
  },

  stampAudit: () => {
    const s = get();
    const audit = s.activeEvents.find((e) => e.type === 'audit_sla');
    if (!audit) return;
    AudioManager.play('btn_click_alt', { vol: 0.8 });
    const left = audit.subTargetsRemaining - 1;
    if (left <= 0) {
      set({ activeEvents: s.activeEvents.filter((e) => e.id !== audit.id) });
      s.addLog('info', 'Комиссия СЭС удовлетворена штампами ГОСТ! Аудит пройден.');
    } else {
      set({
        activeEvents: s.activeEvents.map((e) => (e.id === audit.id ? { ...e, subTargetsRemaining: left } : e)),
      });
    }
  },

  clickGoldenDrop: (xNorm, yNorm) => {
    const s = get();
    AudioManager.play('bubble_pop', { vol: 0.85 });
    StainBus.wipeNear(xNorm, yNorm, 0.1);
    const econ = calcEconomy(s);
    const bonus = Math.max(50, econ.tps * 8 + econ.clickPower * 5);
    set((prev) => ({
      gratitude: prev.gratitude + bonus,
      lifetimeGratitude: prev.lifetimeGratitude + bonus,
    }));
  },

  clickToilet: () => {
    const s = get();
    AudioManager.playRandom(['fart_1', 'fart_2'], 0.14, 0.75);
    const nextPoop = s.toilet.poopPoints + s.toilet.poopPerClick;
    const nextFridge = clamp(s.fridgeFill + 2.2, 0, 100);
    set({
      toilet: {
        ...s.toilet,
        poopPoints: nextPoop,
        dreamCounter: s.toilet.dreamCounter + 1,
      },
      fridgeFill: nextFridge,
    });
  },

  flushToiletToFridge: () => {
    const s = get();
    if (s.toilet.poopPoints < 10) return;
    AudioManager.play('toilet_flush', { vol: 0.75 });
    const added = Math.min(45, s.toilet.poopPoints * 0.6);
    set({
      toilet: {
        ...s.toilet,
        poopPoints: 0,
        totalFlushedToFridge: s.toilet.totalFlushedToFridge + s.toilet.poopPoints,
      },
      fridgeFill: clamp(s.fridgeFill + added, 0, 100),
    });
    s.addLog('kromo', 'Мечта: ушло в Самару. Реальность: булькнуло в холодильник на кухне!');
  },
  buyToiletUpgrade: (id, cost, mode) => {
    const s = get();
    if (s.toilet.poopPoints < cost || s.toilet.upgradesBought.includes(id)) {
      AudioManager.play('ui_error', { vol: 0.5 });
      return;
    }
    AudioManager.play('buy_upgrade', { vol: 0.7 });
      const bonus = Math.max(2, Math.round(cost / 8));
      set({
        toilet: {
          ...s.toilet,
          poopPoints: s.toilet.poopPoints - cost,
          poopPerClick: mode === 'click' ? s.toilet.poopPerClick + bonus : s.toilet.poopPerClick,
          autoPoopPerSec: mode === 'auto' ? s.toilet.autoPoopPerSec + Math.max(1.5, bonus * 0.65) : s.toilet.autoPoopPerSec,
          upgradesBought: [...s.toilet.upgradesBought, id],
        },
      });
  },

  toggleFridgeModal: (open) => {
    if (open) AudioManager.play('fridge_open', { vol: 0.8 });
    set({ fridgeModalOpen: open });
  },

  claimFridgeBonus: () => {
    const s = get();
    if (s.fridgeFill < 20) return;
    AudioManager.play('bubble_pop', { vol: 0.85 });
    const econ = calcEconomy(s);
    const reward = Math.max(250, (econ.tps * 25 + econ.clickPower * 12) * (s.fridgeFill / 50));
    set({
      gratitude: s.gratitude + reward,
      lifetimeGratitude: s.lifetimeGratitude + reward,
      fridgeFill: 5,
      fridgeOpenCount: s.fridgeOpenCount + 1,
      fridgeBoostSec: 45,
      pipePressure: Math.max(52, s.pipePressure - 40),
      pipeIntegrity: Math.min(100, s.pipeIntegrity + 25),
      activeEvents: s.activeEvents.filter((e) => e.type !== 'panel_overheat'),
      fridgeModalOpen: false,
    });
    s.addLog(
      'kromo',
      `Концентрат из «Бирюсы» слит в магистраль! -40 АТМ, +25% шва, x2 TPS на 45 сек (+${Math.round(reward).toLocaleString('ru-RU')} БЛГ)!`
    );
  },

  engageBoss: () => {
    const s = get();
    const boss = BOSSES[s.activeBossIndex];
    if (!boss || s.bossActive) return;
    if (s.lifetimeGratitude < boss.unlockTotalBlg) {
      AudioManager.play('ui_error', { vol: 0.65 });
      return;
    }
    AudioManager.play(boss.isArchitect ? 'evil_laugh' : 'alarm_loop', { vol: 0.9 });
    const shouldShowPassport = Boolean(boss.isArchitect && !s.passportRevealed);
    set({
      bossActive: true,
      bossHp: boss.maxHp,
      bossTaunt: boss.taunts[0] ?? '',
      passportRevealed: s.passportRevealed || Boolean(boss.isArchitect),
      passportModalOpen: shouldShowPassport,
    });
    s.addLog('boss', `ВСТРЕЧА С БОССОМ: ${boss.name}!`);
  },

  closePassportModal: () => set({ passportModalOpen: false }),

  triggerShatterTwist: () => {
    const s = get();
    if (s.endingPhase === 'shatter') return;
    AudioManager.play('twist_drop', { vol: 0.95 });
    setTimeout(() => AudioManager.play('twist_thunder', { vol: 0.9 }), 350);
    setTimeout(() => AudioManager.play('evil_laugh', { vol: 0.95 }), 900);

    set((prev) => ({
      act: 2,
      storyChapter: Math.max(prev.storyChapter, 9),
      endingPhase: 'none',
      screenCracked: true,
      activeBossIndex: Math.min(BOSSES.length - 1, prev.activeBossIndex + 1),
      bossActive: false,
      bossPhase: 1,
      bossHp: BOSSES[BOSSES.length - 1].maxHp,
      pipeStage: 'leaking',
      pipePressure: 148,
      inbox: [
        {
          id: `twist_mail_${Date.now()}`,
          from: 'root@samara-0.ru',
          subject: 'ВЕЧНОГО БЛАЖЕНСТВА НЕ БУДЕТ. СМЕНА ПРОДОЛЖАЕТСЯ!',
          body: 'Архитектор-Экстремист был только подрядчиком! Запущена 12-ствольная Квантовая Мега-Магистраль №2, введён НДС-280% на все благодарности. Добро пожаловать в Акт II!',
          timestamp: formatTimeNow(),
          read: false,
          type: 'twist',
        },
        ...prev.inbox,
      ],
    }));
    s.addLog('boss', 'АКТ II НАЧАЛСЯ! Экран треснул — Самара запустила Трёхствольную Мега-Магистраль!');
    s.spawnEventManually('pipe_leak');
  },
  doPrestige: () => {
    const s = get();
    const pending = calcPendingGaskets(s.lifetimeGratitude, s.goldenGaskets);
    if (pending <= 0) return;
    AudioManager.play('bliss_fanfare', { vol: 0.85 });
    StainBus.clearAll();
    const keptGaskets = s.goldenGaskets + pending;
    const keptGasketUpgrades = s.purchasedUpgrades.filter((id) =>
      UPGRADES.some((u) => u.id === id && u.currency === 'gaskets')
    );
    const fresh = createDefaultState();
    set({
      ...fresh,
      goldenGaskets: keptGaskets,
      purchasedUpgrades: keptGasketUpgrades,
      passportRevealed: s.passportRevealed,
      act: s.act,
      logs: [
        { id: `p_${Date.now()}`, time: formatTimeNow(), level: 'info', text: `Созыв Совета Директоров! Получено +${pending} Золотых Прокладок.` },
      ],
    });
  },

  spawnEventManually: (forcedType?: EventType) => {
    const s = get();
    const activeTypes = new Set(s.activeEvents.map((e) => e.type));
    const tpl = pickEventTemplate(Math.max(s.lifetimeGratitude, 50_000), activeTypes, forcedType);
    if (!tpl) return;

    const viscosity = computeHiddenViscosity(s.lifetimeGratitude, s.act, s.bossActive);
    const ev = createActiveEvent(tpl, viscosity);
    const updates: Partial<GameStoreState> = {
      activeEvents: [...s.activeEvents, ev],
    };

    if (tpl.type === 'pipe_leak') {
      AudioManager.play('pipe_fall', { vol: 0.9 });
      setTimeout(() => AudioManager.play('pipe_slam', { vol: 0.8 }), 250);
      updates.screenShakeUntil = Date.now() + 550;
      const letter = getLetterForEvent(tpl);
      const hasFilm = s.purchasedUpgrades.includes('desk_laptop_film');
      updates.pipeStage = 'leaking';
      updates.pipePressure = 138;
      updates.composerTargetText = letter;
      updates.composerTypedIndex = 0;
      updates.composerErrors = 0;
      updates.stickyKeys = buildStickyKeysForLetter(letter, viscosity, hasFilm);
      updates.inbox = [
        {
          id: `alert_${Date.now()}`,
          from: 'telemetry@almaty-magistral.kz',
          subject: `[ЧП ${tpl.errorCode}] ${tpl.title}`,
          body: `Внимание! Секция магистрали сорвалась. Срочно отправьте заявку адресату (код: ${tpl.errorCode}).`,
          timestamp: formatTimeNow(),
          read: false,
          type: 'inbox' as const,
        },
        ...s.inbox,
      ].slice(0, 20);
      StainBus.addStain(0.42, 0.56, 36);
      StainBus.addStain(0.71, 0.58, 30);
    } else if (tpl.type === 'button_jam') {
      AudioManager.play('btn_jam', { vol: 0.85 });
    } else if (tpl.type === 'vpn_drop') {
      AudioManager.play('ui_error', { vol: 0.8 });
      updates.vpnOnline = false;
    } else if (tpl.type === 'mail_ddos') {
      AudioManager.play('mail_notify', { vol: 0.85 });
      const spams = Array.from({ length: 6 }, (_, i) => ({
        id: `spam_${Date.now()}_${i}`,
        from: `anti-rahmet-bot${i + 1}@samara-troll.ru`,
        subject: `ПРЕКРАТИТЕ СЛАТЬ БЛАГОДАРНОСТИ #${i + 1}!`,
        body: 'У нас в Самаре уже ящики ломятся от ваших писем!',
        timestamp: formatTimeNow(),
        read: false,
        isSpam: true,
        type: 'inbox' as const,
      }));
      updates.inbox = [...spams, ...s.inbox].slice(0, 20);
    } else if (tpl.type === 'golden_surge') {
      AudioManager.play('bliss_fanfare', { vol: 0.75 });
      updates.pipeStage = 'golden';
    } else {
      AudioManager.play('alarm_loop', { vol: 0.75 });
    }

    set(updates);
    s.addLog(tpl.type === 'golden_surge' ? 'info' : 'crit', `${tpl.title} — ${tpl.description}`);
  },

  resetSave: () => {
    const slot = get().activeSlot;
    removeSlot(slot);
    StainBus.clearAll();
    set({ ...createDefaultState(get().difficulty, slot), inMainMenu: false });
  },

  setInMainMenu: (open) => {
    AudioManager.play('ui_switch', { vol: 0.6 });
    if (open) {
      writeSlot(get().activeSlot, extractSavePayload(get()));
    }
    set({ inMainMenu: open, pauseMenuOpen: false });
  },

  setPauseMenuOpen: (open) => {
    AudioManager.play('ui_switch', { vol: 0.6 });
    if (open) {
      writeSlot(get().activeSlot, extractSavePayload(get()));
    }
    set({ pauseMenuOpen: open });
  },

  startNewGame: (difficulty, slot) => {
    AudioManager.play('buy_upgrade', { vol: 0.85 });
    StainBus.clearAll();
    const fresh = { ...createDefaultState(difficulty, slot), inMainMenu: false };
    set(fresh);
    writeSlot(slot, extractSavePayload(get()));
  },

  saveToSlot: (slot) => {
    AudioManager.play('buy_upgrade', { vol: 0.75 });
    set({ activeSlot: slot });
    writeSlot(slot, extractSavePayload(get()));
  },

  loadFromSlot: (slot) => {
    const data = readSlot(slot);
    if (!data) return false;
    AudioManager.play('ui_switch', { vol: 0.8 });
    StainBus.clearAll();
    const base = createDefaultState(data.difficulty ?? 'dispatcher', slot);
    set({ ...base, ...data, activeSlot: slot, inMainMenu: false });
    return true;
  },

  deleteSlot: (slot) => {
    AudioManager.play('ui_error', { vol: 0.6 });
    removeSlot(slot);
  },

  exportSaveCode: () => {
    const payload = extractSavePayload(get());
    return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  },

  importSaveCode: (code) => {
    try {
      const json = decodeURIComponent(escape(atob(code.trim())));
      const parsed = JSON.parse(json) as Partial<SavedPayload>;
      if (typeof parsed.gratitude !== 'number') return false;
      const slot = get().activeSlot;
      const base = createDefaultState(parsed.difficulty ?? 'dispatcher', slot);
      StainBus.clearAll();
      set({ ...base, ...parsed, activeSlot: slot, inMainMenu: false });
      writeSlot(slot, extractSavePayload(get()));
      AudioManager.play('buy_upgrade', { vol: 0.85 });
      return true;
    } catch {
      AudioManager.play('ui_error', { vol: 0.8 });
      return false;
    }
  },

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    AudioManager.volume = next.masterVolume;
    AudioManager.muted = next.muted;
    saveSettings(next);
    set({ settings: next });
  },

  tick: (dt) => {
    const s = get();
    if (s.inMainMenu || s.pauseMenuOpen || s.endingPhase === 'bliss') return;

    const econ = calcEconomy(s);
    const blgDelta = econ.tps * dt;
    const now = Date.now();

    let nextClean = s.cleanliness;
    if (s.purchasedUpgrades.includes('desk_auto_wipe')) {
      nextClean = clamp(nextClean + 2.5 * dt, 0, 100);
    }

    if (s.pipeStage === 'leaking') {
      const leakEv = s.activeEvents.find((e) => e.type === 'pipe_leak');
      const visc = leakEv?.hiddenViscosity ?? 1;
      nextClean = clamp(nextClean - (1.8 + visc * 0.9) * dt, 5, 100);
      if (Math.random() < dt * (0.65 + visc * 0.45)) {
        StainBus.addStain(0.28 + Math.random() * 0.48, 0.35 + Math.random() * 0.48, 16 + visc * 8);
        if (Math.random() < 0.25) AudioManager.playRandom(['sludge_1', 'sludge_2'], 0.15, 0.3);
      }
      // На высокой вязкости капли могут повторно залипать клавиши
      if (visc >= 2 && Math.random() < dt * (visc === 3 ? 0.35 : 0.14)) {
        const idx = s.composerTypedIndex;
        const ch = s.composerTargetText[idx]?.toLowerCase();
        if (ch && /[а-яё ]/.test(ch) && !s.stickyKeys[ch]) {
          set({
            stickyKeys: {
              ...s.stickyKeys,
              [ch]: { char: ch, hitsRemaining: visc === 3 ? 4 : 2, maxHits: visc === 3 ? 4 : 2 },
            },
          });
        }
      }
    }

    if (s.pipeStage === 'golden' && Math.random() < dt * 1.4) {
      StainBus.addStain(0.26 + Math.random() * 0.46, 0.2 + Math.random() * 0.55, 22, true);
    }

    // Таймер письма -> приезд живого работника
    let mailUpdates: Partial<GameStoreState> = {};
    if (s.mailSendingTimerSec > 0) {
      const nextT = s.mailSendingTimerSec - dt;
      if (nextT <= 0) {
        AudioManager.play('mail_notify', { vol: 0.85 });
        const arriveLine = s.passportRevealed
          ? 'Вызывали, шаровер?! Иду со стремянкой! АХАХА!'
          : 'Так, заявку из Алматы принял! Иду к трубе, щас проверим по уровню Краемер-М1...';
        mailUpdates = {
          mailSendingTimerSec: 0,
          pipeStage: 'waiting_worker',
          workerPhase: 'arriving',
          workerPhaseTimer: 4.2,
          workerX: 98,
          workerY: 72,
          workerFacingLeft: true,
          workerSubTask: 'Иду к пробоине...',
          workerRepairProgress: 0,
          workerForgotAlready: false,
          workerPhrase: arriveLine,
          currentDialogue: {
            id: `arrive_${Date.now()}`,
            speaker: s.passportRevealed ? WORKER_IDENTITY.realName : WORKER_IDENTITY.coverName,
            mood: s.passportRevealed ? 'evil' : 'normal',
            text: arriveLine,
            durationSec: 6.2,
          },
          dialogueTimer: 6.2,
        };
      } else {
        mailUpdates = { mailSendingTimerSec: nextT };
      }
    }

    // Движение работника и сюжетная кампания
    const workerUpdates = advanceWorkerTick(s, dt) ?? {};
    const storyUpdates = checkStoryProgression(s) ?? {};

    // Таймер читаемых субтитров внизу экрана
    let dlgPatch: Partial<GameStoreState> = {};
    if (s.currentDialogue) {
      const nextDlgT = s.dialogueTimer - dt;
      if (nextDlgT <= 0) {
        const [next, ...rest] = s.dialogueQueue;
        dlgPatch = {
          currentDialogue: next ?? null,
          dialogueQueue: rest,
          dialogueTimer: next?.durationSec ?? 0,
        };
      } else {
        dlgPatch = { dialogueTimer: nextDlgT };
      }
    }

    // Таймер активных событий
    let expiredEvents: string[] = [];
    const remainingEvents = s.activeEvents.filter((ev) => {
      if (ev.type === 'pipe_leak' && s.pipeStage === 'waiting_worker') return true;
      const elapsed = (now - ev.startedAt) / 1000;
      if (elapsed >= ev.durationSec) {
        expiredEvents.push(ev.type);
        return false;
      }
      return true;
    });

    let pipeStageReset: Partial<GameStoreState> = {};
    if (expiredEvents.includes('golden_surge')) {
      pipeStageReset.pipeStage = remainingEvents.some((e) => e.type === 'pipe_leak') ? 'leaking' : 'normal';
    }
    if (expiredEvents.includes('pipe_leak')) {
      pipeStageReset.pipeStage = 'normal';
      pipeStageReset.pipePressure = 68;
      pipeStageReset.stickyKeys = {};
    }
    if (expiredEvents.includes('vpn_drop')) {
      pipeStageReset.vpnOnline = true;
    }

    // Авто-прогресс мини-игры унитаза
    let nextToilet = s.toilet;
    let nextFridge = s.fridgeFill;
    if (s.toilet.autoPoopPerSec > 0) {
      nextToilet = {
        ...s.toilet,
        poopPoints: s.toilet.poopPoints + s.toilet.autoPoopPerSec * dt,
      };
      nextFridge = clamp(s.fridgeFill + s.toilet.autoPoopPerSec * 0.15 * dt, 0, 100);
    }

    // Бой с боссом: урон от TPS + победа
    let bossPatch: Partial<GameStoreState> = {};
    if (s.bossActive) {
      const boss = BOSSES[s.activeBossIndex];
      const nextHp = Math.max(0, s.bossHp - blgDelta);
      if (nextHp <= 0 && boss) {
        if (boss.id === 'boss_architect') {
          AudioManager.play('bliss_fanfare', { vol: 0.9 });
          setTimeout(() => AudioManager.play('bliss_applause', { vol: 0.8 }), 450);
          bossPatch = {
            bossActive: false,
            bossHp: 0,
            endingPhase: 'bliss',
            activeEvents: [],
            pipeStage: 'normal',
          };
        } else {
          AudioManager.play('buy_upgrade', { vol: 0.9 });
          bossPatch = {
            bossActive: false,
            activeBossIndex: Math.min(BOSSES.length - 1, s.activeBossIndex + 1),
            bossHp: BOSSES[Math.min(BOSSES.length - 1, s.activeBossIndex + 1)].maxHp,
            gratitude: s.gratitude + boss.maxHp * 0.4,
            lifetimeGratitude: s.lifetimeGratitude + boss.maxHp * 0.4,
          };
          s.addLog('boss', `БОСС ПОВЕРЖЕН: ${boss.name}! Магистраль открыта дальше!`);
        }
      } else {
        let nextPhase = s.bossPhase;
        if (boss?.isArchitect) {
          const ratio = nextHp / boss.maxHp;
          if (ratio < 0.66 && s.bossPhase === 1) {
            nextPhase = 2;
            AudioManager.play('evil_laugh', { vol: 0.9 });
            get().enqueueDialogue(
              boss.name,
              'evil',
              'ФАЗА 2 — СНиП-666! Попробуй покликать, когда твоя кнопка перекошена от стоячей волны! АХАХА!',
              6.5
            );
            get().spawnEventManually('button_jam');
          } else if (ratio < 0.33 && s.bossPhase === 2) {
            nextPhase = 3;
            AudioManager.play('evil_laugh', { vol: 0.95 });
            get().enqueueDialogue(
              boss.name,
              'evil',
              'ФАЗА 3 — КРАХ МАГИСТРАЛИ! Врубаю 140 атмосфер прямо на твой ноутбук, глобофил! БУГАГА!',
              6.5
            );
            get().spawnEventManually('pipe_leak');
          }
        }
        bossPatch = {
          bossHp: nextHp,
          bossPhase: nextPhase,
          bossTaunt:
            Math.random() < dt * 0.16 && boss?.taunts.length
              ? boss.taunts[Math.floor(Math.random() * boss.taunts.length)]
              : s.bossTaunt,
          bossShieldActive: boss?.mechanic === 'shield' ? Math.floor(now / 7000) % 2 === 1 : false,
        };
      }
    }

    // Физика давления и целостности шва с учётом выбранной сложности
    const diff = DIFFICULTY_PROFILES[s.difficulty];
    const hasClamps = s.purchasedUpgrades.includes('desk_titanium_clamps');
    const hasHydro = remainingEvents.some((e) => e.type === 'hydro_hammer');
    let nextPressure = s.pipePressure;
    let nextIntegrity = s.pipeIntegrity;
    let triggerRealLeak: GameStoreState['lastLeakCause'] | null = null;

    if (s.pipeStage === 'normal') {
      const deptLoad = Math.min(18, Object.values(s.deptCounts).reduce((a, b) => a + b, 0) * 0.25);
      const targetP = 56 + deptLoad * diff.pressureRateMult + (hasHydro ? 52 : 0) + (s.fridgeFill >= 98 ? 38 : 0);
      nextPressure = clamp(nextPressure + (targetP - nextPressure) * dt * 0.14, 48, 155);

      if (nextPressure > 105) {
        const wearRate = ((nextPressure - 100) / 14) * diff.wearRateMult * (hasClamps ? 0.55 : 1);
        nextIntegrity = Math.max(0, nextIntegrity - wearRate * dt);
        if (nextIntegrity <= 0) {
          triggerRealLeak = hasHydro ? 'thromb' : s.fridgeFill >= 98 ? 'fridge' : 'pressure';
        }
      } else {
        nextIntegrity = Math.min(100, nextIntegrity + 1.8 * dt);
      }
    }

    if (expiredEvents.includes('hydro_hammer') && s.pipeStage === 'normal') {
      triggerRealLeak = 'thromb';
    }

    const shouldJamButton = s.buttonWear >= 100 && !remainingEvents.some((e) => e.type === 'button_jam');

    let nextCd = s.eventCooldownSec - dt;
    let triggerSpawn = false;
    if (nextCd <= 0 && s.lifetimeGratitude >= 250 && remainingEvents.length < (s.act === 2 ? 2 : 1)) {
      triggerSpawn = true;
      nextCd = ((hasClamps ? 88 : 68) + Math.random() * 28) * diff.eventCdMult;
    }

    const nextFridgeBoost = Math.max(0, s.fridgeBoostSec - dt);

    tpsSampleTimer += dt;
    let nextHistory = s.tpsHistory;
    let nextBreakdown = s.gratitudeBreakdown;
    if (tpsSampleTimer >= 1) {
      tpsSampleTimer = 0;
      nextHistory = [...s.tpsHistory.slice(1), Math.round(econ.tps)];
      if (econ.tps >= 0.4) {
        const autoType = pickGratitudeTypeForGain(econ.tps);
        nextBreakdown = {
          ...s.gratitudeBreakdown,
          [autoType.id]: (s.gratitudeBreakdown[autoType.id] ?? 0) + 1,
        };
      }
    }

    // Остывание комбо-шкалы и проверка достижений
    const nextComboGauge = Math.max(0, s.comboGauge - 12 * dt);
    let achPatch: Partial<GameStoreState> = {};
    for (const ach of ACHIEVEMENTS) {
      if (!s.unlockedAchievements.includes(ach.id) && ach.check(s)) {
        AudioManager.play('buy_upgrade', { vol: 0.85 });
        achPatch = {
          unlockedAchievements: [...s.unlockedAchievements, ach.id],
          recentAchievement: { id: ach.id, title: ach.title, icon: ach.icon },
        };
        setTimeout(() => {
          set((prev) => (prev.recentAchievement?.id === ach.id ? { recentAchievement: null } : {}));
        }, 4200);
        break;
      }
    }

    set({
      gratitude: s.gratitude + blgDelta,
      lifetimeGratitude: s.lifetimeGratitude + blgDelta,
      ndsGratitude: s.act === 2 ? s.ndsGratitude + blgDelta * 0.15 : s.ndsGratitude,
      gratitudeBreakdown: nextBreakdown,
      cleanliness: nextClean,
      pipePressure: nextPressure,
      pipeIntegrity: nextIntegrity,
      fridgeBoostSec: nextFridgeBoost,
      comboGauge: nextComboGauge,
      activeEvents: remainingEvents,
      eventCooldownSec: nextCd,
      tpsHistory: nextHistory,
      toilet: nextToilet,
      fridgeFill: nextFridge,
      ...pipeStageReset,
      ...dlgPatch,
      ...mailUpdates,
      ...workerUpdates,
      ...storyUpdates,
      ...bossPatch,
      ...achPatch,
    });

    if (triggerRealLeak) {
      set({ lastLeakCause: triggerRealLeak });
      get().spawnEventManually('pipe_leak');
    } else if (shouldJamButton) {
      set({ buttonWear: 0 });
      get().spawnEventManually('button_jam');
    } else if (triggerSpawn) {
      get().spawnEventManually();
    }

    autoSaveTimer += dt;
    if (autoSaveTimer >= 3.5) {
      autoSaveTimer = 0;
      const cur = get();
      writeSlot(cur.activeSlot, extractSavePayload(cur));
    }
  },
}));
