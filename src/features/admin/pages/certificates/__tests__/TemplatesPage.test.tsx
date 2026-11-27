import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TemplatesPage from '../TemplatesPage';

const toast = vi.hoisted(() => ({ addToast: vi.fn() }));
const consoleLog = vi.hoisted(() => vi.fn());

vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => toast }));

vi.mock('@/shared/components/certificates/CertificateFrame', async () => {
  const React = await import('react');
  return {
    default: React.forwardRef<HTMLDivElement, {
      data: { recipientName: string; programName: string; credentialId: string };
      config: { program: string; orientation: string; name: string };
    }>(({ data, config }, ref) =>
      React.createElement(
        'div',
        { ref, 'data-testid': `frame-${config.program}` },
        `${data.recipientName} | ${data.programName} | ${config.orientation} | ${config.name} | ${data.credentialId}`,
      ),
    ),
  };
});

vi.mock('@/shared/components/certificates/CertificateExportActions', () => ({
  default: ({ program, orientation }: { program: string; orientation: string }) =>
    <div data-testid={`export-${program}`}>{`${program} ${orientation}`}</div>,
}));

describe('TemplatesPage', () => {
  beforeEach(() => {
    consoleLog.mockReset();
    vi.spyOn(console, 'log').mockImplementation(consoleLog);
    toast.addToast.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders QOSE defaults and only the active certificate preview', () => {
    render(<TemplatesPage />);

    expect(screen.getByRole('heading', { name: 'Certificate Templates' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'QOSE Certificate' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Template Name')).toHaveValue('Certificate of Completion');
    expect(screen.getByLabelText('Program Name')).toHaveValue('QYVORA Offensive Security Engineer Bootcamp');
    expect(screen.getByLabelText('Cohort Identifier')).toHaveValue('Cohort 1 - Nov 2026');
    expect(screen.getByLabelText('Size')).toHaveValue('landscape');
    expect(screen.getByTestId('frame-QOSE')).toHaveTextContent('Alex Johnson');
    expect(screen.getByTestId('frame-QOSE')).toHaveTextContent('QYVORA Offensive Security Engineer Bootcamp');
    expect(screen.queryByTestId('frame-HPB')).toBeNull();
    expect(screen.getByTestId('export-QOSE')).toBeTruthy();
    expect(screen.queryByTestId('export-HPB')).toBeNull();
  });

  it('keeps independent settings when switching between programmes', async () => {
    const user = userEvent.setup();
    render(<TemplatesPage />);

    const programName = screen.getByLabelText('Program Name');
    await user.clear(programName);
    await user.type(programName, 'Custom QOSE Bootcamp');

    await user.click(screen.getByRole('button', { name: 'HPB Certificate' }));

    expect(screen.getByLabelText('Program Name')).toHaveValue('Hacker Protocol Bootcamp');
    expect(screen.getByTestId('frame-HPB')).toHaveTextContent('Hacker Protocol Bootcamp');
    expect(screen.getByTestId('frame-HPB')).not.toHaveTextContent('Custom QOSE Bootcamp');

    await user.click(screen.getByRole('button', { name: 'QOSE Certificate' }));

    expect(screen.getByLabelText('Program Name')).toHaveValue('Custom QOSE Bootcamp');
    expect(screen.getByTestId('frame-QOSE')).toHaveTextContent('Custom QOSE Bootcamp');
  });

  it('applies size and test-name choices to both previews', async () => {
    const user = userEvent.setup();
    render(<TemplatesPage />);

    await user.selectOptions(screen.getByLabelText('Size'), 'portrait');
    await user.click(screen.getByRole('button', { name: 'long' }));
    await user.click(screen.getByRole('button', { name: 'Both' }));

    expect(screen.getByTestId('frame-QOSE')).toHaveTextContent('Alexandra Maria Constantine-Rodriguez');
    expect(screen.getByTestId('frame-QOSE')).toHaveTextContent('portrait');
    expect(screen.getByTestId('frame-HPB')).toHaveTextContent('Alexandra Maria Constantine-Rodriguez');
    expect(screen.getByTestId('frame-HPB')).toHaveTextContent('portrait');
    expect(screen.getByTestId('export-QOSE')).toBeTruthy();
    expect(screen.queryByTestId('export-HPB')).toBeNull();
  });

  it('captures the current settings when saving the active template', async () => {
    const user = userEvent.setup();
    render(<TemplatesPage />);

    await user.click(screen.getByRole('button', { name: 'Save as Default' }));

    expect(consoleLog).toHaveBeenCalledWith(
      'Save template clicked',
      'QOSE',
      expect.objectContaining({ programName: 'QYVORA Offensive Security Engineer Bootcamp' }),
    );
  });
});
