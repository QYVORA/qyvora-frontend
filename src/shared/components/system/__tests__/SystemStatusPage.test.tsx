import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SystemStatusPage, { SystemStatusRoutePage } from '../SystemStatusPage';
import {
  SYSTEM_STATUS_CONFIG,
  normalizeSystemStatusKey,
  type SystemStatusKey,
} from '@/shared/config/systemStatus';

describe('SystemStatusPage', () => {
  const states = Object.keys(SYSTEM_STATUS_CONFIG) as SystemStatusKey[];

  it.each(states)('renders the %s state from shared config', (state) => {
    const config = SYSTEM_STATUS_CONFIG[state];
    render(<SystemStatusPage state={state} seo={false} />);

    expect(screen.getByRole('heading', { level: 1, name: config.title })).toBeInTheDocument();
    expect(screen.getByText(config.eyebrow)).toBeInTheDocument();
    expect(
      screen.getByRole(config.primary.reload ? 'button' : 'link', { name: config.primary.label }),
    ).toBeInTheDocument();
  });

  it('uses a shared retry handler when one is supplied', () => {
    render(<SystemStatusPage state="500" onRetry={() => undefined} seo={false} />);

    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('falls back to 404 for an unknown route state', () => {
    render(
      <MemoryRouter initialEntries={['/status/unknown']}>
        <Routes>
          <Route path="/status/:state" element={<SystemStatusRoutePage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: SYSTEM_STATUS_CONFIG['404'].title }),
    ).toBeInTheDocument();
  });

  it('normalizes route state without case sensitivity', () => {
    expect(normalizeSystemStatusKey('MAINTENANCE')).toBe('maintenance');
    expect(normalizeSystemStatusKey('nope')).toBe('404');
    expect(normalizeSystemStatusKey(undefined)).toBe('404');
  });
});
