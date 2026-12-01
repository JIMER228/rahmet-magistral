// language: TypeScript, file: src/core/StoryDirector.ts, target: Web (React 19 + Vite)
import { STORY_CHAPTERS } from '../data/storyCampaign';
import { GameStoreState } from '../store/gameTypes';
import { DialogueEntry } from '../types/game';
import { AudioManager } from './AudioManager';
import { formatTimeNow } from './formatters';

export function checkStoryProgression(s: GameStoreState): Partial<GameStoreState> | null {
  const nextChapterNum = s.storyChapter + 1;
  const def = STORY_CHAPTERS.find((c) => c.chapter === nextChapterNum);
  if (!def) return null;
  if (def.act > s.act) return null;
  if (s.lifetimeGratitude < def.unlockBlg) return null;

  const updates: Partial<GameStoreState> = {
    storyChapter: nextChapterNum,
  };

  if (def.clueId && !s.cluesFound.includes(def.clueId)) {
    updates.cluesFound = [...s.cluesFound, def.clueId];
  }

  if (def.mailSubject && def.mailBody && def.mailFrom) {
    AudioManager.play('mail_notify', { vol: 0.85 });
    updates.inbox = [
      {
        id: `story_mail_${def.chapter}_${Date.now()}`,
        from: def.mailFrom,
        subject: def.mailSubject,
        body: def.mailBody,
        timestamp: formatTimeNow(),
        read: false,
        type: def.act === 2 ? ('twist' as const) : ('dispatch' as const),
      },
      ...s.inbox,
    ].slice(0, 25);
  }

  if (def.chapter === 7 && !s.passportRevealed) {
    AudioManager.play('evil_laugh', { vol: 0.9 });
    updates.passportRevealed = true;
    updates.passportModalOpen = true;
  }

  const newEntries: DialogueEntry[] = def.dialogues.map((d, idx) => ({
    id: `story_${def.chapter}_${idx}_${Date.now()}`,
    speaker: d.speaker,
    mood: d.mood,
    text: d.text,
    durationSec: 7.5,
  }));

  if (newEntries.length > 0) {
    if (!s.currentDialogue) {
      updates.currentDialogue = newEntries[0];
      updates.dialogueTimer = newEntries[0].durationSec;
      updates.dialogueQueue = [...s.dialogueQueue, ...newEntries.slice(1)];
    } else {
      updates.dialogueQueue = [...s.dialogueQueue, ...newEntries];
    }
  }

  return updates;
}
