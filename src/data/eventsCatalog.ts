// language: TypeScript, file: src/data/eventsCatalog.ts, target: Web (React 19 + Vite)
import { EventType } from '../types/game';

export interface EventTemplate {
  type: EventType;
  title: string;
  description: string;
  durationSec: number;
  errorCode: string;
  expectedRecipientId: string;
  weight: number;
  minTotalBlg: number;
}

export const EVENTS_CATALOG: EventTemplate[] = [
  {
    type: 'pipe_leak',
    title: 'ПРОРЫВ МАГИСТРАЛИ СВЕРХУ!',
    description: 'Труба сорвалась с анкеров и льёт прямо на пульт и ноутбук! Отправь заявку в GovnoMail.',
    durationSec: 58,
    errorCode: 'ERR-PIPE-404',
    expectedRecipientId: 'avariyka_samara',
    weight: 26,
    minTotalBlg: 40,
  },
  {
    type: 'pipe_leak',
    title: 'СВИЩ НА СВАРНОМ ШВЕ!',
    description: 'От вибрации 9.81 Гц разошёлся шов! Пиши Виталию Аркадьевичу на почту, пусть несёт стремянку.',
    durationSec: 55,
    errorCode: 'ERR-WELD-007',
    expectedRecipientId: 'stepanych_zhkh',
    weight: 20,
    minTotalBlg: 250,
  },
  {
    type: 'pipe_leak',
    title: 'ПЕРЕЛИВ УЗЛА ХЛАДНИ!',
    description: 'Поток хлещет сверху на клавиатуру! Срочно докладывай в диспетчерскую Алматы.',
    durationSec: 52,
    errorCode: 'ERR-NODE-777',
    expectedRecipientId: 'almaty_vodoanal',
    weight: 18,
    minTotalBlg: 1500,
  },
  {
    type: 'button_jam',
    title: 'КНОПКА КЛИКЕРА ЗАЕЛА!',
    description: 'Механический клин! Отвёрткой сними крышку пульта, пшикни WD-40 и дотяни Ключом.',
    durationSec: 40,
    errorCode: 'ERR-MECH-11',
    expectedRecipientId: 'stepanych_zhkh',
    weight: 20,
    minTotalBlg: 120,
  },
  {
    type: 'hydro_hammer',
    title: 'САМАРСКИЙ ТРОМБ (ГИДРОУДАР)!',
    description: 'Давление к 150 АТМ! Хватай ВАНТУЗ в ящике и прокачай затор на трубе сверху!',
    durationSec: 32,
    errorCode: 'ERR-HYDRO-150',
    expectedRecipientId: 'avariyka_samara',
    weight: 16,
    minTotalBlg: 450,
  },
  {
    type: 'vpn_drop',
    title: 'ОТВАЛ VPN «САМАРА-КОННЕКТ»!',
    description: 'Ноутбук потерял связь с Волгой! Открой приложение VPN на рабочем столе ноута и перезапусти туннель.',
    durationSec: 35,
    errorCode: 'ERR-VPN-000',
    expectedRecipientId: 'almaty_vodoanal',
    weight: 13,
    minTotalBlg: 900,
  },
  {
    type: 'panel_overheat',
    title: 'ПЕРЕГРЕВ ПУЛЬТА ОТ КЛИКОВ!',
    description: 'Пружины дымятся! Охлади пульт Тряпкой или Прибором «Краемер-М1»!',
    durationSec: 28,
    errorCode: 'ERR-HEAT-99',
    expectedRecipientId: 'stepanych_zhkh',
    weight: 12,
    minTotalBlg: 2500,
  },
  {
    type: 'current_leak',
    title: 'УТЕЧКА ТОКА НА КОРПУСЕ!',
    description: 'Кнопка бьётся током! Возьми СИНЮЮ ИЗОЛЕНТУ с перчатками из ящика и замотай пульт.',
    durationSec: 34,
    errorCode: 'ERR-VOLT-220',
    expectedRecipientId: 'stepanych_zhkh',
    weight: 12,
    minTotalBlg: 4000,
  },
  {
    type: 'audit_sla',
    title: 'ВНЕЗАПНЫЙ АУДИТ СЭС / SLA!',
    description: 'Комиссия у порога! Протри стол Тряпкой и проставь 5 штампов «ВСЁ ПО ГОСТУ»!',
    durationSec: 26,
    errorCode: 'ERR-SLA-9001',
    expectedRecipientId: 'scrum_office',
    weight: 10,
    minTotalBlg: 8000,
  },
  {
    type: 'mail_ddos',
    title: 'СПАМ-АТАКА «ХВАТИТ БЛАГОДАРИТЬ!»',
    description: 'Самарские тролли завалили GovnoMail! Открой почту на ноуте и удали весь спам из входящих.',
    durationSec: 35,
    errorCode: 'ERR-SPAM-69',
    expectedRecipientId: 'scrum_office',
    weight: 10,
    minTotalBlg: 12000,
  },
  {
    type: 'golden_surge',
    title: 'ЗОЛОТОЙ ВЫБРОС «ДЕНЬ САМАРЫ»!',
    description: 'Элитный поток x8 на клик и x4 TPS! Лови золотые капли по всему экрану!',
    durationSec: 22,
    errorCode: 'GOLD-2026',
    expectedRecipientId: 'avariyka_samara',
    weight: 11,
    minTotalBlg: 200,
  },
];
