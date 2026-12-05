import { describe, expect, it } from 'vitest';
import { getToolDoc } from '../index';
import { TOOLS } from '../registry';
import type { ToolDoc } from '../types';

const docFor = (slug: string): ToolDoc => {
  const doc = getToolDoc(slug);
  if (!doc) throw new Error(`Missing tool doc for ${slug}`);
  return doc;
};

const docText = (doc: ToolDoc): string => {
  const parts: string[] = [doc.slug, doc.seoTitle, doc.seoDescription, doc.summary];
  for (const section of doc.sections) {
    parts.push(section.id, section.label, section.title, section.description ?? '');
    for (const block of section.blocks) parts.push(JSON.stringify(block));
  }
  return parts.join('\n');
};

const ruleRows = (doc: ToolDoc): Record<string, string>[] =>
  doc.sections
    .flatMap((section) => section.blocks)
    .flatMap((block) =>
      block.kind === 'table' && block.columns.some((column) => column.key === 'id')
        ? block.rows.filter((row) => /^[A-Z]+-\d{3}$/.test(row.id))
        : [],
    );

describe('active tool data consistency', () => {
  it('keeps every doc keyed by its registry slug', () => {
    expect(new Set(TOOLS.map((tool) => tool.slug)).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((tool) => tool.name)).size).toBe(TOOLS.length);
    for (const tool of TOOLS) {
      expect(docFor(tool.slug).slug).toBe(tool.slug);
      expect(tool.path).toBe(`/docs/tools/${tool.slug}`);
    }
  });

  it('uses one module count for TOHA3EE across doc and registry', () => {
    const text = docText(docFor('toha3ee'));
    const registry = TOOLS.find((tool) => tool.slug === 'toha3ee');
    if (!registry) throw new Error('Missing TOHA3EE registry entry');

    expect(text).toContain('with 70 registered modules');
    expect(text).toContain('70 across 10 categories');
    expect(text).not.toMatch(/\b73 (?:registered )?modules\b/);
    expect(text).not.toContain('73 module entries');
    expect(registry.summary).toContain('70 modules');
    expect(registry.summary).not.toContain('73 modules');
  });

  it('keeps the documented SEKHMET CLI flags', () => {
    const text = docText(docFor('sekhmet'));
    expect(text).toContain('--kind');
    expect(text).toContain('--runs');
    expect(text).not.toContain('--type');
    expect(text).not.toContain('--executions');
  });

  it('keeps SUNDIATA rule identifiers ordered consistently', () => {
    const doc = docFor('sundiata');
    const rows = ruleRows(doc);
    const ids = rows.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([...ids].sort());
    expect(rows.find((row) => row.id === 'SDT-012')?.name).toBe(
      'Legacy authentication hash exposure',
    );
    expect(rows.find((row) => row.id === 'SDT-013')?.name).toBe(
      'Excessive session lifetime',
    );

    const summary = doc.summary.toLowerCase();
    expect(summary.indexOf('legacy authentication hash exposure')).toBeLessThan(
      summary.indexOf('excessive session lifetime'),
    );
    expect(docText(doc)).toMatch(/legacyCredential\{\},\s*\/\/ SDT-012/);
    expect(docText(doc)).toMatch(/longSession\{\},\s*\/\/ SDT-013/);
  });
});
