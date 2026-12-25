import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { BookOpen, ShieldCheck } from 'lucide-react';
import SiteTopbar from '../SiteTopbar';

const items = [
  { key: 'home', label: 'Home', to: '/', icon: BookOpen },
  {
    key: 'practice',
    label: 'Practice',
    to: '/practice',
    icon: ShieldCheck,
    children: [
      { label: 'Labs', to: '/labs' },
      { label: 'Rooms', to: '/rooms' },
    ],
  },
];

const renderTopbar = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <SiteTopbar items={items} activeMatcher={(item, pathname) => item.to === pathname} />
    </MemoryRouter>,
  );

describe('SiteTopbar', () => {
  it('renders the brand as an accent mark tile on compact screens', () => {
    renderTopbar();

    const brand = screen.getByRole('link', { name: 'QYVORA home' });
    const mark = brand.firstElementChild?.firstElementChild as HTMLElement;
    expect(mark).toHaveClass('h-14', 'w-14', 'bg-accent', 'lg:hidden');
    expect(mark.querySelector('g')).toHaveAttribute('fill', 'var(--color-on-accent)');
  });

  it('swaps the compact mark for the accented wordmark plate on desktop', () => {
    render(
      <MemoryRouter>
        <SiteTopbar
          items={items}
          activeMatcher={() => false}
          logoSize="sm"
        />
      </MemoryRouter>,
    );

    const brand = screen.getByRole('link', { name: 'QYVORA home' });
    const wrapper = brand.firstElementChild as HTMLElement;
    const [mark, full] = Array.from(wrapper.children) as HTMLElement[];

    expect(mark).toHaveClass('h-10', 'w-10', 'bg-accent', 'lg:hidden');
    expect(full).toHaveClass('bg-accent', 'max-lg:hidden');
    expect(full.querySelector('svg[viewBox="350 415 880 140"]')).not.toBeNull();
  });

  it('puts the logo before the hamburger at the far left on every breakpoint', () => {
    const onMobileMenuOpen = vi.fn();
    render(
      <MemoryRouter>
        <SiteTopbar
          items={items}
          activeMatcher={() => false}
          onMobileMenuOpen={onMobileMenuOpen}
        />
      </MemoryRouter>,
    );

    const brand = screen.getByRole('link', { name: 'QYVORA home' });
    const hamburger = screen.getByRole('button', { name: /Open menu/i });
    expect(brand.compareDocumentPosition(hamburger) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(brand.className).not.toMatch(/(^|\s)hidden(\s|$)/);
  });

  it('can place the hamburger after the right slot for public navigation', () => {
    const onMobileMenuOpen = vi.fn();
    render(
      <MemoryRouter>
        <SiteTopbar
          items={items}
          activeMatcher={() => false}
          rightSlot={<a href="/register">Get started</a>}
          onMobileMenuOpen={onMobileMenuOpen}
          mobileMenuButtonPosition="end"
        />
      </MemoryRouter>,
    );

    const cta = screen.getByRole('link', { name: 'Get started' });
    const hamburger = screen.getByRole('button', { name: /Open menu/i });
    expect(cta.compareDocumentPosition(hamburger) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps nav links fill-free', () => {
    renderTopbar();

    const active = screen.getByRole('link', { name: 'Home' });
    expect(active).toHaveClass('text-text-primary');
    expect(active.className).not.toMatch(/(?:^|\s)bg-(?:surface|accent|canvas)/);
    expect(active.className).toContain('after:bg-accent');
  });

  it('renders plain items and dropdown items', () => {
    renderTopbar();

    const nav = within(screen.getByRole('navigation', { name: 'Primary' }));
    expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(nav.getByRole('button', { name: /Practice/i })).toBeInTheDocument();
  });

  it('opens and closes a dropdown', async () => {
    const user = userEvent.setup();
    renderTopbar();

    const trigger = screen.getByRole('button', { name: /Practice/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Labs' })).toHaveAttribute('href', '/labs');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(screen.queryByRole('menuitem', { name: 'Labs' })).not.toBeInTheDocument());
  });

  it('opens nested items in a separate flyout with ArrowRight and closes one level with Escape', async () => {
    const nestedItems = [
      {
        key: 'practice',
        label: 'Practice',
        icon: ShieldCheck,
        children: [
          {
            key: 'products',
            label: 'Products',
            icon: BookOpen,
            children: [{ label: 'QYVORA AI', to: '/ai' }],
          },
        ],
      },
    ];
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SiteTopbar items={nestedItems} activeMatcher={() => false} />
      </MemoryRouter>,
    );

    const trigger = screen.getByRole('button', { name: /Practice/i });
    await user.click(trigger);
    await waitFor(() => {
      expect(screen.getByRole('menuitem', { name: 'Products' })).toHaveFocus();
    });
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('menuitem', { name: 'QYVORA AI' })).toHaveAttribute('href', '/ai');

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('menuitem', { name: 'QYVORA AI' })).not.toBeInTheDocument();
    });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls the mobile menu trigger', async () => {
    const onMobileMenuOpen = vi.fn();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SiteTopbar
          items={items}
          activeMatcher={() => false}
          onMobileMenuOpen={onMobileMenuOpen}
        />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /Open menu/i }));
    expect(onMobileMenuOpen).toHaveBeenCalledTimes(1);
  });
});
