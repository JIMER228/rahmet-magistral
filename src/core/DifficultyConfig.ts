// language: TypeScript, file: src/core/DifficultyConfig.ts, target: Web (React 19 + Vite)
import { DifficultyId } from '../types/game';

export interface DifficultyProfile {
  id: DifficultyId;
  name: string;
  tagline: string;
  description: string;
  badgeColor: string;
  incomeMult: number;
  pressureRateMult: number;
  wearRateMult: number;
  bossHpMult: number;
  eventCdMult: number;
  viscosityBias: -1 | 0 | 1;
}

export const DIFFICULTY_PROFILES: Record<DifficultyId, DifficultyProfile> = {
  intern: {
    id: 'intern',
    name: 'Стажёр ЖЭК-14',
    tagline: 'Спокойный сюжетный темп',
    description: 'Доход +25%, давление и износ растут на 35% медленнее, мягкие поломки. Идеально для прохождения сюжета.',
    badgeColor: 'text-emerald-300 border-emerald-500/60 bg-emerald-950/50',
    incomeMult: 1.25,
    pressureRateMult: 0.65,
    wearRateMult: 0.65,
    bossHpMult: 0.8,
    eventCdMult: 1.35,
    viscosityBias: -1,
  },
  dispatcher: {
    id: 'dispatcher',
    name: 'Старший Диспетчер',
    tagline: 'Каноничный баланс Самара → Алматы',
    description: 'Стандартная физика давления, честный износ пульта, полноценные фазы Архитектора-Экстремиста.',
    badgeColor: 'text-amber-300 border-amber-500/60 bg-amber-950/50',
    incomeMult: 1.0,
    pressureRateMult: 1.0,
    wearRateMult: 1.0,
    bossHpMult: 1.0,
    eventCdMult: 1.0,
    viscosityBias: 0,
  },
  apocalypse: {
    id: 'apocalypse',
    name: 'Кромо-Апокалипсис 9.81',
    tagline: 'Хардкор на 150 АТМ',
    description: 'Давление и износ +40%, боссы жирнее на 40%, жёсткие аварии и залипание. Для закалённых операторов.',
    badgeColor: 'text-red-300 border-red-500/70 bg-red-950/60',
    incomeMult: 0.9,
    pressureRateMult: 1.4,
    wearRateMult: 1.4,
    bossHpMult: 1.4,
    eventCdMult: 0.78,
    viscosityBias: 1,
  },
};
