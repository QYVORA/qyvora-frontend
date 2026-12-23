import { useState, useEffect, useMemo, useCallback } from 'react';
import request from '../../core/services/request';
import { asRecord } from '../utils/safeData';
import type { ProfileApiResponse, ProfileData, CompletedRoom, ProgressionStats } from '../types/profile';

interface UseProfileOptions {
  /** Username from URL params. If undefined, fetches own profile. */
  paramUsername?: string;
  /** Auth user from AuthContext. */
  authUser: {
    uid: string;
    username: string;
    email: string;
    rank: string;
    cp: number;
    bootcampStatus: string;
  } | null;
}

interface UseProfileResult {
  profile: ProfileData | null;
  rawProfile: ProfileApiResponse | null;
  loading: boolean;
  activityDates: Record<string, number>;
  isOwnProfile: boolean;
  setRawProfile: (data: ProfileApiResponse | null) => void;
  refetch: () => void;
}

export function useProfile({ paramUsername, authUser }: UseProfileOptions): UseProfileResult {
  const [rawProfile, setRawProfile] = useState<ProfileApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activityDates, setActivityDates] = useState<Record<string, number>>({});
  const [reloadKey, setReloadKey] = useState(0);

  const isOwnProfile = !paramUsername || paramUsername === authUser?.username;
  const displayHandle = paramUsername || authUser?.username || 'operator';

  // Fetch profile data
  useEffect(() => {
    const mountedRef = { current: true };
    (async () => {
      try {
        const res = isOwnProfile
          ? await request.get('/profile')
          : await request.get(`/public/users/${encodeURIComponent(paramUsername || '')}`);
        if (!mountedRef.current) return;
        setRawProfile(res.data || null);
      } catch {
        // silently fail — parent handles error state
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    })();
    return () => { mountedRef.current = false; };
  }, [isOwnProfile, paramUsername, reloadKey]);

  // Fetch activity calendar (own profile only)
  useEffect(() => {
    if (!isOwnProfile) return;
    const mountedRef = { current: true };
    (async () => {
      try {
        const res = await request.get<{ activityDates?: unknown } | undefined>('/profile/activity-calendar?days=365');
        if (!mountedRef.current) return;
        const dates = asRecord(res.data?.activityDates);
        const normalized: Record<string, number> = {};
        for (const [key, value] of Object.entries(dates)) {
          if (typeof value === 'number' && Number.isFinite(value)) normalized[key] = value;
        }
        setActivityDates(normalized);
      } catch { /* ignore */ }
    })();
    return () => { mountedRef.current = false; };
  }, [isOwnProfile]);

  const profile = useMemo<ProfileData | null>(() => {
    if (!rawProfile && !authUser) return null;

    const api = rawProfile || {};
    const completedRooms: CompletedRoom[] = Array.isArray(api.learn?.completedRooms)
      ? api.learn.completedRooms
      : [];
    const progression: ProgressionStats | undefined =
      api.xpSummary?.progression || api.progression || undefined;

    return {
      id: (api.id || authUser?.uid || '') as string,
      username: isOwnProfile
        ? (api.hackerHandle || api.name || displayHandle)
        : (api.handle || api.name || displayHandle),
      displayName: String(api.name || ''),
      rank: String(
        api.xpSummary?.progression?.rank ||
        api.progression?.rank ||
        api.xpSummary?.rank ||
        api.rank ||
        authUser?.rank ||
        ''
      ),
      progression,
      bio: String(api.bio || ''),
      organization: String(api.organization || ''),
      email: String(api.email || ''),
      cp: Number(api.cpPoints || authUser?.cp || 0),
      lifetimeXp: Number(api.xpSummary?.lifetimeXp ?? progression?.points ?? 0),
      labsCompleted: Number(api.labsCompleted || 0),
      coursesCompleted: Number(api.coursesCompleted || (api.completedCourseIds ? api.completedCourseIds.length : 0)),
      bootcampCompleted:
        authUser?.bootcampStatus === 'completed' ||
        api.bootcampStatus === 'completed' ||
        api.bootcampCompleted === true,
      completedPhaseIds: Array.isArray(api.completedPhaseIds) ? api.completedPhaseIds : [],
      completedCourseIds: Array.isArray(api.completedCourseIds) ? api.completedCourseIds : [],
      completedLabIds: Array.isArray(api.completedLabIds) ? api.completedLabIds : [],
      completedRooms,
      xpLevel: Number(api.xpSummary?.level || 1),
      xpCurrent: Number(api.xpSummary?.lifetimeXp ?? progression?.points ?? 0),
      xpToNext: Number(
        api.xpSummary?.progression?.pointsToNext
        ?? progression?.pointsToNext
        ?? api.xpSummary?.xpToNext
        ?? 0
      ),
      joinDate: String(api.createdAt || ''),
      country: String(api.country || ''),
      website: String(api.website || ''),
      github: String(api.github || ''),
      linkedin: String(api.linkedin || ''),
      twitter: String(api.twitter || ''),
      githubConnected: api.githubConnected === true,
      githubUsername: String(api.githubUsername || ''),
      githubProfileUrl: String(api.githubProfileUrl || ''),
      githubPublic: api.githubPublic === true,
      passwordSet: api.passwordSet !== false,
      avatarUrl: String(api.avatarUrl || ''),
      publicProfile: api.publicProfile !== false,
    };
  }, [rawProfile, authUser, isOwnProfile, displayHandle]);

  const setProfileFromSave = useCallback((data: ProfileApiResponse | null) => {
    setRawProfile(data);
  }, []);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    profile,
    rawProfile,
    loading,
    activityDates,
    isOwnProfile,
    setRawProfile: setProfileFromSave,
    refetch,
  };
}
