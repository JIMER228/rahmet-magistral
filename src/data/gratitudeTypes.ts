// language: TypeScript, file: src/data/gratitudeTypes.ts, target: Web (React 19 + Vite)

export interface GratitudeTypeDef {
  id: string;
  code: string;
  name: string;
  shortTag: string;
  grade: string;
  minPower: number;
}

export const GRATITUDE_TYPES: GratitudeTypeDef[] = [
  {
    id: 'gr_verbal',
    code: 'Ф-01/УСТ',
    name: 'Устный «Рахмет» в форточку',
    shortTag: 'УСТНЫЙ РАХМЕТ',
    grade: 'I категория',
    minPower: 0,
  },
  {
    id: 'gr_nod',
    code: 'Ф-02/КИВ',
    name: 'Уважительный кивок на Северо-Запад',
    shortTag: 'КИВОК НА ВОЛГУ',
    grade: 'I категория',
    minPower: 3,
  },
  {
    id: 'gr_book',
    code: 'Ф-03/ЖЭК',
    name: 'Запись в Книге отзывов ЖЭК-14',
    shortTag: 'ЗАПИСЬ В ЖЭК-14',
    grade: 'II категория',
    minPower: 12,
  },
  {
    id: 'gr_charter',
    code: 'Ф-04/ГРМ',
    name: 'Почётная грамота с тиснением',
    shortTag: 'ПОЧЁТНАЯ ГРАМОТА',
    grade: 'II категория',
    minPower: 45,
  },
  {
    id: 'gr_telegram',
    code: 'Ф-05/МЛН',
    name: 'Правительственная телеграмма «Молния»',
    shortTag: 'ТЕЛЕГРАММА МОЛНИЯ',
    grade: 'III категория',
    minPower: 180,
  },
  {
    id: 'gr_notary_bow',
    code: 'Ф-06/НОТ',
    name: 'Нотариально заверенный Земной Поклон',
    shortTag: 'ЗАВЕРЕННЫЙ ПОКЛОН',
    grade: 'III категория',
    minPower: 800,
  },
  {
    id: 'gr_toast',
    code: 'Ф-07/ТСТ',
    name: 'Стоячий благодарственный тост (3 мин)',
    shortTag: 'СТОЯЧИЙ ТОСТ',
    grade: 'IV категория',
    minPower: 4_500,
  },
  {
    id: 'gr_voice',
    code: 'Ф-08/ГЛС',
    name: 'Слезливое голосовое в Самару',
    shortTag: 'ГОЛОСОВОЙ ОТЧЁТ',
    grade: 'IV категория',
    minPower: 25_000,
  },
  {
    id: 'gr_iso_cert',
    code: 'Ф-09/ISO',
    name: 'Золотой акт признательности ISO-9001',
    shortTag: 'АКТ ISO-9001',
    grade: 'Высшая',
    minPower: 150_000,
  },
  {
    id: 'gr_kromo_psalm',
    code: 'Ф-10/КРМ',
    name: 'Кромо-резонансный гимн 9,80665 Гц',
    shortTag: 'ГИМН 9.81 ГЦ',
    grade: 'Особая ДСП',
    minPower: 1_200_000,
  },
  {
    id: 'gr_dip_note',
    code: 'Ф-11/МИД',
    name: 'Дипломатическая нота восхищения напором',
    shortTag: 'ДИП. НОТА МИД',
    grade: 'Гос. важность',
    minPower: 15_000_000,
  },
  {
    id: 'gr_icbm_bow',
    code: 'Ф-12/СКР',
    name: 'Стратегический сверхзвуковой Мега-Поклон',
    shortTag: 'СВЕРХЗВУК-ПОКЛОН',
    grade: 'Чрезвычайная',
    minPower: 250_000_000,
  },
];

export function pickGratitudeTypeForGain(gain: number, isCrit = false, isUlt = false): GratitudeTypeDef {
  if (isUlt) return GRATITUDE_TYPES[GRATITUDE_TYPES.length - 1];
  const eligible = GRATITUDE_TYPES.filter((g) => gain >= g.minPower);
  if (eligible.length === 0) return GRATITUDE_TYPES[0];
  if (isCrit) return eligible[eligible.length - 1];
  const topSlice = eligible.slice(-3);
  return topSlice[Math.floor(Math.random() * topSlice.length)];
}
