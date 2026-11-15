import { describe, expect, it } from 'vitest';
import {
  DiagramColors,
  getEdgeStyle,
  getNodeBackgroundColor,
  getNodeColor,
  withOpacity,
} from './tokens';

describe('diagram tokens', () => {
  it('resolves semantic colors to CSS theme tokens', () => {
    expect(DiagramColors.accent).toBe('var(--color-accent)');
    expect(getNodeColor('router')).toBe('var(--color-info)');
    expect(getNodeColor('web-server')).toBe('var(--color-accent)');
    expect(getNodeColor('attacker')).toBe('var(--color-danger)');
    expect(getNodeColor('target')).toBe('var(--color-warning)');
    expect(getEdgeStyle('attack-path').color).toBe('var(--color-danger)');
    expect(getEdgeStyle('encrypted-channel').color).toBe('var(--color-success)');
  });

  it('derives node backgrounds from tokens', () => {
    expect(getNodeBackgroundColor('router')).toContain('var(--color-info)');
    expect(getNodeBackgroundColor('attacker')).toContain('var(--color-danger)');
  });

  it('supports opacity for token-based colors', () => {
    expect(withOpacity('var(--color-accent)', 0.25)).toBe(
      'color-mix(in srgb, var(--color-accent) 25%, transparent)',
    );
    expect(withOpacity('#06B66F', 0.5)).toBe('rgba(6, 182, 111, 0.5)');
  });
});
