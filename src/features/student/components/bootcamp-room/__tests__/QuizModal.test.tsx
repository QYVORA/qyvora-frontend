import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { mockGet, mockPost, mockAddToast } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockAddToast: vi.fn(),
}));

vi.mock('@/core/services/request', () => ({
  default: {
    get: mockGet,
    post: mockPost,
  },
}));

vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

vi.mock('@/shared/components/Dobia', () => ({ default: () => null }));

import QuizModal from '../QuizModal';

describe('QuizModal submission guard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({
      data: {
        success: true,
        questions: [
          { id: 'q1', text: 'Which option?', options: ['First', 'Second'] },
          { id: 'q2', text: 'Which other option?', options: ['Third', 'Fourth'] },
        ],
      },
    });
    mockPost.mockResolvedValue({
      data: { score: 100, passed: true, reward: { points: 0 } },
    });
  });

  it('allows a valid retry after an incomplete submission attempt', async () => {
    render(
      <QuizModal
        inline
        moduleId="m1"
        roomId="r1"
        courseId="c1"
        onClose={vi.fn()}
        onPassed={vi.fn()}
      />,
    );

    await screen.findByText('Which option?');
    const submitButton = screen.getByRole('button', { name: 'Submit Quiz' });
    expect(submitButton).toBeDisabled();
    const reactPropsKey = Object.keys(submitButton).find((key) => key.startsWith('__reactProps$'));
    if (!reactPropsKey) throw new Error('React props not found on submit button');
    const reactProps = (submitButton as unknown as Record<string, { onClick: () => void }>)[reactPropsKey];
    await reactProps.onClick();
    expect(mockAddToast).toHaveBeenCalledWith('Answer all questions before submitting.', 'error');
    expect(mockPost).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'A.First' }));
    fireEvent.click(screen.getByRole('button', { name: 'A.Third' }));
    fireEvent.click(submitButton);

    await waitFor(() => expect(mockPost).toHaveBeenCalledTimes(1));
    expect(mockPost).toHaveBeenCalledWith('/student/quiz', {
      type: 'room',
      moduleId: 'm1',
      roomId: 'r1',
      courseId: 'c1',
      answers: { q1: 0, q2: 0 },
    });
  });

  it('shows a correct notice after a passing submission', async () => {
    const user = userEvent.setup();
    render(
      <QuizModal inline moduleId="m1" roomId="r1" courseId="c1" onClose={vi.fn()} onPassed={vi.fn()} />,
    );

    await screen.findByText('Which option?');
    await user.click(screen.getByRole('button', { name: 'A.First' }));
    await user.click(screen.getByRole('button', { name: 'A.Third' }));
    await user.click(screen.getByRole('button', { name: 'Submit Quiz' }));

    expect(await screen.findByText('Correct')).toBeInTheDocument();
    expect(
      screen.getByText(/Passed · \+0 CP earned|Passed · Complete the room to earn CP/).closest(
        '[data-message-type="success"]',
      ),
    ).not.toBeNull();
    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith(expect.stringMatching(/Quiz passed/), 'success'),
    );
  });

  it('shows a retry notice after a failing submission', async () => {
    mockPost.mockResolvedValue({ data: { score: 40, passed: false, reward: { points: 0 } } });
    const user = userEvent.setup();
    render(
      <QuizModal inline moduleId="m1" roomId="r1" courseId="c1" onClose={vi.fn()} onPassed={vi.fn()} />,
    );

    await screen.findByText('Which option?');
    await user.click(screen.getByRole('button', { name: 'A.First' }));
    await user.click(screen.getByRole('button', { name: 'A.Third' }));
    await user.click(screen.getByRole('button', { name: 'Submit Quiz' }));

    expect(await screen.findByText('Retry')).toBeInTheDocument();
    expect(
      screen.getByText(/Try Again · Review the content/).closest('[data-message-type="warning"]'),
    ).not.toBeNull();
    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith('Score: 40% · need 70% to pass', 'info'),
    );
  });
});
