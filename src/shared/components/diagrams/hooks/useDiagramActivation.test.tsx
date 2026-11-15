import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDiagramActivation } from './useDiagramActivation';

function Harness() {
  const { containerRef, isActive, containerProps } = useDiagramActivation();

  return (
    <>
      <div
        ref={containerRef}
        data-testid="canvas"
        data-active={isActive}
        {...containerProps}
      >
        <button type="button">Zoom</button>
      </div>
      <button type="button" data-testid="outside">
        Outside
      </button>
    </>
  );
}

describe('useDiagramActivation', () => {
  it('starts inactive', () => {
    render(<Harness />);
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'false');
  });

  it('does not activate on pointer down so touch scrolling can win', () => {
    render(<Harness />);
    fireEvent.pointerDown(screen.getByTestId('canvas'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'false');
  });

  it('activates on a non-interactive canvas click', () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId('canvas'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'true');
  });

  it('does not activate when an interactive child is clicked', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Zoom' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'false');
  });

  it('activates with Enter and Space', () => {
    render(<Harness />);
    fireEvent.keyDown(screen.getByTestId('canvas'), { key: 'Enter' });
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'true');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'false');

    fireEvent.keyDown(screen.getByTestId('canvas'), { key: ' ' });
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'true');
  });

  it('deactivates on Escape and outside presses', () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId('canvas'));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'false');

    fireEvent.click(screen.getByTestId('canvas'));
    fireEvent.pointerDown(screen.getByTestId('outside'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-active', 'false');
  });
});
