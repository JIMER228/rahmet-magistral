// language: TypeScript, file: src/data/achievements.ts, target: Web (React 19 + Vite)
import { GameStoreState } from '../store/gameTypes';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  check: (s: GameStoreState) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_click',
    title: 'Первый поклон Волге',
    desc: 'Отправь первые 25 благодарностей в Самару.',
    icon: '🙏',
    check: (s) => s.lifetimeGratitude >= 25,
  },
  {
    id: 'ach_first_dept',
    title: 'Штатный бюрократ',
    desc: 'Найми хотя бы 5 единиц любого отдела.',
    icon: '🏢',
    check: (s) => Object.values(s.deptCounts).some((c) => c >= 5),
  },
  {
    id: 'ach_combo_overdrive',
    title: 'Пальцы из титана',
    desc: 'Доведи шкалу комбо пульта до OVERDRIVE.',
    icon: '🔥',
    check: (s) => s.comboGauge >= 95,
  },
  {
    id: 'ach_first_repair',
    title: 'По ГОСТу 9.81 Гц',
    desc: 'Дождись первого ремонта трубы от Виталия Аркадьевича.',
    icon: '🪜',
    check: (s) => s.workerVisits >= 1,
  },
  {
    id: 'ach_kraemer',
    title: 'Адепт Нулевого Горизонта',
    desc: 'Купи прибор «Краемер-М1» ($499).',
    icon: '📐',
    check: (s) => s.purchasedUpgrades.includes('kromo_kraemer_m1'),
  },
  {
    id: 'ach_fridge_full',
    title: 'Кухонный диверсант',
    desc: 'Забей кухонный холодильник из прозрачного унитаза на 95%+.',
    icon: '🧊',
    check: (s) => s.fridgeFill >= 95,
  },
  {
    id: 'ach_fridge_loot',
    title: 'Запасливый алматинец',
    desc: 'Разгрузи холодильник «Бирюса» 3 раза.',
    icon: '🥫',
    check: (s) => s.fridgeOpenCount >= 3,
  },
  {
    id: 'ach_millionaire',
    title: 'Миллионер Рахмета',
    desc: 'Накопи 1 000 000 суммарных благодарностей.',
    icon: '💰',
    check: (s) => s.lifetimeGratitude >= 1_000_000,
  },
  {
    id: 'ach_stepanych',
    title: 'Сломал задвижку',
    desc: 'Одолей первого босса — Старшего Слесаря Степаныча.',
    icon: '🔧',
    check: (s) => s.activeBossIndex >= 1,
  },
  {
    id: 'ach_scrum',
    title: 'Отменил дейли-созвон',
    desc: 'Победи Scrum-Мастера Интеграции Отходов.',
    icon: '📅',
    check: (s) => s.activeBossIndex >= 3,
  },
  {
    id: 'ach_280',
    title: 'Статья 280 УК РФ',
    desc: 'Узнай настоящую личность Виталия Аркадьевича по паспорту.',
    icon: '📕',
    check: (s) => s.passportRevealed,
  },
  {
    id: 'ach_act2',
    title: 'Обманутый вечностью',
    desc: 'Переживи ложную концовку «Вечного Блаженства» и выйди в Акт II.',
    icon: '⚡',
    check: (s) => s.act >= 2,
  },
  {
    id: 'ach_gaskets',
    title: 'Золотой акционер',
    desc: 'Проведи Созыв Совета Директоров и получи Золотые Прокладки.',
    icon: '🏅',
    check: (s) => s.goldenGaskets >= 1,
  },
  {
    id: 'ach_kromo_master',
    title: 'Магистр Резонансного Блюдца',
    desc: 'Купи 4 кромофизических артефакта.',
    icon: '🔊',
    check: (s) => s.purchasedUpgrades.filter((id) => id.startsWith('kromo_')).length >= 4,
  },
];
