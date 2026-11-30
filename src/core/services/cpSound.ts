import type { MissionKind } from '@/shared/components/missions/MissionBox';

export type CpSoundKind = MissionKind | 'purchase' | 'transfer';

const MUTE_KEY = 'qv:cp-sound-muted';

const SOUND_PATHS: Record<CpSoundKind, string> = {
  task_run: '/assets/missions/task-run.mp3',
  lab_push: '/assets/missions/lab-push.mp3',
  precision: '/assets/missions/precision.mp3',
  recall: '/assets/missions/recall.mp3',
  streak_keeper: '/assets/missions/streak-keeper.mp3',
  weekly_operation: '/assets/missions/weekly-operation.mp3',
  purchase: '/assets/missions/purchase.mp3',
  transfer: '/assets/missions/transfer.mp3',
};

const audioCache = new Map<CpSoundKind, HTMLAudioElement>();

const canPlayAudio = (): boolean => {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return false;
  return true;
};

export const isCpSoundMuted = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return true;
  }
};

export const setCpSoundMuted = (muted: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    return;
  }
};

export const playCpSound = (kind: CpSoundKind): void => {
  if (!canPlayAudio() || isCpSoundMuted()) return;

  try {
    let audio = audioCache.get(kind);
    if (!audio) {
      audio = new Audio(SOUND_PATHS[kind]);
      audio.preload = 'none';
      audioCache.set(kind, audio);
    }
    audio.currentTime = 0;
    void Promise.resolve(audio.play()).catch(() => undefined);
  } catch {
    return;
  }
};
