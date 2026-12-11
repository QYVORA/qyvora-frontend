/**
 * Content model for the tool documentation pages.
 *
 * Every doc page is a plain data structure: an ordered list of sections, each
 * holding a list of typed blocks. `ToolDocView` renders the blocks, so all 15
 * tool pages share one presentation path and stay visually consistent.
 *
 * Blocks are deliberately document primitives — prose, code, commands, tables,
 * lists, notes. There are no decorative "card" blocks: docs pages read as a
 * document, not as a landing page.
 */

export const DOC_BLOCK_KINDS = [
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
] as const;

export type DocBlockKind = (typeof DOC_BLOCK_KINDS)[number];

export type DocCodeLang = 'go' | 'sh' | 'json' | 'text';

interface DocProseFields {
  text: string;
}

interface DocSubheadingFields {
  text: string;
}

/** Source snippet. `path` is repo-relative and drives the "view on GitHub" link. */
interface DocCodeFields {
  code: string;
  lang?: DocCodeLang;
  filename?: string;
  path?: string;
  caption?: string;
  maxHeight?: string;
}

/** A single copyable shell command. */
interface DocCommandFields {
  command: string;
  note?: string;
}

/** A short list of related commands, copied as one block. */
interface DocCommandsFields {
  title?: string;
  items: { command: string; note?: string }[];
}

interface DocTableFields {
  caption?: string;
  columns: { key: string; label: string; mono?: boolean }[];
  rows: Record<string, string>[];
}

interface DocNoteFields {
  variant?: 'warning' | 'info';
  title?: string;
  text: string;
}

interface DocListFields {
  ordered?: boolean;
  items: string[];
}

/** Key/value facts rendered as a definition grid (version, license, entrypoint). */
interface DocFactsFields {
  title?: string;
  items: { label: string; value: string; mono?: boolean }[];
}

/** Term/description pairs — for CLI flags and configuration keys. */
interface DocDefinitionsFields {
  items: { term: string; detail: string }[];
}

/** Ordered pipeline stages. Rendered as a numbered list, never as a card grid. */
interface DocStagesFields {
  items: { name: string; detail: string; emits?: string }[];
}

interface DocLinksFields {
  items: { label: string; href: string; note?: string; showHref?: boolean }[];
}

interface DocBlockFields {
  prose: DocProseFields;
  subheading: DocSubheadingFields;
  code: DocCodeFields;
  command: DocCommandFields;
  commands: DocCommandsFields;
  table: DocTableFields;
  note: DocNoteFields;
  list: DocListFields;
  facts: DocFactsFields;
  definitions: DocDefinitionsFields;
  stages: DocStagesFields;
  links: DocLinksFields;
}

export type DocBlock = {
  [Kind in DocBlockKind]: { kind: Kind } & DocBlockFields[Kind];
}[DocBlockKind];

export interface ToolDocSection {
  /** Anchor id — also the table-of-contents target for this section. */
  id: string;
  label: string;
  kicker?: string;
  title: string;
  description?: string;
  blocks: DocBlock[];
}

export interface ToolDoc {
  /** Must match a `slug` in the tool registry. */
  slug: string;
  seoTitle: string;
  seoDescription: string;
  /** One paragraph rendered directly under the h1. */
  summary: string;
  sections: ToolDocSection[];
}
