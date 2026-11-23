import { AxiosHeaders, type AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api', () => ({ default: { get: vi.fn() } }));

import api from '../api';
import request from '../request';
import {
  adminOverviewSchema,
  getResponseSchema,
  type AdminOverviewResponse,
} from '../responseSchemas';
import { safeParse } from '../safeParse';

const asResponse = (data: unknown): AxiosResponse<unknown> => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config: { headers: new AxiosHeaders() },
});

const backendPayload = {
  users: { total: 12, active24h: 4, byRole: { admin: 2, student: 10 } },
  recentSignups: [{ id: 'user-1', name: 'Ada', email: 'ada@example.com', createdAt: '2026-11-20T12:00:00.000Z' }],
  newSignupsWeek: 3,
  totalCpMinted: 1200,
  bootcampEnrollmentRate: 0.5,
  chainReachable: 'reachable',
  systemHealth: {
    mongodb: true,
    incidentsOpen: 1,
    incidentsCriticalOpen: 0,
    blockedAccounts: 2,
    authFailures24h: 5,
    serverErrors24h: 1,
    bootcamp: { enrolled: 6, active: 4, engagementCurrentModule: 3, currentModuleId: 'module-2' },
  },
};

describe('admin dashboard response schemas', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('matches the backend overview shape', () => {
    const parsed = safeParse(
      getResponseSchema('GET', '/admin/overview'),
      backendPayload,
      'GET /admin/overview',
      adminOverviewSchema.parse({}),
    );

    expect(parsed).toMatchObject({
      users: backendPayload.users,
      recentSignups: backendPayload.recentSignups,
      chainReachable: 'reachable',
      systemHealth: backendPayload.systemHealth,
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('delivers safe overview defaults to the caller for empty API data', async () => {
    const get = vi.mocked(api.get);
    get.mockResolvedValueOnce(asResponse({}));

    const response = await request.get<AdminOverviewResponse>('/admin/overview');

    expect(get).toHaveBeenCalledWith('/admin/overview');
    expect(response.data).toMatchObject({
      users: { total: 0, active24h: 0, byRole: {} },
      recentSignups: [],
      newSignupsWeek: 0,
      totalCpMinted: 0,
      bootcampEnrollmentRate: 0,
      chainReachable: 'not_configured',
      systemHealth: {
        mongodb: false,
        incidentsOpen: 0,
        incidentsCriticalOpen: 0,
        blockedAccounts: 0,
        authFailures24h: 0,
        serverErrors24h: 0,
        bootcamp: null,
      },
    });
  });

  it('delivers safe security defaults to the caller for empty API data', async () => {
    const get = vi.mocked(api.get);
    get.mockResolvedValueOnce(asResponse(null));
    get.mockResolvedValueOnce(asResponse({}));

    const [summary, events] = await Promise.all([
      request.get('/admin/security/summary'),
      request.get('/admin/security/events?limit=50'),
    ]);

    expect(summary.data).toMatchObject({
      events24h: 0,
      uniqueIps24h: 0,
      authFailures24h: 0,
      topActions: [],
      topPaths: [],
    });
    expect(events.data).toMatchObject({ items: [], total: 0 });
  });
});
