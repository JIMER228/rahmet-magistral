// language: TypeScript, file: src/core/WorkerDirector.ts, target: Web (React 19 + Vite)
import { WORKER_CAUSE_LINES, WORKER_FORGOT_PHRASES, WORKER_IDENTITY, WORKER_STAGE_LINES } from '../data/kromoLore';
import { GameStoreState } from '../store/gameTypes';
import { DialogueEntry } from '../types/game';
import { AudioManager } from './AudioManager';
import { StainBus } from '../systems/StainBus';

export function getStoryStage(visits: number, passportRevealed: boolean, lifetimeBlg: number): 0 | 1 | 2 | 3 {
  if (passportRevealed) return 3;
  if (visits >= 3 || lifetimeBlg >= 50_000_000) return 2;
  if (visits >= 1 || lifetimeBlg >= 15_000) return 1;
  return 0;
}

export function pickWorkerLine(stage: 0 | 1 | 2 | 3): string {
  const pool = WORKER_STAGE_LINES[stage];
  return pool[Math.floor(Math.random() * pool.length)];
}

function makeWorkerDialogue(s: GameStoreState, text: string, durationSec = 6.5): Partial<GameStoreState> {
  const stage = getStoryStage(s.workerVisits, s.passportRevealed, s.lifetimeGratitude);
  const entry: DialogueEntry = {
    id: `dlg_${Date.now()}_${Math.random()}`,
    speaker: s.passportRevealed ? WORKER_IDENTITY.realName : WORKER_IDENTITY.coverName,
    mood: s.passportRevealed ? 'evil' : stage >= 1 ? 'sly' : 'normal',
    text,
    durationSec,
  };
  if (!s.currentDialogue) {
    return { workerPhrase: text, currentDialogue: entry, dialogueTimer: durationSec };
  }
  return {
    workerPhrase: text,
    dialogueQueue: [...s.dialogueQueue.slice(-4), entry],
  };
}

let midRepairSpoken = false;

