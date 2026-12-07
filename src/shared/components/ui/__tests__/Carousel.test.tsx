import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Carousel from '../Carousel';

vi.mock('motion/react', () => ({
  AnimatePresence: ({ children }: { children?: ReactNode }) => <>{children}</>,
  useReducedMotion: () => false,
  motion: {
    div: ({
      children,
      custom: _custom,
      variants: _variants,
      initial: _initial,
      animate: _animate,
      exit: _exit,
      transition: _transition,
      ...props
    }: { children?: ReactNode } & Record<string, unknown>) => <div {...props}>{children}</div>,
  },
}));

const ITEMS = [
  { id: '1', title: 'Alpha' },
  { id: '2', title: 'Beta' },
  { id: '3', title: 'Gamma' },
  { id: '4', title: 'Delta' },
];

describe('Carousel', () => {
  it('paginates cards in cards mode with accessible controls', () => {
    render(
      <Carousel
        items={ITEMS}
        keyOf={(item) => item.id}
        ariaLabel="Test cards"
        columns={{ base: 2, sm: 2, lg: 2 }}
        showCounter
        renderItem={(item) => <article>{item.title}</article>}
      />,
    );

    expect(screen.getByRole('region', { name: 'Test cards' })).toHaveAttribute('aria-roledescription', 'carousel');
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.queryByText('Gamma')).not.toBeInTheDocument();
    expect(screen.getByText('01 / 02')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText('Gamma')).toBeInTheDocument();
    expect(screen.getByText('Delta')).toBeInTheDocument();
  });

  it('supports showcase mode with 1-up slides and dot tabs', () => {
    const onIndexChange = vi.fn();
    render(
      <Carousel
        items={ITEMS}
        keyOf={(item) => item.id}
        variant="showcase"
        ariaLabel="Featured showcase"
        itemLabel={(item) => item.title}
        onIndexChange={onIndexChange}
        renderItem={(item) => <div>{item.title}</div>}
      />,
    );

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Go to slide 3: Gamma' }));
    expect(screen.getByText('Gamma')).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(2, 4);
  });

  it('hides navigation controls when all items fit on a single page', () => {
    render(
      <Carousel
        items={ITEMS.slice(0, 2)}
        keyOf={(item) => item.id}
        ariaLabel="Two items"
        columns={{ base: 3, sm: 3, lg: 3 }}
        renderItem={(item) => <div>{item.title}</div>}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Next slide' })).not.toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });
});
