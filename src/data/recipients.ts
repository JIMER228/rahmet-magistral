// language: TypeScript, file: src/data/recipients.ts, target: Web (React 19 + Vite)
import { RecipientDef } from '../types/game';

export const RECIPIENTS: RecipientDef[] = [
  {
    id: 'avariyka_samara',
    email: 'avariyka@samara-magistral.ru',
    name: 'Срочная Аварийка «Волга-Сток»',
    role: 'Линейный прорыв трубы и падение секций',
    handlesCodes: ['ERR-PIPE-404', 'ERR-SEAL-981'],
  },
  {
    id: 'stepanych_zhkh',
    email: 'v.arkadyevich@zhkh14-samara.ru',
    name: 'Бригада Виталия Аркадьевича (Мастер)',
    role: 'Срочная сварка швов, выезд со стремянкой и уровнем',
    handlesCodes: ['ERR-WELD-007', 'ERR-GRAV-980'],
  },
  {
    id: 'almaty_vodoanal',
    email: 'priem@almaty-vodoanal.kz',
    name: 'Диспетчерская «Алматы-Узел Хладни»',
    role: 'Затопление приёмного пункта и перелив узла',
    handlesCodes: ['ERR-FLOOD-500', 'ERR-NODE-777'],
  },
  {
    id: 'scrum_office',
    email: 'agile.poop@trans-fekal.io',
    name: 'Департамент Agile-Интеграции Отходов',
    role: 'Согласование отчётов, стендапов и SLA-аудитов',
    handlesCodes: ['ERR-SCRUM-42', 'ERR-SLA-9001'],
  },
  {
    id: 'kromo_bureau',
    email: 'kraemer.m1@diskodynamics.su',
    name: 'Тайный Институт Мембранной Дискодинамики',
    role: 'Калибровка купола 9,80665 Гц и инциденты Акта II',
    handlesCodes: ['ERR-KROMO-666', 'ERR-NDS-280'],
  },
  {
    id: 'buhgalteriya',
    email: 'glavbuh@samara-nalog.ru',
    name: 'Бухгалтерия Благодарностей (НДС)',
    role: 'Сверка актов приёма-передачи (не чинит трубы!)',
    handlesCodes: [],
  },
];
