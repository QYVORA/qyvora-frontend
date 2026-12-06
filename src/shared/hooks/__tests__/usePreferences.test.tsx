import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePreferences } from '../usePreferences';

const authState = vi.hoisted(() => ({ user: null as null | { uid: string } }));
const requestMock = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/core/contexts/AuthContext', () => ({
  useAuth: () => ({ user: authState.user }),
}));

vi.mock('@/core/services/request', () => ({
  default: requestMock,
}));

describe('usePreferences', () => {
  beforeEach(() => {
    authState.user = null;
    requestMock.get.mockReset();
  });

  afterEach(() => cleanup());

  it('does not request private preferences for a guest', () => {
    const { result } = renderHook(() => usePreferences());

    expect(requestMock.get).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  it('loads preferences after an authenticated user is available', () => {
    authState.user = { uid: 'user-1' };
    requestMock.get.mockResolvedValue({ data: { preferences: { display: { fontSize: 'large' } } } });

    renderHook(() => usePreferences());

    expect(requestMock.get).toHaveBeenCalledWith('/profile/preferences');
  });
});
