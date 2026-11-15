/**
 * DIAGRAM ACTIVATION
 * ==================
 *
 * Diagrams are page content first and interactive tools second. The canvas
 * starts inactive so wheel/touch gestures scroll the page, then activates on
 * an explicit click, tap, Enter or Space. Escape and outside presses release
 * the canvas again.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  RefObject,
} from 'react';

export interface UseDiagramActivationOptions {
  onActivate?: () => void;
  onDeactivate?: () => void;
}

export interface DiagramActivation {
  containerRef: RefObject<HTMLDivElement | null>;
  isActive: boolean;
  hasActivated: boolean;
  activate: () => void;
  deactivate: () => void;
  containerProps: Pick<
    HTMLAttributes<HTMLDivElement>,
    'onPointerDownCapture' | 'onKeyDown' | 'tabIndex'
  >;
}

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'textarea',
  'select',
  'label',
  '[role="button"]',
  '[role="slider"]',
  '[contenteditable="true"]',
].join(', ');

function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));
}

export function useDiagramActivation({
  onActivate,
  onDeactivate,
}: UseDiagramActivationOptions = {}): DiagramActivation {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [hasActivated, setHasActivated] = useState(false);

  const activate = useCallback(() => {
    setHasActivated(true);
    setIsActive(true);
    onActivate?.();
  }, [onActivate]);

  const deactivate = useCallback(() => {
    setIsActive(false);
    onDeactivate?.();
  }, [onDeactivate]);

  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') deactivate();
    };

    const handlePointerDown = (event: PointerEvent) => {
      const container = containerRef.current;
      if (container && !container.contains(event.target as Node)) deactivate();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [deactivate, isActive]);

  const handlePointerDownCapture = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (isActive) return;
      if (isInteractiveTarget(event.target)) return;
      activate();
    },
    [activate, isActive],
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isActive) return;
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      activate();
    },
    [activate, isActive],
  );

  return {
    containerRef,
    isActive,
    hasActivated,
    activate,
    deactivate,
    containerProps: {
      onPointerDownCapture: handlePointerDownCapture,
      onKeyDown: handleKeyDown,
      tabIndex: 0,
    },
  };
}

export default useDiagramActivation;
