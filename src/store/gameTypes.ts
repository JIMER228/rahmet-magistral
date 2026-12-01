// language: TypeScript, file: src/store/gameTypes.ts, target: Web (React 19 + Vite)
import {
  ActiveEvent,
  DialogueEntry,
  DifficultyId,
  FloatingText,
  GameSettings,
  LaptopAppId,
  LogEntry,
  MailMessage,
  PipeStage,
  StickyKeyState,
  ToolId,
  WorkerPhase,
} from '../types/game';

export interface ToiletMiniGameState {
  poopPoints: number;
  poopPerClick: number;
  autoPoopPerSec: number;
  totalFlushedToFridge: number;
  dreamCounter: number;
  upgradesBought: string[];
}

export interface GameStoreState {
  inMainMenu: boolean;
  pauseMenuOpen: boolean;
  difficulty: DifficultyId;
  activeSlot: 1 | 2 | 3;
  settings: GameSettings;

  act: 1 | 2;
  gratitude: number;
  lifetimeGratitude: number;
  ndsGratitude: number;
  goldenGaskets: number;
  gratitudeBreakdown: Record<string, number>;

  deptCounts: Record<string, number>;
  purchasedUpgrades: string[];
  tpsHistory: number[];

  cleanliness: number; // 0..100
  pipePressure: number; // 40..160
  pipeIntegrity: number; // 0..100 (при 0% -> честный прорыв трубы!)
  buttonWear: number; // 0..100 (при 100% -> честный клин кнопки!)
  lastLeakCause: 'pressure' | 'thromb' | 'boss' | 'fridge' | 'manual';
  fridgeBoostSec: number; // x2 TPS от слитого концентрата холодильника
  pipeStage: PipeStage;
  activeTool: ToolId;
  laptopOpen: boolean;
  laptopApp: LaptopAppId;
  vpnOnline: boolean;

  activeEvents: ActiveEvent[];
  eventCooldownSec: number;

  // Почта + Monkeytype
  inbox: MailMessage[];
  selectedRecipientId: string;
  composerTargetText: string;
  composerTypedIndex: number;
  composerErrors: number;
  composerStartedAt: number | null;
  stickyKeys: Record<string, StickyKeyState>;
  mailSendingTimerSec: number;
  lastLayoutWarning: string | null;

  // Рабочий-человечек на экране (Виталий Аркадьевич -> Архитектор-Экстремист)
  workerPhase: WorkerPhase;
  workerPhaseTimer: number;
  workerX: number; // % 0..100
  workerY: number; // % 0..100
  workerPhrase: string;
  workerSubTask: string;
  workerRepairProgress: number; // 0..100
  workerFacingLeft: boolean;
  workerVisits: number;
  workerForgotAlready: boolean;
  passportRevealed: boolean;
  passportModalOpen: boolean;

  // Сюжетная кампания и читаемые субтитры
  storyChapter: number;
  cluesFound: string[];
  dialogueQueue: DialogueEntry[];
  currentDialogue: DialogueEntry | null;
  dialogueTimer: number;

  // Боссы и концовка
  activeBossIndex: number;
  bossHp: number;
  bossPhase: 1 | 2 | 3;
  bossActive: boolean;
  bossShieldActive: boolean;
  endingPhase: 'none' | 'bliss' | 'shatter';
  screenCracked: boolean;
  bossTaunt: string;

  // Комбо, Ульта, Скриншейк, Ачивки и Интерактивный лючок ремонта кнопки
  comboGauge: number; // 0..100
  ultCharge: number; // 0..100
  screenShakeUntil: number;
  unlockedAchievements: string[];
  recentAchievement: { id: string; title: string; icon: string } | null;
  buttonRepairOpen: boolean;
  repairScrews: boolean[]; // 4 винта крышки
  repairWd40: number; // 0..3 пшика
  repairNutTurns: number; // 0..3 оборота ключом

  // Мини-игра и Холодильник
  toilet: ToiletMiniGameState;
  fridgeFill: number; // 0..100
  fridgeOpenCount: number;
  fridgeModalOpen: boolean;

  // UI фидбек
  logs: LogEntry[];
  floatingTexts: FloatingText[];
  activeTab: 'production' | 'campaign' | 'summary';
  debugUnlocked: boolean;

  // Actions
  tick: (dt: number) => void;
  clickMainButton: (clientX: number, clientY: number) => void;
  selectTool: (tool: ToolId) => void;
  setLaptopOpen: (open: boolean) => void;
  setLaptopApp: (app: LaptopAppId) => void;
  setActiveTab: (tab: 'production' | 'campaign' | 'summary') => void;
  releasePipeValve: () => void;
  enqueueDialogue: (speaker: string, mood: DialogueEntry['mood'], text: string, durationSec?: number) => void;
  dismissDialogue: () => void;
  triggerMegaUlt: () => void;
  setButtonRepairOpen: (open: boolean) => void;
  repairUnscrewBolt: (index: number) => void;
  repairSprayWd40: () => void;
  repairTurnNut: () => void;
  buyDept: (deptId: string, amount?: number) => void;
  buyUpgrade: (upgradeId: string) => void;
  wipeSpot: (xNorm: number, yNorm: number) => void;
  applyToolToButton: () => void;
  applyToolToPipe: () => void;
  applyToolToKeyboard: (char?: string) => void;
  setRecipient: (id: string) => void;
  typeMonkeyChar: (key: string, shiftKey?: boolean) => void;
  sendRepairEmail: () => void;
  markSpamCleared: (mailId: string) => void;
  markMailRead: (mailId: string) => void;
  reconnectVpn: () => void;
  stampAudit: () => void;
  clickGoldenDrop: (xNorm: number, yNorm: number) => void;
  clickToilet: () => void;
  flushToiletToFridge: () => void;
  buyToiletUpgrade: (id: string, cost: number, mode: 'click' | 'auto') => void;
  toggleFridgeModal: (open: boolean) => void;
  claimFridgeBonus: () => void;
  engageBoss: () => void;
  closePassportModal: () => void;
  triggerShatterTwist: () => void;
  doPrestige: () => void;
  spawnEventManually: (type?: ActiveEvent['type']) => void;
  addLog: (level: LogEntry['level'], text: string) => void;
  resetSave: () => void;
  setInMainMenu: (open: boolean) => void;
  setPauseMenuOpen: (open: boolean) => void;
  startNewGame: (difficulty: DifficultyId, slot: 1 | 2 | 3) => void;
  saveToSlot: (slot: 1 | 2 | 3) => void;
  loadFromSlot: (slot: 1 | 2 | 3) => boolean;
  deleteSlot: (slot: 1 | 2 | 3) => void;
  exportSaveCode: () => string;
  importSaveCode: (code: string) => boolean;
  updateSettings: (patch: Partial<GameSettings>) => void;
}
