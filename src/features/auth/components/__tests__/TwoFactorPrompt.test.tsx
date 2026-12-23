import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TwoFactorPrompt from '../TwoFactorPrompt';

describe('TwoFactorPrompt', () => {
  it('renders the challenge title and description', () => {
    render(<TwoFactorPrompt onSubmit={vi.fn()} onBack={vi.fn()} />);

    expect(screen.getByRole('heading', { name: /two-factor authentication/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/authentication code/i)).toBeInTheDocument();
  });

  it('rejects a non-6-digit code without calling onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TwoFactorPrompt onSubmit={onSubmit} onBack={vi.fn()} />);

    await user.type(screen.getByLabelText(/authentication code/i), '12ab');
    await user.click(screen.getByRole('button', { name: /verify code/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/not valid/i);
  });

  it('submits the 6-digit code', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TwoFactorPrompt onSubmit={onSubmit} onBack={vi.fn()} />);

    await user.type(screen.getByLabelText(/authentication code/i), '482913');
    await user.click(screen.getByRole('button', { name: /verify code/i }));

    expect(onSubmit).toHaveBeenCalledWith('482913');
  });

  it('shows the provided server error', () => {
    render(<TwoFactorPrompt onSubmit={vi.fn()} onBack={vi.fn()} error="Invalid code." />);

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid code.');
  });

  it('calls onBack when the back button is pressed', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<TwoFactorPrompt onSubmit={vi.fn()} onBack={onBack} />);

    await user.click(screen.getByRole('button', { name: /back to sign in/i }));

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('disables interaction while busy', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TwoFactorPrompt onSubmit={onSubmit} onBack={vi.fn()} busy />);

    const submit = screen.getByRole('button', { name: /verify code/i });
    expect(submit).toBeDisabled();
    await user.click(submit);

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
