import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PublicProfile from '../PublicProfilePage';
import { fetchPublicProfile } from '@/core/services/cp';
import { publicProfileResponseSchema } from '@/core/services/responseSchemas';

vi.mock('@/core/services/cp', () => ({
  fetchPublicProfile: vi.fn(),
}));

vi.mock('@/core/services/request', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

vi.mock('@/shared/components/SEO', () => ({
  default: () => null,
}));

const fetchProfile = vi.mocked(fetchPublicProfile);

describe('PublicProfilePage', () => {
  beforeEach(() => {
    fetchProfile.mockReset();
  });

  it('renders the not-found state for a schema-safe empty profile response', async () => {
    fetchProfile.mockResolvedValue(publicProfileResponseSchema.parse({}));

    render(
      <MemoryRouter initialEntries={['/@ghost']}>
        <Routes>
          <Route path="/:handle" element={<PublicProfile />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Operator Not Found' })).toBeInTheDocument();
    expect(screen.getByText(/does not exist/)).toBeInTheDocument();
  });

  it('renders the not-found state when the profile request fails', async () => {
    fetchProfile.mockRejectedValue(new Error('offline'));

    render(
      <MemoryRouter initialEntries={['/@ghost']}>
        <Routes>
          <Route path="/:handle" element={<PublicProfile />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Operator Not Found' })).toBeInTheDocument();
  });
});
