import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PageHeader from '../PageHeader';

describe('PageHeader', () => {
  it('uses the canonical type-h1 token', () => {
    render(<PageHeader title="Dashboard" description="Your learning at a glance." />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveClass('type-h1');
    expect(heading.className).not.toMatch(/\btext-(?:3xl|4xl|5xl)\b/);
  });

  it('keeps the title accessible when text is hidden', () => {
    render(<PageHeader title="Settings" hideText titleId="settings-title" />);

    expect(screen.getByRole('heading', { level: 1, hidden: true })).toHaveAttribute(
      'id',
      'settings-title',
    );
  });
});
