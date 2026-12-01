// language: TypeScript, file: src/systems/MonkeytypeHelper.ts, target: Web (React 19 + Vite)
import { StickyKeyState } from '../types/game';

const EN_TO_RU: Record<string, string> = {
  q:'й', w:'ц', e:'у', r:'к', t:'е', y:'н', u:'г', i:'ш', o:'щ', p:'з', '[':'х', ']':'ъ',
  a:'ф', s:'ы', d:'в', f:'а', g:'п', h:'р', j:'о', k:'л', l:'д', ';':'ж', "'":'э',
  z:'я', x:'ч', c:'с', v:'м', b:'и', n:'т', m:'ь', ',':'б', '.':'ю', '`':'ё',
};

export function isEnglishLayoutChar(ch: string): boolean {
  return /^[a-zA-Z\[\];'`]$/.test(ch);
}

export function mapQwertyHint(ch: string): string | null {
  return EN_TO_RU[ch.toLowerCase()] ?? null;
}

/**
 * Создаёт карту залипших клавиш на основе скрытой вязкости ивента (1..3).
 * Сложность никогда не раскрывается игроку текстом.
 */
export function buildStickyKeysForLetter(
  targetText: string,
  hiddenViscosity: 1 | 2 | 3,
  hasProtectiveFilm: boolean
): Record<string, StickyKeyState> {
  const uniqueChars = Array.from(
    new Set(
      targetText
        .toLowerCase()
        .split('')
        .filter((c) => /[а-яё ]/.test(c))
    )
  );
  if (uniqueChars.length === 0) return {};

  const baseCount = hiddenViscosity === 1 ? 2 : hiddenViscosity === 2 ? 5 : 9;
  const count = Math.max(1, Math.min(uniqueChars.length, hasProtectiveFilm ? Math.ceil(baseCount * 0.55) : baseCount));
  const maxHits = hiddenViscosity === 1 ? 2 : hiddenViscosity === 2 ? 3 : 5;

  const shuffled = [...uniqueChars].sort(() => Math.random() - 0.5).slice(0, count);
  const result: Record<string, StickyKeyState> = {};
  for (const ch of shuffled) {
    const hits = hasProtectiveFilm ? Math.max(1, maxHits - 1) : maxHits;
    result[ch] = { char: ch, hitsRemaining: hits, maxHits: hits };
  }
  return result;
}

export const RU_KEYBOARD_ROWS: string[][] = [
  ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х', 'ъ'],
  ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
  ['я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', '.', ',', '-'],
  [' '],
];
