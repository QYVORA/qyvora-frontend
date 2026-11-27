import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminLayout from '../AdminLayout';

const topbarCollapse = vi.hoisted(() => ({ value: false }));

vi.mock('@/features/admin/components/layout/AdminTopbar/AdminTopbar', () => ({
  default: ({ railCollapsed }: { railCollapsed?: boolean }) => (
    <div data-testid="topbar">{`collapsed:${String(railCollapsed)}`}</div>
  ),
}));

vi.mock('@/features/admin/components/layout/AdminSidebar', () => ({
  default: ({ collapsed, onToggleCollapse }: { collapsed?: boolean; onToggleCollapse?: () => void }) => (
    <button
      type="button"
      data-testid="sidebar"
      onClick={() => { topbarCollapse.value = !collapsed; onToggleCollapse?.(); }}
    >
      {`collapsed:${String(collapsed)}`}
    </button>
  ),
}));

const renderLayout = () => {
  const result = render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<div data-testid="outlet">Outlet content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  return { main: document.getElementById('main-content'), result };
};

describe('AdminLayout', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    topbarCollapse.value = false;
  });

  it('renders the forced-dark shell, skip target, and outlet content', () => {
    const { main } = renderLayout();

    const shell = document.querySelector('[data-theme-persist="dark"]');
    expect(shell?.className).toContain('min-h-dvh');
    expect(main?.className).toContain('pt-20');
    expect(main?.className).toContain('md:pt-24');
    expect(main?.className).toContain('lg:pl-[264px]');
    expect(screen.getByTestId('outlet')).toBeTruthy();
  });

  it('toggles and persists the rail width across reloads', async () => {
    const { main } = renderLayout();

    fireEvent.click(screen.getByTestId('sidebar'));

    await waitFor(() => expect(main?.className).toContain('lg:pl-[76px]'));
    expect(localStorage.getItem('qyvora:admin-sidebar-collapsed')).toBe('1');
    expect(screen.getByTestId('topbar')).toHaveTextContent('collapsed:true');

    fireEvent.click(screen.getByTestId('sidebar'));

    await waitFor(() => expect(main?.className).toContain('lg:pl-[264px]'));
    expect(localStorage.getItem('qyvora:admin-sidebar-collapsed')).toBe('');
  });

  it('restores a collapsed rail from localStorage', () => {
    localStorage.setItem('qyvora:admin-sidebar-collapsed', '1');

    const { main } = renderLayout();

    expect(main?.className).toContain('lg:pl-[76px]');
    expect(screen.getByTestId('topbar')).toHaveTextContent('collapsed:true');
  });
});
