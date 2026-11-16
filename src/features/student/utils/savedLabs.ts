/**
 * Local store for bookmarked learning items.
 *
 * There is no server-side bookmark API yet, so saved Labs are persisted in the
 * browser. This is a genuine local preference (not mock content) and never
 * implies a backend write. A window event keeps mounted dashboard cards in
 * sync when an item is saved or removed.
 */
import { courseProgressSchema, savedLabsSchema } from '@/shared/utils/storageSchemas';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';

const SAVED_KEY = 'qyvora_saved_labs';
export const SAVED_LABS_EVENT = 'qyvora:saved-labs-changed';

export function getSavedLabIds(): string[] {
  return Array.from(new Set(readStoredJson(SAVED_KEY, savedLabsSchema, [])));
}

function emitChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SAVED_LABS_EVENT));
  }
}

export function toggleSavedLab(id: string): boolean {
  const current = new Set(getSavedLabIds());
  const nowSaved = !current.has(id);
  if (nowSaved) current.add(id);
  else current.delete(id);
  writeStoredJson(SAVED_KEY, Array.from(current));
  emitChange();
  return nowSaved;
}

export function isLabSaved(id: string): boolean {
  return getSavedLabIds().includes(id);
}

const RECENT_KEY = 'qyvora_recent_labs';
export const RECENT_LABS_EVENT = 'qyvora:recent-labs-changed';

export function getRecentLabIds(): string[] {
  return Array.from(new Set(readStoredJson(RECENT_KEY, savedLabsSchema, [])));
}

export function markLabRecent(id: string): void {
  if (!id) return;
  const next = [id, ...getRecentLabIds().filter((entry) => entry !== id)].slice(0, 12);
  writeStoredJson(RECENT_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(RECENT_LABS_EVENT));
  }
}

export function recordRecentLearningPath(pathname: string): void {
  const learningMatch = pathname.match(/^\/dashboard\/(?:courses|labs)\/([^/]+)/);
  if (learningMatch) {
    markLabRecent(learningMatch[1]);
    return;
  }

  const bootcampMatch = pathname.match(/^\/dashboard\/bootcamps\/([^/]+)/);
  if (bootcampMatch) markLabRecent(`bootcamp:${bootcampMatch[1]}`);
}

const COURSE_PROGRESS_KEY = 'qyvora_course_progress';

/** Reads known local content-Lab progress; undefined means no reliable value is available. */
export function getContentLabProgress(labId: string, totalLessons: number): number | undefined {
  if (!totalLessons) return undefined;
  const key = `${COURSE_PROGRESS_KEY}_${labId}`;
  const parsed = readStoredJson(key, courseProgressSchema.nullable(), null);
  if (parsed === null) return undefined;
  const completed = parsed.completedLessons.length;
  return Math.min(100, Math.round((completed / totalLessons) * 100));
}
