// language: TypeScript, file: src/core/EconomyCalculator.ts, target: Web (React 19 + Vite)
import { DEPARTMENTS } from '../data/departments';
import { UPGRADES } from '../data/upgrades';
import { ActiveEvent, DepartmentDef, DifficultyId } from '../types/game';
import { DIFFICULTY_PROFILES } from './DifficultyConfig';

export interface EconomyInput {
  difficulty?: DifficultyId;
  deptCounts: Record<string, number>;
  purchasedUpgrades: string[];
  cleanliness: number;
  goldenGaskets: number;
  fridgeFill: number;
  fridgeOpenCount?: number;
  fridgeBoostSec?: number;
  comboGauge?: number;
  unlockedAchievements?: string[];
  activeEvents: ActiveEvent[];
  act: 1 | 2;
  bossShieldActive: boolean;
}

export interface EconomySnapshot {
  tps: number;
  clickPower: number;
  comboMultiplier: number;
  dirtPenalty: number;
  fridgeMultiplier: number;
  globalMultiplier: number;
}

export function getComboMultiplier(gauge: number): number {
  if (gauge >= 95) return 6;
  if (gauge >= 80) return 4;
  if (gauge >= 55) return 2.5;
  if (gauge >= 25) return 1.5;
  return 1;
}

export function getDeptCost(dept: DepartmentDef, owned: number): number {
  return Math.floor(dept.baseCost * Math.pow(dept.costGrowth, owned));
}

export function calcPendingGaskets(lifetimeBlg: number, currentGaskets: number): number {
  const totalEarned = Math.floor(Math.cbrt(lifetimeBlg / 15_000_000));
  return Math.max(0, totalEarned - currentGaskets);
}

export function calcEconomy(input: EconomyInput): EconomySnapshot {
  const ownedSet = new Set(input.purchasedUpgrades);
  let globalMult = 1 + input.goldenGaskets * 0.25;
  let clickMult = 1;
  let clickFlat = 1;
  let clickFromTps = 0;

  const deptMults: Record<string, number> = {};
  for (const upg of UPGRADES) {
    if (!ownedSet.has(upg.id)) continue;
    if (upg.category === 'dept' && upg.deptId && upg.multiplier) {
      deptMults[upg.deptId] = (deptMults[upg.deptId] ?? 1) * upg.multiplier;
    } else if (upg.category === 'click') {
      if (upg.clickFlat) clickFlat += upg.clickFlat;
      if (upg.multiplier) clickMult *= upg.multiplier;
      if (upg.clickPercentOfTps) clickFromTps += upg.clickPercentOfTps;
    } else if ((upg.category === 'kromo' || upg.category === 'act2' || upg.category === 'desk') && upg.multiplier) {
      if (upg.id === 'gasket_golden_wrench') {
        clickMult *= upg.multiplier;
      } else {
        globalMult *= upg.multiplier;
      }
      if (upg.clickFlat) clickFlat += upg.clickFlat;
    }
  }

  let baseTps = 0;
  for (const d of DEPARTMENTS) {
    const count = input.deptCounts[d.id] ?? 0;
    if (count > 0) {
      baseTps += count * d.baseTps * (deptMults[d.id] ?? 1);
    }
  }

  const hasCompressor = ownedSet.has('desk_fridge_compressor');
  const fridgeActiveBoost = (input.fridgeBoostSec ?? 0) > 0 ? (hasCompressor ? 2.6 : 2.0) : 1;
  const fridgeBonus =
    (1 + (input.fridgeFill / 100) * (hasCompressor ? 0.55 : 0.25) + (input.fridgeOpenCount ?? 0) * 0.04) *
    fridgeActiveBoost;
  const dirtPenalty = 0.35 + 0.65 * (input.cleanliness / 100);

  let eventTpsMult = 1;
  let eventClickMult = 1;
  for (const ev of input.activeEvents) {
    if (ev.type === 'golden_surge') {
      eventTpsMult *= 4;
      eventClickMult *= 8;
    }
    if (ev.type === 'pipe_leak') eventTpsMult *= 0.68;
    if (ev.type === 'panel_overheat') eventTpsMult *= 0.5;
    if (ev.type === 'button_jam') eventClickMult *= 0;
    if (ev.type === 'audit_sla') eventTpsMult *= 0.6;
  }
  if (input.bossShieldActive) eventClickMult *= 0.45;
  if (input.act === 2) globalMult *= 1.5;

  const achBonus = 1 + (input.unlockedAchievements?.length ?? 0) * 0.05;
  const diffMult = DIFFICULTY_PROFILES[input.difficulty ?? 'dispatcher'].incomeMult;
  const comboMultiplier = getComboMultiplier(input.comboGauge ?? 0);
  const tps = baseTps * globalMult * achBonus * diffMult * fridgeBonus * dirtPenalty * eventTpsMult;
  const rawClick = (clickFlat + tps * clickFromTps) * clickMult * globalMult * achBonus * diffMult * comboMultiplier * dirtPenalty * eventClickMult;
  return {
    tps,
    clickPower: Math.max(eventClickMult === 0 ? 0 : 1, rawClick),
    comboMultiplier,
    dirtPenalty,
    fridgeMultiplier: fridgeBonus,
    globalMultiplier: globalMult * achBonus,
  };
}
