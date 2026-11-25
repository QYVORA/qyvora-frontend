import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider, useToast } from '../ToastContext';

function Consumer() {
  const { addToast, clearToasts } = useToast();
  return (
    <div>
      <button onClick={() => addToast('It worked', 'success')}>Success</button>
      <button onClick={() => addToast('Oh no', 'error')}>Error</button>
      <button onClick={() => addToast('FYI', 'info')}>Info</button>
      <button onClick={clearToasts}>Clear</button>
    </div>
  );
}

describe('ToastContext', () => {
  it('renders children', () => {
    render(
      <ToastProvider>
        <div>Inner content</div>
      </ToastProvider>,
    );

    expect(screen.getByText('Inner content')).toBeInTheDocument();
  });

  it('addToast adds a toast with the correct message', async () => {
    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
    });
    expect(screen.getByText('It worked')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText('Error'));
    });
    expect(screen.getByText('Oh no')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText('Info'));
    });
    expect(screen.getByText('FYI')).toBeInTheDocument();
  });

  it('removeToast removes a toast when dismiss is clicked', async () => {
    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
    });
    expect(screen.getByText('It worked')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByLabelText('Dismiss notification'));
    });

    await waitFor(() => {
      expect(screen.queryByText('It worked')).not.toBeInTheDocument();
    });
  });

  it('clearToasts removes every visible toast', async () => {
    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
      fireEvent.click(screen.getByText('Error'));
    });
    expect(screen.getByText('It worked')).toBeInTheDocument();
    expect(screen.getByText('Oh no')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText('Clear'));
    });

    await waitFor(() => {
      expect(screen.queryByText('It worked')).not.toBeInTheDocument();
      expect(screen.queryByText('Oh no')).not.toBeInTheDocument();
    });
  });

  it('toasts auto-dismiss after timeout', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
    });
    expect(screen.getByText('It worked')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(6000);
    });

    await waitFor(() => {
      expect(screen.queryByText('It worked')).not.toBeInTheDocument();
    });

    vi.useRealTimers();
  });

  it('pauses the countdown while hovered and resumes on leave', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
    });

    const toast = screen.getByRole('status');
    fireEvent.pointerEnter(toast, { pointerType: 'mouse' });

    await act(async () => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByText('It worked')).toBeInTheDocument();

    fireEvent.pointerLeave(toast, { pointerType: 'mouse' });
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });

    await waitFor(() => {
      expect(screen.queryByText('It worked')).not.toBeInTheDocument();
    });

    vi.useRealTimers();
  });

  it('renders an optional title and action, and dismisses after the action', async () => {
    const onUndo = vi.fn();

    function ActionConsumer() {
      const { addToast } = useToast();
      return (
        <button
          onClick={() =>
            addToast('Profile updated', 'success', {
              title: 'Saved',
              action: { label: 'Undo', onClick: onUndo },
            })
          }
        >
          Trigger
        </button>
      );
    }

    render(
      <ToastProvider>
        <ActionConsumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Trigger'));
    });

    expect(screen.getByText('Profile updated')).toBeInTheDocument();
    expect(screen.getByText('Saved')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    });

    expect(onUndo).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText('Profile updated')).not.toBeInTheDocument();
    });
  });

  it('dismisses with Escape when focus is inside the toast', async () => {
    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
    });

    const dismiss = screen.getByLabelText('Dismiss notification');
    await act(async () => {
      dismiss.focus();
      fireEvent.keyDown(dismiss, { key: 'Escape' });
    });

    await waitFor(() => {
      expect(screen.queryByText('It worked')).not.toBeInTheDocument();
    });
  });

  it('offers Clear all when multiple toasts are visible', async () => {
    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
      fireEvent.click(screen.getByText('Error'));
    });

    expect(screen.getByText('It worked')).toBeInTheDocument();
    expect(screen.getByText('Oh no')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));

    await waitFor(() => {
      expect(screen.queryByText('It worked')).not.toBeInTheDocument();
      expect(screen.queryByText('Oh no')).not.toBeInTheDocument();
    });
  });

  it('replaces duplicate messages instead of stacking them', async () => {
    render(
      <ToastProvider>
        <Consumer />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Success'));
      fireEvent.click(screen.getByText('Success'));
    });

    expect(screen.getAllByText('It worked')).toHaveLength(1);
  });

  it('throws when useToast is used outside ToastProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Consumer />)).toThrow(
      'useToast must be used within a ToastProvider',
    );

    spy.mockRestore();
  });
});
