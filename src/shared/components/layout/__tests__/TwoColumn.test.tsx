import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TwoColumn from '../TwoColumn';

describe('TwoColumn', () => {
  it('stretches profile rails from lg so sticky asides have scroll room', () => {
    render(
      <TwoColumn split="profile">
        <aside data-testid="rail" />
        <main data-testid="main" />
      </TwoColumn>,
    );

    const grid = screen.getByTestId('rail').parentElement;
    expect(grid).toHaveClass('items-start', 'lg:items-stretch');
  });

  it('keeps non-profile splits start-aligned at every width', () => {
    render(
      <TwoColumn split="dash">
        <div data-testid="main" />
        <aside data-testid="rail" />
      </TwoColumn>,
    );

    const grid = screen.getByTestId('main').parentElement;
    expect(grid).toHaveClass('items-start');
    expect(grid).not.toHaveClass('lg:items-stretch');
  });
});
