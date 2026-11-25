import { getBootcampConfig } from '../constants/learningStructure';
import type { StudentOverview } from '@/core/services/responseSchemas';

const DATA_SAVER_KEY = 'hs_data_saver_v1';
const LAST_SYNC_KEY = 'hs_last_sync_v1';

export type OverviewModule = {
  id?: string | number;
  bootcampId?: string | number;
  moduleId?: string | number;
  title?: string;
  progress?: number;
  roomsCompleted?: number;
  roomsTotal?: number;
};

interface ApiCourseRoom {
  title?: string | number;
  completed?: boolean;
}

interface ApiCourseModule {
  title?: string | number;
  rooms?: Array<ApiCourseRoom | null | undefined>;
}

interface ApiCourseData {
  modules?: Array<ApiCourseModule | null | undefined>;
}

export function getDataSaverEnabled(): boolean {
  try {
    return localStorage.getItem(DATA_SAVER_KEY) === '1';
  } catch {
    return false;
  }
}

export function setDataSaverEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(DATA_SAVER_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage failures
  }
}

export function getBootcampProgressMap(overview: StudentOverview | null | undefined): Map<string, OverviewModule> {
  const map = new Map<string, OverviewModule>();
  const mods = Array.isArray(overview?.modules) ? overview.modules : [];
  mods.forEach((m: OverviewModule) => {
    const key = String(m.bootcampId || m.id || '');
    if (!key) return;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { ...m });
      return;
    }
    // The overview returns one entry per module/phase, all sharing the same
    // bootcampId. Aggregate their room counts so a bootcamp's card reflects
    // the full program instead of only the last module returned.
    const roomsCompleted = Number(existing.roomsCompleted ?? 0) + Number(m.roomsCompleted ?? 0);
    const roomsTotal = Number(existing.roomsTotal ?? 0) + Number(m.roomsTotal ?? 0);
    map.set(key, {
      ...existing,
      roomsCompleted,
      roomsTotal,
      progress:
        roomsTotal > 0
          ? Math.round((roomsCompleted / roomsTotal) * 100)
          : Math.max(Number(existing.progress ?? 0), Number(m.progress ?? 0)),
    });
  });
  if (
    overview?.bootcampStatus &&
    overview.bootcampStatus !== 'not_enrolled' &&
    overview.bootcampId
  ) {
    const key = String(overview.bootcampId);
    if (!map.has(key)) map.set(key, { bootcampId: key, progress: 0 });
  }
  return map;
}

export function getEnrolledIds(overview: StudentOverview | null | undefined): Set<string> {
  return new Set([...getBootcampProgressMap(overview).keys()]);
}

export function resolveNextRoomPath(bootcampId: string, apiCourse?: ApiCourseData | null): string | null {
  if (!bootcampId) return null;

  const config = getBootcampConfig(bootcampId);

  // Build completed rooms set from API course data if provided
  const done = new Set<string>();
  const modules = apiCourse && Array.isArray(apiCourse.modules) ? apiCourse.modules : [];
  modules.forEach((mod) => {
    // Find matching phase by title
    const matchPhase = (config.phases).find(
      (p) => p.title.toLowerCase() === String(mod?.title || '').toLowerCase()
    );
    if (matchPhase) {
      const rooms = mod && Array.isArray(mod.rooms) ? mod.rooms : [];
      rooms.forEach((apiRoom) => {
        if (apiRoom?.completed) {
          const matchRoom = (matchPhase.rooms).find(
            (r) => r.title.toLowerCase() === String(apiRoom.title || '').toLowerCase()
          );
          if (matchRoom) {
            done.add(`${matchPhase.id}:${matchRoom.id}`);
          }
        }
      });
    }
  });

  // Find first incomplete room
  for (const phase of config.phases) {
    for (const room of phase.rooms) {
      const key = `${phase.id}:${room.id}`;
      if (!done.has(key)) {
        return `/dashboard/bootcamps/${bootcampId}/phases/${phase.id}/rooms/${room.id}`;
      }
    }
  }

  // All rooms completed or no API data provided, return first room
  const firstPhase = config.phases.at(0);
  const first = firstPhase?.rooms.at(0);
  if (!firstPhase || !first) return null;
  return `/dashboard/bootcamps/${bootcampId}/phases/${firstPhase.id}/rooms/${first.id}`;
}

export function setLastSyncNow(scope: string): string {
  const value = new Date().toISOString();
  try {
    localStorage.setItem(`${LAST_SYNC_KEY}:${scope}`, value);
  } catch {
    // ignore
  }
  return value;
}

export function getLastSync(scope: string): string | null {
  try {
    return localStorage.getItem(`${LAST_SYNC_KEY}:${scope}`);
  } catch {
    return null;
  }
}

export function formatSyncLabel(value: string | null): string {
  if (!value) return 'Not synced yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not synced yet';
  return `Last synced ${date.toLocaleString()}`;
}
