import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PublicNavigation from '../PublicNavigation';

const auth = vi.hoisted(() => ({
  user: null as null | { username: string; email: string; cp: number; rank: string },
  logout: vi.fn(),
}));

vi.mock('@/core/contexts/AuthContext', () => ({
  useAuth: () => auth,
}));

vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn(), clearToasts: vi.fn() }),
}));

const renderNav = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <PublicNavigation />
    </MemoryRouter>,
  );

beforeEach(() => {
  auth.user = null;
});

describe('PublicNavigation', () => {
  it('shows log in and get started for logged-out visitors, never a dashboard button', () => {
    renderNav();

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '/register');
    expect(screen.queryByRole('button', { name: /Dashboard/i })).not.toBeInTheDocument();
  });

  it('places get started immediately before the hamburger on mobile widths', () => {
    renderNav();

    const logo = screen.getByRole('link', { name: 'QYVORA home' });
    expect(logo.firstElementChild?.firstElementChild).toHaveClass('h-10', 'w-10', 'bg-accent', 'lg:hidden');
    const cta = screen.getByRole('link', { name: 'Get started' });
    const hamburger = screen.getByRole('button', { name: /Open menu/i });

    expect(logo.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(cta.compareDocumentPosition(hamburger) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('links group labels to their hubs', () => {
    renderNav();

    expect(screen.getByRole('link', { name: 'Learn' })).toHaveAttribute('href', '/learn');
    expect(screen.getByRole('link', { name: 'Services' })).toHaveAttribute('href', '/services');
    expect(screen.getByRole('link', { name: 'Tools' })).toHaveAttribute('href', '/tools');
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    expect(screen.getByRole('link', { name: 'Company' })).toHaveAttribute('href', '/about');
  });

  it('groups HPB and QOSE under one Bootcamps submenu', async () => {
    const user = userEvent.setup();
    renderNav('/learn');

    await user.click(screen.getByRole('button', { name: /Learn/i }));

    const bootcamps = await screen.findByRole('menuitem', { name: /^Bootcamps/ });
    expect(bootcamps).toHaveAttribute('aria-haspopup', 'menu');

    await user.click(bootcamps);

    expect(await screen.findByRole('menuitem', { name: 'All Bootcamps' })).toHaveAttribute('href', '/learn?tab=bootcamp');
    expect(screen.getByRole('menuitem', { name: /HPB Bootcamp/ })).toHaveAttribute('href', '/learn/hpb');
    expect(screen.getByRole('menuitem', { name: /QOSE Bootcamp/ })).toHaveAttribute('href', '/learn/qose');
  });

  it('opens the tools domains in a separate flyout panel', async () => {
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole('button', { name: /Tools/i }));
    const domain = screen.getByRole('menuitem', { name: /Web & OSINT/i });
    await user.click(domain);

    const toolItem = await screen.findByRole('menuitem', { name: /Anansi/i });
    expect(within(toolItem).getByRole('img', { name: 'Anansi logo' })).toHaveAttribute('src');
  });

  it('keeps tools, docs, and AI in separate groups', async () => {
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole('button', { name: /Tools/i }));

    expect(screen.getByRole('menuitem', { name: 'All tools' })).toHaveAttribute('href', '/tools');
    expect(screen.queryByRole('menuitem', { name: /Qyvora AI/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /Documentation/i })).not.toBeInTheDocument();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: /Platform/i }));
    expect(await screen.findByRole('menuitem', { name: /Qyvora AI/i })).toHaveAttribute('href', '/ai');
  });

  it('omits internal products from the tools dropdown', async () => {
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole('button', { name: /Tools/i }));
    await user.click(await screen.findByRole('menuitem', { name: /Web & OSINT/i }));

    expect(await screen.findByRole('menuitem', { name: /Anansi/i })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /qyvora-common/i })).not.toBeInTheDocument();
  });

  it('uses the official CyberPoints logo in the Platform dropdown', async () => {
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole('button', { name: /Platform/i }));

    expect(await screen.findByRole('img', { name: 'CyberPoints logo' })).toHaveAttribute('src');
  });

  it('marks the owning group active for the Qyvora AI route', async () => {
    const user = userEvent.setup();
    renderNav('/ai');

    const trigger = screen.getByRole('button', { name: /Platform/i });
    expect(trigger).toHaveClass('text-text-primary');

    await user.click(trigger);
    expect(await screen.findByRole('menuitem', { name: /Qyvora AI/i })).toHaveAttribute('href', '/ai');
  });

  it('shows the avatar menu for logged-in visitors', async () => {
    auth.user = { username: 'operator', email: 'operator@example.com', cp: 420, rank: 'Operator' };
    const user = userEvent.setup();
    renderNav('/');

    await user.click(screen.getByRole('button', { name: /Account menu/i }));

    expect(screen.getByRole('menuitem', { name: /View profile/i })).toHaveAttribute('href', '/dashboard/profile');
    expect(screen.getByRole('menuitem', { name: /Dashboard/i })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('menuitem', { name: /Log out/i })).toBeInTheDocument();
  });

  it('shows the logo and signed-in identity in the full-screen public menu', async () => {
    auth.user = { username: 'operator', email: 'operator@example.com', cp: 420, rank: 'Operator' };
    const user = userEvent.setup();
    renderNav('/');

    await user.click(screen.getByRole('button', { name: /Open menu/i }));

    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(within(dialog).getByRole('link', { name: /QYVORA home/i })).toHaveAttribute('href', '/');
    expect(within(dialog).getByRole('button', { name: /Learn/i })).toHaveClass('min-h-[56px]');
    expect(within(dialog).getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');

    await user.click(within(dialog).getByRole('button', { name: /operator/i }));
    expect(within(dialog).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard');
    expect(within(dialog).getByRole('link', { name: 'View profile' })).toHaveAttribute('href', '/dashboard/profile');
    expect(within(dialog).getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  it('shows only the logo in the full-screen menu for logged-out visitors', async () => {
    const user = userEvent.setup();
    renderNav('/');

    await user.click(screen.getByRole('button', { name: /Open menu/i }));

    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    const home = within(dialog).getByRole('link', { name: /QYVORA home/i });
    expect(home).toHaveAttribute('href', '/');
    expect(within(home).getByRole('img', { name: 'QYVORA' })).toBeInTheDocument();
    expect(home.firstElementChild?.className).toMatch(/bg-accent/);
    expect(within(dialog).queryByRole('button', { name: /operator/i })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('renders tool registry logos in the public mobile dropdown', async () => {
    const user = userEvent.setup();
    renderNav('/');

    await user.click(screen.getByRole('button', { name: /Open menu/i }));
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    await user.click(within(dialog).getByRole('button', { name: /Tools/i }));
    await user.click(within(dialog).getByRole('button', { name: /Web & OSINT/i }));

    expect(within(dialog).getByRole('img', { name: 'Anansi logo' })).toHaveAttribute('src');
  });

  it('omits the dashboard item when already inside the dashboard', async () => {
    auth.user = { username: 'operator', email: 'operator@example.com', cp: 420, rank: 'Operator' };
    const user = userEvent.setup();
    renderNav('/dashboard');

    await user.click(screen.getByRole('button', { name: /Account menu/i }));

    expect(screen.getByRole('menuitem', { name: /View profile/i })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /^Dashboard$/i })).not.toBeInTheDocument();
  });
});
