import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BetaPage from '../BetaPage';

vi.mock('@/shared/components/SEO', () => ({
  default: () => null,
}));

const renderBeta = () =>
  render(
    <MemoryRouter>
      <BetaPage />
    </MemoryRouter>,
  );

describe('BetaPage', () => {
  it('renders only beta products', () => {
    renderBeta();

    expect(screen.getByRole('heading', { level: 1, name: /explore what we're building/i })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Frameworks' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'AI and intelligence tools' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'QYVORA AI beta' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'AKSUM' })).toBeTruthy();
    expect(screen.getAllByText('Beta').length).toBeGreaterThan(0);
    expect(screen.queryByText('Available')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'QYVORA Analytics Tool' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'ANANSI' })).toBeNull();
  });

  it('uses the real QYVORA AI logo instead of a fallback icon', () => {
    renderBeta();

    const logo = screen.getByRole('img', { name: 'QYVORA AI beta logo' });
    expect(logo).toHaveAttribute('src', '/images/qyvora-ai-main-logo.webp');
    expect(logo).toHaveClass('object-contain');
  });

  it('does not present internal packages as standalone public products', () => {
    renderBeta();

    expect(screen.queryByRole('heading', { name: /qyvora-common/i })).toBeNull();
  });

  it('links beta products with destinations', () => {
    renderBeta();

    expect(screen.getAllByRole('link', { name: /QYVORA AI beta/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /AKSUM/i }).length).toBeGreaterThan(0);
  });
});
