// language: TypeScript, file: src/core/EventDirector.ts, target: Web (React 19 + Vite)
import { EVENTS_CATALOG, EventTemplate } from '../data/eventsCatalog';
import { pickRandomLetter } from '../data/letters200';
import { ActiveEvent, EventType } from '../types/game';

/**
 * Вычисляет скрытую вязкость (1..3) в зависимости от прогресса/акта/босса.
 * Нигде не пишется игроку: ощущается только через число залипших клавиш и плотность грязи.
 */
export function computeHiddenViscosity(lifetimeBlg: number, act: 1 | 2, bossActive: boolean): 1 | 2 | 3 {
  if (act === 2 || bossActive || lifetimeBlg >= 5_000_000) {
    return Math.random() < 0.65 ? 3 : 2;
  }
  if (lifetimeBlg >= 8_000) {
    return Math.random() < 0.6 ? 2 : Math.random() < 0.25 ? 3 : 1;
  }
  return Math.random() < 0.78 ? 1 : 2;
}

export function pickEventTemplate(
  lifetimeBlg: number,
  activeTypes: Set<EventType>,
  forcedType?: EventType
): EventTemplate | null {
  const pool = EVENTS_CATALOG.filter((e) => {
    if (forcedType) return e.type === forcedType;
    // Прорыв трубы и клин кнопки больше не падают «по приколу» — они следствие давления, тромба и износа!
    if (e.type === 'pipe_leak' || e.type === 'button_jam') return false;
    return lifetimeBlg >= e.minTotalBlg && !activeTypes.has(e.type);
  });
  if (pool.length === 0) return null;

  const totalWeight = pool.reduce((acc, e) => acc + e.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of pool) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return pool[0];
}

export function createActiveEvent(
  tpl: EventTemplate,
  hiddenViscosity: 1 | 2 | 3
): ActiveEvent {
  return {
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: tpl.type,
    title: tpl.title,
    description: tpl.description,
    startedAt: Date.now(),
    durationSec: tpl.durationSec,
    hiddenViscosity,
    errorCode: tpl.errorCode,
    expectedRecipientId: tpl.expectedRecipientId,
    progress: 0,
    maxProgress: tpl.type === 'hydro_hammer' ? 6 : tpl.type === 'audit_sla' ? 5 : 1,
    repairSubStep: 0,
    subTargetsRemaining: tpl.type === 'audit_sla' ? 5 : tpl.type === 'mail_ddos' ? 6 : 0,
  };
}

export function getLetterForEvent(tpl: EventTemplate): string {
  if (tpl.type === 'pipe_leak') {
    const roll = Math.random();
    if (roll < 0.35) return pickRandomLetter('kromo').text;
    if (roll < 0.65) return pickRandomLetter('panic').text;
    return pickRandomLetter('leak').text;
  }
  return pickRandomLetter('boss_report').text;
}
