import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PublicShell from '../PublicShell';

vi.mock('@/shared/components/layout/PublicNavigation', () => ({
  default: () => <div>Public navigation</div>,
}));
vi.mock('@/shared/components/layout/PublicFooter', () => ({
  default: () => <div>Public footer</div>,
}));
vi.mock('@/shared/components/layout/PwaStatus', () => ({ default: () => <div>PWA status</div> }));
vi.mock('@/shared/components/ConsentBanner', () => ({ default: () => <div>Consent</div> }));
vi.mock('@/shared/components/CommunityPopup', () => ({ default: () => <div>Community</div> }));

function renderShell(featureNoticeDismissLabel = 'Dismiss feature notice') {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          element={
            <PublicShell
              featureNotice="New feature is planned"
              featureNoticeDismissLabel={featureNoticeDismissLabel}
            />
          }
        >
          <Route index element={<div>Page content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('PublicShell feature notice', () => {
  it('renders feature messages in an inline top strip inside the document flow', () => {
    const { container } = renderShell();
    const strip = screen.getByRole('status');

    expect(strip).toHaveTextContent('New feature is planned');
    expect(strip).toHaveAttribute('data-message-type', 'coming-soon');
    expect(strip.closest('#main-content')).toBeInTheDocument();
    expect(strip.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);
    expect(container.querySelector('.fixed')).toBeNull();
  });

  it('dismisses the feature strip without using a popup', () => {
    renderShell();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss feature notice' }));

    expect(screen.queryByText('New feature is planned')).not.toBeInTheDocument();
  });
});
