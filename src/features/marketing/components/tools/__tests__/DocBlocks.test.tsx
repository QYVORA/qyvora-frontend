import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DocBlocks from '../DocBlocks';
import { TOOLS } from '@/features/marketing/data/tools/registry';
import {
  DOC_BLOCK_KINDS,
  type DocBlock,
  type DocBlockKind,
} from '@/features/marketing/data/tools/types';

const markers: Record<DocBlockKind, string> = {
  prose: 'prose-marker',
  subheading: 'subheading-marker',
  code: 'code-marker',
  command: 'command-marker',
  commands: 'commands-marker',
  table: 'table-marker',
  note: 'note-marker',
  list: 'list-marker',
  facts: 'facts-marker',
  definitions: 'definitions-marker',
  stages: 'stages-marker',
  links: 'links-marker',
};

const blocks = {
  prose: { kind: 'prose', text: markers.prose },
  subheading: { kind: 'subheading', text: markers.subheading },
  code: { kind: 'code', code: markers.code, lang: 'sh' },
  command: { kind: 'command', command: markers.command },
  commands: {
    kind: 'commands',
    title: markers.commands,
    items: [{ command: 'go version' }],
  },
  table: {
    kind: 'table',
    caption: markers.table,
    columns: [{ key: 'name', label: 'Name' }],
    rows: [{ name: 'value' }],
  },
  note: { kind: 'note', text: markers.note },
  list: { kind: 'list', items: [markers.list] },
  facts: { kind: 'facts', items: [{ label: markers.facts, value: 'value' }] },
  definitions: {
    kind: 'definitions',
    items: [{ term: markers.definitions, detail: 'detail' }],
  },
  stages: {
    kind: 'stages',
    items: [{ name: markers.stages, detail: 'detail' }],
  },
  links: {
    kind: 'links',
    items: [{ label: markers.links, href: 'https://example.com' }],
  },
} satisfies Record<DocBlockKind, DocBlock>;

describe('DocBlocks', () => {
  it('renders all 12 block kinds in canonical order', () => {
    expect(DOC_BLOCK_KINDS).toEqual([
      'prose',
      'subheading',
      'code',
      'command',
      'commands',
      'table',
      'note',
      'list',
      'facts',
      'definitions',
      'stages',
      'links',
    ]);

    const { container } = render(
      <DocBlocks
        blocks={DOC_BLOCK_KINDS.map((kind) => blocks[kind])}
        tool={TOOLS[0]}
      />,
    );

    expect(container.firstElementChild?.children).toHaveLength(12);
    expect(
      screen.getByRole('heading', { level: 3, name: markers.subheading }),
    ).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();

    const text = container.textContent ?? '';
    const positions = DOC_BLOCK_KINDS.map((kind) => text.indexOf(markers[kind]));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('throws on an unknown block kind instead of dropping it', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() =>
      render(
        <DocBlocks
          blocks={[{ kind: 'unknown', text: 'not rendered' } as unknown as DocBlock]}
          tool={TOOLS[0]}
        />,
      ),
    ).toThrow(/Unknown documentation block kind/);
    consoleError.mockRestore();
  });
});