export function advanceWorkerTick(s: GameStoreState, dt: number): Partial<GameStoreState> | null {
  if (s.workerPhase === 'absent') {
    midRepairSpoken = false;
    return null;
  }

  const timer = s.workerPhaseTimer - dt;
  const stage = getStoryStage(s.workerVisits, s.passportRevealed, s.lifetimeGratitude);

  // 1. Спокойно подходит к пробоине (скорость ~10%/сек)
  if (s.workerPhase === 'arriving') {
    const newX = Math.max(52, s.workerX - dt * 10);
    if (newX <= 52.1 && timer <= 0) {
      const causeLine = WORKER_CAUSE_LINES[s.lastLeakCause] ?? pickWorkerLine(stage);
      return {
        workerPhase: 'inspecting',
        workerPhaseTimer: 3.4,
        workerX: 52,
        workerFacingLeft: true,
        workerSubTask: 'Осматриваю причину пробоины...',
        ...makeWorkerDialogue(s, causeLine, 6.8),
      };
    }
    return {
      workerPhaseTimer: Math.max(0, timer),
      workerX: newX,
      workerFacingLeft: true,
      workerSubTask: 'Иду к пробоине...',
    };
  }

  // 2. Стоит под трубой, щурится и прикладывает Краемер-М1
  if (s.workerPhase === 'inspecting') {
    if (timer <= 0) {
      if (!s.workerForgotAlready && Math.random() < 0.55) {
        AudioManager.play('ui_error', { vol: 0.65 });
        const forgot = WORKER_FORGOT_PHRASES[Math.floor(Math.random() * WORKER_FORGOT_PHRASES.length)];
        return {
          workerPhase: 'forgot_item',
          workerPhaseTimer: 6.4,
          workerForgotAlready: true,
          workerFacingLeft: false,
          workerSubTask: 'Бегу к «Газели» за забытым инструментом...',
          ...makeWorkerDialogue(s, forgot, 6.5),
        };
      }
      AudioManager.play('ladder_step', { vol: 0.7 });
      return {
        workerPhase: 'placing_ladder',
        workerPhaseTimer: 2.6,
        workerSubTask: 'Раскладываю стремянку по уровню...',
        ...makeWorkerDialogue(s, 'Ставлю стремянку строго по лазерному уровню — иначе уклон глобуса пойдёт!', 5.5),
      };
    }
    return { workerPhaseTimer: timer };
  }

  // 3. Неспешно бегает в «Газель» за забытой деталью
  if (s.workerPhase === 'forgot_item') {
    const goingOut = timer > 3.2;
    const nextX = goingOut ? Math.min(92, s.workerX + dt * 13) : Math.max(52, s.workerX - dt * 13);
    if (timer <= 0) {
      AudioManager.play('ladder_step', { vol: 0.75 });
      return {
        workerPhase: 'placing_ladder',
        workerPhaseTimer: 2.5,
        workerX: 52,
        workerFacingLeft: true,
        workerSubTask: 'Раскладываю стремянку...',
        ...makeWorkerDialogue(s, 'Вот, забрал из бардачка «Газели»! Теперь ставлю стремянку, не дёргай стол.', 5.5),
      };
    }
    return {
      workerPhaseTimer: timer,
      workerX: nextX,
      workerFacingLeft: !goingOut,
      workerSubTask: goingOut ? 'Иду к «Газели» за забытой деталью...' : 'Несу инструмент обратно к трубе...',
    };
  }

  // 4. Раскладывает стремянку
  if (s.workerPhase === 'placing_ladder') {
    if (timer <= 0) {
      AudioManager.play('ladder_step', { vol: 0.8 });
      return {
        workerPhase: 'climbing',
        workerPhaseTimer: 3.1,
        workerY: 72,
        workerRepairProgress: 0,
        workerSubTask: 'Залезаю по стремянке к магистрали...',
      };
    }
    return { workerPhaseTimer: timer };
  }

  // 5. Медленно карабкается вверх по ступенькам
  if (s.workerPhase === 'climbing') {
    const newY = Math.max(20, s.workerY - dt * 17.5);
    if (Math.random() < dt * 1.4) AudioManager.play('ladder_step', { vol: 0.45 });
    if (newY <= 20.5 && timer <= 0) {
      midRepairSpoken = false;
      AudioManager.playRandom(['wrench_hit_1', 'wrench_hit_2'], 0.1, 0.8);
      return {
        workerPhase: 'repairing',
        workerPhaseTimer: 11.5,
        workerY: 20,
        workerRepairProgress: 5,
        workerSubTask: 'Скручиваю ржавый фланец разводным ключом...',
        ...makeWorkerDialogue(s, pickWorkerLine(stage), 6.5),
      };
    }
    return { workerPhaseTimer: Math.max(0, timer), workerY: newY };
  }

  // 6. Долгий обстоятельный ремонт (11.5 сек): болты -> уровень Краемер-М1 -> сварка с искрами
  if (s.workerPhase === 'repairing') {
    const totalDur = 11.5;
    const progress = Math.min(100, Math.round(((totalDur - Math.max(0, timer)) / totalDur) * 100));
    let subTask = 'Скручиваю ржавый фланец разводным ключом...';
    if (progress >= 35 && progress < 70) {
      subTask = 'Калибрую стык латунным «Краемер-М1» (9.80665 Гц)...';
    } else if (progress >= 70) {
      subTask = 'Варю пробоину электродом четвёркой!';
      if (Math.random() < dt * 5.0) {
        StainBus.emitSpark({ xNorm: 0.51, yNorm: 0.13, color: '#fbbf24', count: 8 });
      }
    }

    if (progress < 35 && Math.random() < dt * 1.6) {
      AudioManager.playRandom(['wrench_hit_1', 'wrench_hit_2'], 0.12, 0.7);
    }

    let extraDlg: Partial<GameStoreState> = {};
    if (!midRepairSpoken && progress >= 52) {
      midRepairSpoken = true;
      extraDlg = makeWorkerDialogue(s, pickWorkerLine(stage), 6.5);
    }

    if (timer <= 0) {
      AudioManager.play('buy_upgrade', { vol: 0.85 });
      const visits = s.workerVisits + 1;
      const shouldReveal = !s.passportRevealed && (visits >= 4 || s.lifetimeGratitude >= 65_000_000);
      if (shouldReveal) {
        AudioManager.play('evil_laugh', { vol: 0.9 });
        return {
          workerPhase: 'revealing_passport',
          workerPhaseTimer: 6.0,
          workerVisits: visits,
          workerRepairProgress: 100,
          passportRevealed: true,
          passportModalOpen: true,
          pipeStage: 'normal',
          pipePressure: 60,
          pipeIntegrity: 100,
          activeEvents: s.activeEvents.filter((e) => e.type !== 'pipe_leak'),
          stickyKeys: {},
          workerSubTask: 'Достаёт красный паспорт...',
          ...makeWorkerDialogue(
            s,
            'Кхе-кхе... А давай-ка я тебе настоящий пропуск покажу, шаровер наивный! АХАХАХА!',
            7.0
          ),
        };
      }
      return {
        workerPhase: 'descending',
        workerPhaseTimer: 2.8,
        workerVisits: visits,
        workerRepairProgress: 100,
        pipeStage: 'normal',
        pipePressure: 58,
        pipeIntegrity: 100,
        activeEvents: s.activeEvents.filter((e) => e.type !== 'pipe_leak'),
        stickyKeys: {},
        workerSubTask: 'Спускаюсь со стремянки...',
        ...makeWorkerDialogue(
          s,
          s.passportRevealed
            ? 'Заварил на соплях, скоро снова лопнет! Ха-ха-ха, шаровер!'
            : 'Всё, прихватил шов! Проверь холодильник да не гни горизонт, ещё увидимся!',
          6.0
        ),
      };
    }
    return { workerPhaseTimer: timer, workerRepairProgress: progress, workerSubTask: subTask, ...extraDlg };
  }

  // 7. Спокойно спускается со стремянки
  if (s.workerPhase === 'descending' || s.workerPhase === 'revealing_passport') {
    const newY = Math.min(72, s.workerY + dt * 19);
    if (newY >= 71.5 && timer <= 0) {
      return {
        workerPhase: 'leaving',
        workerPhaseTimer: 3.4,
        workerY: 72,
        workerFacingLeft: false,
        workerSubTask: 'Ухожу к «Газели»...',
      };
    }
    return { workerPhaseTimer: Math.max(0, timer), workerY: newY };
  }

  // 8. Уходит за правый край экрана
  if (s.workerPhase === 'leaving') {
    const newX = Math.min(108, s.workerX + dt * 15);
    if (newX >= 107 || timer <= 0) {
      return {
        workerPhase: 'absent',
        workerPhaseTimer: 0,
        workerX: 105,
        workerPhrase: '',
        workerSubTask: '',
        workerRepairProgress: 0,
      };
    }
    return { workerPhaseTimer: timer, workerX: newX, workerFacingLeft: false };
  }

  return null;
}
