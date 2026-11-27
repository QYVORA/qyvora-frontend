import type { SVGProps } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CpAmount, PhaseTag, ProgrammeMark, StreakCount } from '../index';

const DedicatedMark = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" {...props}>
    <circle cx="8" cy="8" r="4" />
  </svg>
);

describe('CpAmount', () => {
  it('renders the official CP logo with an accessible value in the full variant', () => {
    const { container } = render(<CpAmount value={1250} />);

    expect(container.querySelector('img')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1,250 CP' })).toBeInTheDocument();
    expect(screen.queryByText('CP')).not.toBeInTheDocument();
  });

  it('falls back to text only in the compact variant', () => {
    const { container } = render(<CpAmount value={1250} variant="compact" />);

    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getByText('1,250 CP')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1,250 CP' })).toBeInTheDocument();
  });

  it('uses a caller-provided accessible label', () => {
    render(<CpAmount value={25} ariaLabel="Wallet balance: 25 CP" />);

    expect(screen.getByRole('img', { name: 'Wallet balance: 25 CP' })).toBeInTheDocument();
  });
});

describe('StreakCount', () => {
  it('renders a lucide flame with an accessible streak label', () => {
    const { container } = render(<StreakCount days={7} />);

    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '7 day streak' })).toBeInTheDocument();
  });
});

describe('PhaseTag', () => {
  it('renders a bootcamp phase chip with an accessible label and existing tokens', () => {
    render(<PhaseTag phase={2} />);

    const tag = screen.getByText('Phase 2');
    expect(tag).toHaveAttribute('aria-label', 'Phase 2');
    expect(tag.className).toContain('border-border-subtle');
    expect(tag.className).not.toMatch(/\b(?:bg|text|border)-(?:accent|warning|info|danger|success)\b/);
  });
});

describe('ProgrammeMark', () => {
  it('renders a dedicated SVG mark with an accessible label', () => {
    const { container } = render(
      <ProgrammeMark Mark={DedicatedMark} ariaLabel="HPB programme mark" />,
    );

    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('img', { name: 'HPB programme mark' })).toBeInTheDocument();
  });
});
