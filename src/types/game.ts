// language: TypeScript, file: src/types/game.ts, target: Web (React 19 + Vite)

export type DifficultyId = 'intern' | 'dispatcher' | 'apocalypse';

export interface GameSettings {
  masterVolume: number; // 0..1
  muted: boolean;
  screenShakeEnabled: boolean;
}

export interface SaveSlotSummary {
  slot: 1 | 2 | 3;
  exists: boolean;
  savedAt?: string;
  chapter?: number;
  act?: 1 | 2;
  gratitude?: number;
  difficulty?: DifficultyId;
}

export type ToolId =
  | 'hand'
  | 'rag'
  | 'wd40'
  | 'wrench'
  | 'screwdriver'
  | 'plunger'
  | 'tape'
  | 'kraemer';

export type EventType =
  | 'pipe_leak'
  | 'button_jam'
  | 'hydro_hammer'
  | 'vpn_drop'
  | 'panel_overheat'
  | 'audit_sla'
  | 'mail_ddos'
  | 'current_leak'
  | 'golden_surge';

export type PipeStage =
  | 'normal'
  | 'leaking'        // Труба провисла и течёт; нужно отправить письмо на ноуте
  | 'waiting_worker' // Письмо отправлено; едет/чинит работник
  | 'golden';        // Золотой выброс

export type WorkerPhase =
  | 'absent'
  | 'arriving'
  | 'inspecting'
  | 'forgot_item'
  | 'placing_ladder'
  | 'climbing'
  | 'repairing'
  | 'descending'
  | 'revealing_passport'
  | 'leaving';

export interface DialogueEntry {
  id: string;
  speaker: string;
  mood: 'normal' | 'sly' | 'evil' | 'dispatcher';
  text: string;
  durationSec: number;
}

export type LaptopAppId = 'desktop' | 'mail' | 'toilet' | 'vpn' | 'kromopedia';

export interface DepartmentDef {
  id: string;
  name: string;
  subtitle: string;
  baseCost: number;
  costGrowth: number;
  baseTps: number;
  icon: string;
  act?: 1 | 2;
  kromoNote?: string;
}

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  flavor: string;
  cost: number;
  currency?: 'blg' | 'nds' | 'gaskets';
  category: 'click' | 'dept' | 'desk' | 'kromo' | 'act2';
  unlockAtTotal?: number;
  deptId?: string;
  multiplier?: number;
  clickFlat?: number;
  clickPercentOfTps?: number;
  synergyFromDept?: string;
  synergyBonusPerUnit?: number;
  deskEffect?:
    | 'laptop_film'
    | 'auto_wipe'
    | 'titanium_clamps'
    | 'fast_mail'
    | 'address_hint'
    | 'kraemer_calibration'
    | 'fridge_compressor';
}

export interface RecipientDef {
  id: string;
  email: string;
  name: string;
  role: string;
  handlesCodes: string[];
}

export interface LetterTemplate {
  id: number;
  category: 'leak' | 'boss_report' | 'kromo' | 'panic';
  text: string;
}

export interface BossDef {
  id: string;
  name: string;
  title: string;
  act: 1 | 2;
  maxHp: number;
  unlockTotalBlg: number;
  description: string;
  taunts: string[];
  mechanic: 'jammer' | 'pressure' | 'scrum_mail' | 'shield' | 'architect_3phase' | 'architect_mk2';
  rewardMultiplier: number;
  isArchitect?: boolean;
}

export interface ActiveEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  startedAt: number;
  durationSec: number;
  /** Скрытый параметр вязкости/сложности (1..3) — никогда не выводится в UI */
  hiddenViscosity: 1 | 2 | 3;
  errorCode: string;
  expectedRecipientId: string;
  progress: number;
  maxProgress: number;
  /** Пошаговый ремонт кнопки: 0=открутить болты, 1=WD40, 2=ключ */
  repairSubStep: number;
  /** Штампы аудита или спам-письма */
  subTargetsRemaining: number;
}

export interface StickyKeyState {
  char: string;
  hitsRemaining: number;
  maxHits: number;
}

export interface MailMessage {
  id: string;
  from: string;
  subject: string;
  body: string;
  timestamp: string;
  isSpam?: boolean;
  read: boolean;
  type: 'inbox' | 'bounce' | 'dispatch' | 'twist';
}

export interface LogEntry {
  id: string;
  time: string;
  level: 'info' | 'warn' | 'crit' | 'kromo' | 'boss';
  text: string;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  subLabel?: string;
  color: string;
}
