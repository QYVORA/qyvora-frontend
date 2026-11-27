import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { mockSpendCp, mockFetchExamQuestions, mockSubmitExamAnswer } = vi.hoisted(() => ({
  mockSpendCp: vi.fn(),
  mockFetchExamQuestions: vi.fn(),
  mockSubmitExamAnswer: vi.fn(),
}));

vi.mock('@/core/services/cp', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/core/services/cp')>(),
  spendCp: mockSpendCp,
}));
vi.mock('@/core/services/exams', () => ({
  fetchExamQuestions: mockFetchExamQuestions,
  submitExamAnswer: mockSubmitExamAnswer,
}));

import CpPurchaseButton from '@/shared/components/cp/CpPurchaseButton';
import PracticalExamPanel from '@/shared/components/exams/PracticalExamPanel';

beforeEach(() => {
  mockSpendCp.mockReset();
  mockFetchExamQuestions.mockReset();
  mockSubmitExamAnswer.mockReset();
});

describe('CpPurchaseButton', () => {
  it('confirms the purchase and shows server failure feedback', async () => {
    mockSpendCp.mockResolvedValue({ success: false, balance: 0, entitlement: null, receipt: null });
    render(<CpPurchaseButton sku="lab:privesc" price={25} balance={25} />);

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Unlock' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Spend 25 CP' }));

    expect(await screen.findByText(/Purchase failed/)).toBeInTheDocument();
    expect(
      screen.getByText(/Purchase failed/).closest('[data-message-type="error"]'),
    ).not.toBeNull();
    expect(mockSpendCp).toHaveBeenCalledWith('lab:privesc', undefined);
  });

  it('shows success feedback after a purchase', async () => {
    mockSpendCp.mockResolvedValue({ success: true, balance: 0, entitlement: null, receipt: null });
    render(<CpPurchaseButton sku="lab:privesc" price={25} balance={25} />);

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Unlock' }));
    await user.click(screen.getByRole('button', { name: 'Spend 25 CP' }));

    expect(await screen.findByText('Purchased for 25 CP.')).toBeInTheDocument();
    expect(
      screen.getByText('Purchased for 25 CP.').closest('[data-message-type="success"]'),
    ).not.toBeNull();
  });

  it('shows an info notice when the item is already owned', async () => {
    mockSpendCp.mockResolvedValue({
      success: true,
      alreadyOwned: true,
      balance: 25,
      entitlement: null,
      receipt: null,
    });
    render(<CpPurchaseButton sku="lab:privesc" price={25} balance={25} />);

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Unlock' }));
    await user.click(screen.getByRole('button', { name: 'Spend 25 CP' }));

    expect(await screen.findByText('Already unlocked. No CP was spent.')).toBeInTheDocument();
    expect(
      screen.getByText('Already unlocked. No CP was spent.').closest('[data-message-type="info"]'),
    ).not.toBeNull();
  });

  it('surfaces specific server spend errors', async () => {
    mockSpendCp.mockRejectedValue({ response: { data: { code: 'balance_unavailable' } } });
    render(<CpPurchaseButton sku="private_lab" price={25} balance={25} />);

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Unlock' }));
    await user.click(screen.getByRole('button', { name: 'Spend 25 CP' }));

    expect(await screen.findByText(/temporarily unavailable/)).toBeInTheDocument();
  });
});

describe('PracticalExamPanel', () => {
  it('renders nothing when the endpoint falls back to no questions', async () => {
    mockFetchExamQuestions.mockResolvedValue({ success: false, questions: [] });
    const { container } = render(<PracticalExamPanel roomId="room-1" />);

    await waitFor(() => expect(screen.queryByText('Practical exam')).not.toBeInTheDocument());
    expect(container).toBeEmptyDOMElement();
  });

  it('submits an answer and shows the server verdict', async () => {
    mockFetchExamQuestions.mockResolvedValue({
      success: true,
      questions: [{ id: 'q-1', prompt: 'Run the scan', type: 'command', hint: 'Use nmap', order: 1 }],
    });
    mockSubmitExamAnswer.mockResolvedValue({ success: true, correct: true, completed: false });
    render(<PracticalExamPanel roomId="room-1" />);

    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('1. Run the scan'), 'nmap -sV');
    await user.click(screen.getByRole('button', { name: 'Submit answer' }));

    expect(await screen.findByText('Correct')).toBeInTheDocument();
    expect(
      screen.getByText('Correct answer accepted.').closest('[data-message-type="success"]'),
    ).not.toBeNull();
    expect(mockSubmitExamAnswer).toHaveBeenCalledWith('room-1', 'q-1', 'nmap -sV');
  });
});
