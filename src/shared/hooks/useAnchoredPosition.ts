import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';

export interface AnchoredPosition {
  top: number;
  left: number;
}

export type AnchoredPlacement = 'bottom' | 'right';

interface UseAnchoredPositionOptions {
  align?: 'start' | 'end';
  placement?: AnchoredPlacement;
  width?: number;
  height?: number;
  offset?: number;
  enabled?: boolean;
}

const VIEWPORT_GUTTER = 8;

export const useAnchoredPosition = (
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  {
    align = 'end',
    placement = 'bottom',
    width = 240,
    height = 240,
    offset = 8,
    enabled = true,
  }: UseAnchoredPositionOptions = {},
): AnchoredPosition | null => {
  const [position, setPosition] = useState<AnchoredPosition | null>(null);

  const measure = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const anchorRect = anchor.getBoundingClientRect();
    const panelWidth = panelRef.current?.offsetWidth || width;
    const panelHeight = panelRef.current?.offsetHeight || height;

    if (placement === 'right') {
      const maxTop = Math.max(VIEWPORT_GUTTER, window.innerHeight - panelHeight - VIEWPORT_GUTTER);
      const rightLeft = anchorRect.right + offset;
      const leftLeft = anchorRect.left - panelWidth - offset;
      const hasRightSpace = rightLeft + panelWidth <= window.innerWidth - VIEWPORT_GUTTER;
      const hasLeftSpace = leftLeft >= VIEWPORT_GUTTER;
      const preferredLeft = hasRightSpace ? rightLeft : hasLeftSpace ? leftLeft : rightLeft;

      setPosition({
        top: Math.min(Math.max(VIEWPORT_GUTTER, anchorRect.top), maxTop),
        left: Math.min(
          Math.max(VIEWPORT_GUTTER, preferredLeft),
          Math.max(VIEWPORT_GUTTER, window.innerWidth - panelWidth - VIEWPORT_GUTTER),
        ),
      });
      return;
    }

    const maxLeft = Math.max(VIEWPORT_GUTTER, window.innerWidth - panelWidth - VIEWPORT_GUTTER);
    const desiredLeft = align === 'end' ? anchorRect.right - panelWidth : anchorRect.left;
    const left = Math.min(Math.max(VIEWPORT_GUTTER, desiredLeft), maxLeft);
    const below = anchorRect.bottom + offset;
    const above = anchorRect.top - panelHeight - offset;
    const top = below + panelHeight > window.innerHeight - VIEWPORT_GUTTER && above >= VIEWPORT_GUTTER
      ? above
      : Math.max(VIEWPORT_GUTTER, Math.min(below, window.innerHeight - panelHeight - VIEWPORT_GUTTER));

    setPosition({ top, left });
  }, [align, anchorRef, height, offset, panelRef, placement, width]);

  useLayoutEffect(() => {
    if (!enabled) {
      setPosition(null);
      return undefined;
    }

    measure();
    window.addEventListener('resize', measure);
    const onScroll = (event: Event) => {
      const panel = panelRef.current;
      const target = event.target;
      if (panel && target instanceof Node && panel.contains(target)) return;
      measure();
    };
    window.addEventListener('scroll', onScroll, true);
    document.addEventListener('fullscreenchange', measure);
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(measure);
    if (resizeObserver && panelRef.current) resizeObserver.observe(panelRef.current);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('fullscreenchange', measure);
      resizeObserver?.disconnect();
    };
  }, [enabled, measure, panelRef]);

  return position;
};
