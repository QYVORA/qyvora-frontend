import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Button from '../Button';
import IconButton from '../IconButton';

describe('Button', () => {
  it('renders a native button that cannot submit a parent form', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save changes</Button>);

    const button = screen.getByRole('button', { name: 'Save changes' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-size', 'md');
    expect(button).toHaveClass('qy-button', 'inline-flex', 'flex-nowrap', 'items-center', 'gap-2');
  });

  it('keeps the label on one horizontal line', () => {
    render(<Button size="lg">Start assessment</Button>);

    const label = screen.getByText('Start assessment');
    expect(label.tagName).toBe('SPAN');
    expect(label).toHaveClass('min-w-0', 'truncate');
  });

  it('allows long labels to wrap when requested', () => {
    render(<Button wrap>Register for Hacker Protocol Bootcamp</Button>);

    const button = screen.getByRole('button', { name: 'Register for Hacker Protocol Bootcamp' });
    expect(button).toHaveClass('flex-wrap', 'whitespace-normal');
    expect(button).not.toHaveClass('flex-nowrap', 'whitespace-nowrap');
    expect(screen.getByText('Register for Hacker Protocol Bootcamp').tagName).not.toBe('SPAN');
  });

  it('keeps the label visible while loading', () => {
    render(<Button loading>Save changes</Button>);

    const button = screen.getByRole('button', { name: 'Save changes' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Save changes')).toBeInTheDocument();
  });

  it('renders complex children without the label truncation wrapper', () => {
    render(
      <Button>
        <span data-testid="download-tile">Download binary</span>
      </Button>,
    );

    const tile = screen.getByTestId('download-tile');
    expect(tile.parentElement?.tagName).toBe('BUTTON');
    expect(screen.queryByText('Download binary')?.className).not.toContain('truncate');
  });

  it('blocks disabled router links', () => {
    render(
      <MemoryRouter>
        <Button to="/dashboard" disabled>
          Dashboard
        </Button>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'Dashboard' });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
  });
});

describe('IconButton', () => {
  it('uses the shared button contract and a required label', () => {
    render(<IconButton label="Open menu" icon={<span aria-hidden="true" />} tooltip={false} />);

    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('qy-icon-button', 'min-h-[44px]', 'min-w-[44px]');
  });

  it('marks loading icon buttons as busy', () => {
    render(
      <IconButton label="Refresh" icon={<span aria-hidden="true" />} loading tooltip={false} />,
    );

    const button = screen.getByRole('button', { name: 'Refresh' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
