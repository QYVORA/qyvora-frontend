import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import ShareSection from '../ShareSection';

const get = vi.fn();

vi.mock('@/core/services/request', () => ({
  default: { get: (...args: unknown[]) => get(...args) },
}));

const REFERRAL_LINK = 'https://qyvora.org/register?ref=ABCD2345';

describe('ShareSection', () => {
  let openSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    get.mockReset().mockResolvedValue({ data: { link: REFERRAL_LINK } });
    openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    openSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it('renders the share panel with the achievement image and platform buttons', async () => {
    render(<ShareSection roomTitle="SQL Injection" cpEarned={120} />);

    expect(
      screen.getByRole('img', { name: 'QYVORA achievement image for SQL Injection' }),
    ).toBeTruthy();
    expect(screen.getByText('Share your win')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Share on X' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Share on LinkedIn' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Share on Facebook' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Download image' })).toBeTruthy();
    await waitFor(() => expect(get).toHaveBeenCalledWith('/student/referral'));
  });

  it('opens the X intent with the fetched referral link', async () => {
    render(<ShareSection roomTitle="SQL Injection" cpEarned={120} />);

    const button = await screen.findByRole('button', { name: 'Share on X' });
    await waitFor(() => expect(get).toHaveBeenCalledWith('/student/referral'));

    button.click();

    expect(openSpy).toHaveBeenCalledWith(
      expect.stringContaining('ABCD2345'),
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('falls back to the plain register page when referral stats are unavailable', async () => {
    get.mockReset().mockRejectedValue(new Error('offline'));
    render(<ShareSection roomTitle="Web Recon" cpEarned={80} />);

    const button = await screen.findByRole('button', { name: 'Share on LinkedIn' });
    await waitFor(() => expect(get).toHaveBeenCalledWith('/student/referral'));

    button.click();

    expect(openSpy).toHaveBeenCalledWith(
      expect.stringContaining(encodeURIComponent(`${window.location.origin}/register`)),
      '_blank',
      'noopener,noreferrer',
    );
  });
});
