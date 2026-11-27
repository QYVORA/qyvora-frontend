import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import Logo from '../Logo';

describe('Logo purpose', () => {
  it('keeps the default wordmark behavior', () => {
    const { container } = render(<Logo />);

    expect(container.firstElementChild).toHaveClass('w-[234px]');
    expect(container.querySelector('svg[viewBox="0 0 1536 1024"]')).not.toBeNull();
    expect(container.querySelector('svg[viewBox="0 0 699 510"]')).toBeNull();
    expect(container.querySelector('g')).toHaveAttribute('fill', 'var(--color-accent)');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it('renders the navigation tile with an on-accent mark', () => {
    const { container } = render(<Logo purpose="navigation" />);

    expect(container.firstElementChild).toHaveClass('h-14', 'w-14', 'bg-accent');
    expect(container.querySelector('svg[viewBox="0 0 699 510"]')).not.toBeNull();
    expect(container.querySelector('g')).toHaveAttribute('fill', 'var(--color-on-accent)');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it('renders the loader mark with the accent token', () => {
    const { container } = render(<Logo purpose="loader" />);

    expect(container.firstElementChild).toHaveClass('w-[70px]');
    expect(container.querySelector('svg[viewBox="0 0 699 510"]')).not.toBeNull();
    expect(container.querySelector('svg[viewBox="0 0 1536 1024"]')).toBeNull();
    expect(container.querySelector('g')).toHaveAttribute('fill', 'var(--color-accent)');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{6}/i);
  });
});
