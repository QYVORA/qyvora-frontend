import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { InlineCard, type InlineCardType } from '..';

const CARD_TYPES: InlineCardType[] = ['beta', 'coming-soon'];

describe('InlineCard', () => {
  it.each(CARD_TYPES)('renders %s as a flat rounded card', (type) => {
    const { container } = render(
      <InlineCard
        type={type}
        label={`${type} label`}
        title={`${type} title`}
        description={`${type} description`}
        action={<button type="button">Open</button>}
      />,
    );

    const card = container.firstElementChild as HTMLElement;

    expect(card).toHaveClass('rounded-2xl');
    expect(screen.getByText(`${type} label`)).toBeInTheDocument();
    expect(screen.getByText(`${type} title`)).toBeInTheDocument();
    expect(screen.getByText(`${type} description`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
    expect(card.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);
  });

  it('does not add popup chrome', () => {
    const { container } = render(
      <InlineCard type="beta" title="Beta title" description="Beta description" />,
    );
    const card = container.firstElementChild as HTMLElement;

    expect(card.className).not.toMatch(/\b(?:rounded-xl|rounded-3xl|shadow-lg|shadow-2xl)\b/);
  });
});
