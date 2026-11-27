import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WalkthroughStep, ProgressiveHintLevel } from './WalkthroughStep';

const mockFlagSubmit = vi.fn<
  (step: string, flag: string) => Promise<{ correct: boolean; alreadySolved?: boolean }>
>();
const onComplete = vi.fn();

const { mockSpendCp, ownedSkus } = vi.hoisted(() => ({
  mockSpendCp: vi.fn(),
  ownedSkus: [] as string[],
}));

vi.mock('@/core/services/cp', () => ({
  fetchCpCatalog: vi.fn().mockResolvedValue([]),
  fetchCpEntitlements: vi.fn(async () => ownedSkus.map((sku) => ({
    sku,
    resourceId: 'step-1',
    expiresAt: null,
  }))),
  getCatalogPrice: (_items: unknown, _sku: string, fallback: number) => fallback,
  hasEntitlement: (items: { sku: string; resourceId: string | null }[], sku: string, resourceId?: string) =>
    items.some((item) => item.sku === sku && (resourceId === undefined || item.resourceId === null || item.resourceId === resourceId)),
  hintSku: (level: 2 | 3) => `hint:level${level}`,
  spendCp: mockSpendCp,
}));

vi.mock('@/shared/components/courses/markdown/CodeBlockRenderer', () => ({
  EducationalMarkdownRenderer: ({ text }: { text: string }) => (
    <div data-testid="narrative">{text}</div>
  ),
}));

function renderStep(overrides: Partial<Parameters<typeof WalkthroughStep>[0]> = {}) {
  return render(
    <WalkthroughStep
      stepIndex={0}
      title="Reconnaissance"
      narrative="Start with enumeration."
      mission="Find the open port."
      objectives={['Scan the target', 'Identify the service']}
      evidence={['[+] port 8080 open']}
      reflection="Note what you learned."
      hint="Try nmap."
      isLocked={false}
      isCompleted={false}
      isActive
      flagId="step-1"
      labId="password-lab"
      onFlagSubmit={mockFlagSubmit}
      onComplete={onComplete}
      {...overrides}
    />,
  );
}

beforeEach(() => {
  mockFlagSubmit.mockReset();
  onComplete.mockReset();
  mockSpendCp.mockReset();
  ownedSkus.length = 0;
  mockSpendCp.mockImplementation(async (sku: string, resourceId?: string) => {
    ownedSkus.push(sku);
    return {
      success: true,
      balance: 20,
      entitlement: { sku, resourceId: resourceId ?? 'step-1', expiresAt: null },
      receipt: null,
    };
  });
});

describe('WalkthroughStep — content rendering', () => {
  it('renders mission, objectives, narrative, evidence and reflection', async () => {
    await act(async () => {
      renderStep();
    });
    expect(screen.getByText('Find the open port.')).toBeInTheDocument();
    expect(screen.getByText('Scan the target')).toBeInTheDocument();
    expect(screen.getByText('Identify the service')).toBeInTheDocument();
    expect(screen.getByTestId('narrative')).toHaveTextContent('Start with enumeration.');
    expect(screen.getByText('[+] port 8080 open')).toBeInTheDocument();
    expect(screen.getByText('Note what you learned.')).toBeInTheDocument();
  });
});

describe('WalkthroughStep — flag feedback', () => {
  it('reports a submitted step and shows the completion state on a correct flag', async () => {
    mockFlagSubmit.mockResolvedValue({ correct: true });
    renderStep();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Submit flag'), 'QYVORA-ok');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(mockFlagSubmit).toHaveBeenCalledWith('step-1', 'QYVORA-ok'));
    expect(onComplete).toHaveBeenCalledWith('step-1');
    expect(await screen.findByText('Step completed')).toBeInTheDocument();
  });

  it('submits on Enter key', async () => {
    mockFlagSubmit.mockResolvedValue({ correct: true });
    renderStep();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Submit flag'), 'QYVORA-flag');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(mockFlagSubmit).toHaveBeenCalledWith('step-1', 'QYVORA-flag'));
  });

  it('shows an error and does not complete on an incorrect flag', async () => {
    mockFlagSubmit.mockResolvedValue({ correct: false });
    renderStep();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Submit flag'), 'QYVORA{wrong}');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Incorrect flag. Try again.')).toBeInTheDocument();
    expect(
      screen.getByText('Incorrect flag. Try again.').closest('[data-message-type="warning"]'),
    ).not.toBeNull();
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.queryByText('Step completed')).not.toBeInTheDocument();
  });

  it('handles a failed submission gracefully without completing', async () => {
    mockFlagSubmit.mockRejectedValue(new Error('network'));
    renderStep();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Submit flag'), 'QYVORA{x}');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Submission failed.')).toBeInTheDocument();
    expect(
      screen.getByText('Submission failed.').closest('[data-message-type="error"]'),
    ).not.toBeNull();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('shows an invalid notice when the flag field is empty', async () => {
    renderStep();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Enter a flag before submitting.')).toBeInTheDocument();
    expect(mockFlagSubmit).not.toHaveBeenCalled();
  });

  it('shows an already-solved notice for a repeated flag', async () => {
    mockFlagSubmit.mockResolvedValue({ correct: true, alreadySolved: true });
    renderStep();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Submit flag'), 'QYVORA-done');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('This flag was already accepted.')).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalled();
  });

  it('hides the flag input when skipFlag is set', async () => {
    await act(async () => {
      renderStep({ skipFlag: true } as never);
    });
    expect(screen.queryByLabelText('Submit flag')).not.toBeInTheDocument();
  });

  it('hides the flag input on an already-completed step', async () => {
    await act(async () => {
      renderStep({ isCompleted: true } as never);
    });
    expect(screen.queryByLabelText('Submit flag')).not.toBeInTheDocument();
  });
});

describe('WalkthroughStep — hint reveals', () => {
  it('reveals the single legacy hint on demand', async () => {
    renderStep();
    const user = userEvent.setup();
    expect(screen.queryByText('Try nmap.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Need a hint?' }));
    expect(screen.getByText('Try nmap.')).toBeInTheDocument();
  });

  it('shows the first two progressive hints for free and sells deeper hints', async () => {
    const progressiveHints: ProgressiveHintLevel[] = [
      { level: 1, content: 'Think about ports.' },
      { level: 2, content: 'Try nmap -p 8080.' },
      { level: 3, content: 'Check the service banner.' },
      { level: 4, content: 'Look for the default credential.' },
    ];
    renderStep({ progressiveHints } as never);
    const user = userEvent.setup();
    expect(screen.getByText('Think about ports.')).toBeInTheDocument();
    expect(screen.getByText('Try nmap -p 8080.')).toBeInTheDocument();
    expect(screen.queryByText('Check the service banner.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reveal for 5 CP' }));
    expect(await screen.findByText('Check the service banner.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reveal for 10 CP' })).toBeInTheDocument();
    expect(mockSpendCp).toHaveBeenCalledWith('hint:level2', 'step-1');
  });
});