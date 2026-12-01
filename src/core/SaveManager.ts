// language: TypeScript, file: src/core/SaveManager.ts, target: Web (React 19 + Vite)
import { DifficultyId, GameSettings, SaveSlotSummary } from '../types/game';

const SLOT_PREFIX = 'dermo_potok_slot_';
const SETTINGS_KEY = 'dermo_potok_settings_v1';
const LEGACY_KEY = 'dermo_potok_save_v1';

export interface SavedPayload {
  savedAt: string;
  difficulty: DifficultyId;
  act: 1 | 2;
  gratitude: number;
  lifetimeGratitude: number;
  ndsGratitude: number;
  goldenGaskets: number;
  gratitudeBreakdown?: Record<string, number>;
  deptCounts: Record<string, number>;
  purchasedUpgrades: string[];
  workerVisits: number;
  passportRevealed: boolean;
  storyChapter: number;
  cluesFound: string[];
  unlockedAchievements: string[];
  screenCracked: boolean;
  activeBossIndex: number;
  toilet: {
    poopPoints: number;
    poopPerClick: number;
    autoPoopPerSec: number;
    totalFlushedToFridge: number;
    dreamCounter: number;
    upgradesBought: string[];
  };
  fridgeFill: number;
  fridgeOpenCount: number;
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.65,
  muted: false,
  screenShakeEnabled: true,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function migrateLegacySaveIfNeeded(): void {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy && !localStorage.getItem(`${SLOT_PREFIX}1`)) {
      const parsed = JSON.parse(legacy);
      const migrated: Partial<SavedPayload> = {
        ...parsed,
        difficulty: 'dispatcher',
        savedAt: new Date().toLocaleString('ru-RU'),
      };
      localStorage.setItem(`${SLOT_PREFIX}1`, JSON.stringify(migrated));
    }
  } catch {
    // ignore
  }
}

export function writeSlot(slot: 1 | 2 | 3, data: SavedPayload): void {
  try {
    localStorage.setItem(`${SLOT_PREFIX}${slot}`, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function readSlot(slot: 1 | 2 | 3): Partial<SavedPayload> | null {
  try {
    const raw = localStorage.getItem(`${SLOT_PREFIX}${slot}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed ? parsed : null;
  } catch {
    return null;
  }
}

export function removeSlot(slot: 1 | 2 | 3): void {
  localStorage.removeItem(`${SLOT_PREFIX}${slot}`);
}

export function listSlotSummaries(): SaveSlotSummary[] {
  migrateLegacySaveIfNeeded();
  return ([1, 2, 3] as const).map((slot) => {
    const data = readSlot(slot);
    if (!data) return { slot, exists: false };
    return {
      slot,
      exists: true,
      savedAt: data.savedAt ?? 'Автосохранение',
      chapter: data.storyChapter ?? 1,
      act: data.act ?? 1,
      gratitude: data.gratitude ?? 0,
      difficulty: data.difficulty ?? 'dispatcher',
    };
  });
}
