import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderAdminTab } from '@/features/admin/components/dashboard/__tests__/renderAdminTab';
import { BOOTCAMP_MODULES, HACKER_PROTOCOL_ID } from '@/features/admin/constants/bootcampModules';
import BootcampAccessPanel from '../BootcampAccessPanel';

const request = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: request }));

const panel = {
  bootcampStarted: true,
  unlockedModules: [1],
  enrolledStudents: 12,
  activeStudents: 4,
  currentModule: { moduleId: 1, title: 'Hacker Mindset', roomCount: 3 },
  nextModule: { moduleId: 2, title: 'Linux Foundations', roomCount: 4 },
  engagement: { studentsInCurrentModule: 2 },
};

const renderPanel = () => {
  const addToast = vi.fn();
  renderAdminTab(<BootcampAccessPanel addToast={addToast} />);
  return { addToast };
};

describe('BootcampAccessPanel', () => {
  beforeEach(() => {
    request.get.mockReset().mockResolvedValue({ data: panel });
    request.patch.mockReset().mockResolvedValue({
      data: {
        controlPanel: { bootcampStarted: true, unlockedModules: [1, 2] },
        access: { started: true, unlockedModules: [1, 2] },
      },
    });
  });

  it('renders safe defaults for an empty control-panel response', async () => {
    request.get.mockResolvedValueOnce({ data: {} });

    renderPanel();

    expect(await screen.findByText('Paused')).toBeTruthy();
    expect(screen.getByText(new RegExp(`0 of ${BOOTCAMP_MODULES.length} phases unlocked`))).toBeTruthy();
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  });

  it('renders an error state when the control panel cannot load', async () => {
    request.get.mockRejectedValueOnce(new Error('offline'));

    renderPanel();

    expect(await screen.findByText('Bootcamp control panel could not be loaded.')).toBeTruthy();
    expect(screen.getByText('Bootcamp control panel unavailable')).toBeTruthy();
  });

  it('toggles the live switch and reports the result', async () => {
    request.get.mockResolvedValueOnce({ data: { ...panel, bootcampStarted: false } });
    request.patch.mockResolvedValueOnce({
      data: {
        controlPanel: { bootcampStarted: true, unlockedModules: [1] },
        access: { started: true, unlockedModules: [1] },
      },
    });
    const { addToast } = renderPanel();
    const toggle = await screen.findByRole('switch');

    fireEvent.click(toggle);

    await waitFor(() =>
      expect(request.patch).toHaveBeenCalledWith('/admin/bootcamp/access', {
        bootcampId: HACKER_PROTOCOL_ID,
        started: true,
      }),
    );
    expect(addToast).toHaveBeenCalledWith('Bootcamp started', 'success');
    await waitFor(() => expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true'));
  });

  it('unlocks the next phase and updates the phase count', async () => {
    const { addToast } = renderPanel();
    const unlock = await screen.findByRole('button', { name: /Unlock next phase/ });

    fireEvent.click(unlock);

    await waitFor(() =>
      expect(request.patch).toHaveBeenCalledWith('/admin/bootcamp/access', {
        bootcampId: HACKER_PROTOCOL_ID,
        unlockNext: true,
      }),
    );
    expect(addToast).toHaveBeenCalledWith('Module unlocked', 'success');
    expect(await screen.findByText(new RegExp(`2 of ${BOOTCAMP_MODULES.length} phases unlocked`))).toBeTruthy();
  });
});
