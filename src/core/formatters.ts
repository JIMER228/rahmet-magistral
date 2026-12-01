// language: TypeScript, file: src/core/formatters.ts, target: Web (React 19 + Vite)

const SUFFIXES = ['', ' тыс', ' млн', ' млрд', ' трлн', ' квдр', ' квнт', ' скст'];

export function formatNum(val: number, decimals = 1): string {
  if (!Number.isFinite(val)) return '∞';
  if (Math.abs(val) < 1000) {
    return val < 10 && val % 1 !== 0 ? val.toFixed(1) : Math.floor(val).toLocaleString('ru-RU');
  }
  const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(Math.abs(val)) / 3));
  const scaled = val / Math.pow(10, tier * 3);
  return `${scaled.toFixed(decimals)}${SUFFIXES[tier]}`;
}

export function formatTimeNow(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
