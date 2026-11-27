import { describe, expect, it } from 'vitest';
import * as dashboard from '..';

describe('dashboard surface tree', () => {
  it('preserves the existing named exports', () => {
    expect(dashboard.StatCard).toBeDefined();
    expect(dashboard.DataTable).toBeDefined();
    expect(dashboard.SyncIndicator).toBeDefined();
  });

  it('exposes the root, student and admin trees', () => {
    expect(dashboard.root.StatCard).toBeDefined();
    expect(dashboard.root.DataTable).toBeDefined();
    expect(dashboard.root.SyncIndicator).toBeDefined();

    expect(dashboard.student.StatCard).toBeDefined();
    expect('DataTable' in dashboard.student).toBe(false);

    expect(dashboard.admin.StatCard).toBeDefined();
    expect(dashboard.admin.DataTable).toBeDefined();
    expect(dashboard.admin.SyncIndicator).toBeDefined();
  });
});
