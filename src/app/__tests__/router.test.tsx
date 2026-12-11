import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRouter } from '../router';

vi.mock('@/core/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { username: 'operator' }, loading: false }),
}));

vi.mock('@/shared/components/ErrorBoundary', () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('@/shared/components/PageLoader', () => ({
  PageRouteReady: () => null,
  usePageDataReady: vi.fn(),
}));

vi.mock('@/shared/layouts/PublicShell', async () => {
  const { Outlet } = await import('react-router-dom');
  return { default: () => <div data-testid="public-shell"><Outlet /></div> };
});

vi.mock('@/features/marketing/components/tools/docs/DocsShell', async () => {
  const { Outlet } = await import('react-router-dom');
  return { default: () => <Outlet /> };
});
vi.mock('@/features/marketing/components/tools/ToolDocView', () => ({
  default: ({ doc }: { doc: { slug: string } }) => <div data-testid="tool-doc">{doc.slug}</div>,
}));
vi.mock('@/features/student/layouts/AppShell', () => ({ default: () => null }));
vi.mock('@/features/admin/layouts/AdminLayout', () => ({ default: () => null }));

vi.mock('@/features/marketing/components/contact/ContactModal', () => ({ default: () => null }));
vi.mock('@/features/marketing/components/services/ServiceRequestModal', () => ({ default: () => null }));
vi.mock('@/features/marketing/components/tools/ToolInstallModal', () => ({ default: () => null }));
vi.mock('@/features/marketing/components/bootcamp/BootcampAccessModal', () => ({ default: () => null }));

vi.mock('@/features/marketing/pages/PublicProfilePage', async () => {
  const { useParams } = await import('react-router-dom');
  return {
    default: () => {
      const { handle } = useParams<{ handle: string }>();
      const decoded = handle ?? '';
      const normalized = decoded.replace(/^@/, '');
      const needsRedirect = Boolean(normalized) && decoded !== `@${normalized}`;
      return (
        <div data-testid="public-profile" data-needs-redirect={needsRedirect}>
          {`handle:${decoded}`}
        </div>
      );
    },
  };
});

const renderRoute = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRouter />
    </MemoryRouter>,
  );

describe('public profile routes', () => {
  it('renders canonical /@handle without a redirect to itself', async () => {
    renderRoute('/@alice');

    const profile = await screen.findByTestId('public-profile');
    expect(profile).toHaveTextContent(/^handle:@alice$/);
    expect(profile).toHaveAttribute('data-needs-redirect', 'false');
    expect(screen.getByTestId('public-shell')).toBeInTheDocument();
  });

  it('keeps legacy /handle reachable and marks it for canonical redirect', async () => {
    renderRoute('/alice');

    const profile = await screen.findByTestId('public-profile');
    expect(profile).toHaveTextContent(/^handle:alice$/);
    expect(profile).toHaveAttribute('data-needs-redirect', 'true');
  });
});

describe('public documentation routes', () => {
  it('keeps tool docs inside the standard public shell', async () => {
    renderRoute('/docs/tools/anansi');

    expect(await screen.findByTestId('tool-doc')).toHaveTextContent('anansi');
    expect(screen.getByTestId('public-shell')).toBeInTheDocument();
  });
});
