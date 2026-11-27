import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { QyvoraMark } from '../QyvoraMark';

describe('QyvoraMark purpose', () => {
  it('keeps the default accent mark without purpose sizing', () => {
    const { container } = render(<QyvoraMark />);
    const mark = container.querySelector('svg');

    expect(mark).toHaveAttribute('role', 'img');
    expect(mark).toHaveAttribute('aria-label', 'QYVORA');
    expect(mark).not.toHaveClass('h-4', 'h-6');
    expect(mark?.querySelector('g')).toHaveAttribute('fill', 'var(--color-accent)');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it('renders the community mark at its documented size', () => {
    const { container } = render(<QyvoraMark aria-label="Community" purpose="community" />);
    const mark = container.querySelector('svg');

    expect(mark).toHaveAttribute('aria-label', 'Community');
    expect(mark).toHaveClass('h-6', 'w-6');
    expect(mark?.querySelector('g')).toHaveAttribute('fill', 'var(--color-accent)');
  });

  it('renders the metric mark at its documented size', () => {
    const { container } = render(<QyvoraMark purpose="metric" />);
    const mark = container.querySelector('svg');

    expect(mark).toHaveClass('h-4', 'w-4');
    expect(mark?.querySelector('g')).toHaveAttribute('fill', 'var(--color-accent)');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{6}/i);
  });
});
