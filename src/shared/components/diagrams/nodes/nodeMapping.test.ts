import { describe, expect, it } from 'vitest';
import type { NodeType } from '../types';
import { NODE_SHAPE_MAP, getNodeShape } from './shapes';
import { resolveNodeType } from './nodeRegistry';

const NODE_TYPES = Object.keys(NODE_SHAPE_MAP) as NodeType[];

describe('node shapes', () => {
  it('maps every node type to a silhouette', () => {
    expect(NODE_TYPES.length).toBeGreaterThan(60);
    for (const type of NODE_TYPES) {
      expect(getNodeShape(type)).toBe(NODE_SHAPE_MAP[type]);
      expect(getNodeShape(type)).not.toBe('fallback');
    }
  });

  it('gives files, databases, routers and firewalls distinct shapes', () => {
    expect(getNodeShape('file-system')).toBe('file');
    expect(getNodeShape('database')).toBe('database');
    expect(getNodeShape('router')).toBe('router');
    expect(getNodeShape('firewall')).toBe('firewall');
  });

  it('falls back safely for unknown authored types', () => {
    expect(getNodeShape('not-a-node')).toBe('fallback');
    expect(resolveNodeType('not-a-node')).toBe('default');
  });

  it('keeps registered types unchanged', () => {
    expect(resolveNodeType('web-server')).toBe('web-server');
  });
});
