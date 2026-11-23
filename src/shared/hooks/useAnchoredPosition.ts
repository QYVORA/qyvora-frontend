import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';

export interface AnchoredPosition {
  top: number;
  left: number;
}

interface UseAnchoredPositionOptions {
  align?: 'start' | 'end';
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
    const panelRect = panelRef.current?.getBoundingClientRect();
    const panelWidth = panelRect?.width || width;
    const panelHeight = panelRect?.height || height;
    const maxLeft = Math.max(VIEWPORT_GUTTER, window.innerWidth - panelWidth - VIEWPORT_GUTTER);
    const desiredLeft = align === 'end' ? anchorRect.right - panelWidth : anchorRect.left;
    const left = Math.min(Math.max(VIEWPORT_GUTTER, desiredLeft), maxLeft);
    const below = anchorRect.bottom + offset;
    const above = anchorRect.top - panelHeight - offset;
    const top = below + panelHeight > window.innerHeight - VIEWPORT_GUTTER && above >= VIEWPORT_GUTTER
      ? above
      : Math.max(VIEWPORT_GUTTER, Math.min(below, window.innerHeight - panelHeight - VIEWPORT_GUTTER));

    setPosition({ top, left });
  }, [align, anchorRef, height, offset, panelRef, width]);

  useLayoutEffect(() => {
    if (!enabled) {
      setPosition(null);
      return undefined;
    }

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    document.addEventListener('fullscreenchange', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      document.removeEventListener('fullscreenchange', measure);
    };
  }, [enabled, measure]);

  return position;
};
