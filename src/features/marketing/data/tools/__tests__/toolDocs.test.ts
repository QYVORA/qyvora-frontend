import { describe, expect, it } from 'vitest';
import { TOOL_DOCS, getToolDoc } from '../index';
import { TOOLS } from '../registry';
import { collectToolDocErrors, validateToolDoc } from '../validate';
import { DOC_BLOCK_KINDS } from '../types';

const firstDoc = () => {
  const doc = getToolDoc(TOOLS[0].slug);
  if (!doc) throw new Error(`Missing tool doc for ${TOOLS[0].slug}`);
  return doc;
};

describe('tool documentation data', () => {
  it('ships one valid doc for every registry tool', () => {
    expect(DOC_BLOCK_KINDS).toHaveLength(12);
    expect(TOOLS).toHaveLength(15);
    expect(Object.keys(TOOL_DOCS).sort()).toEqual(
      TOOLS.map((tool) => tool.slug).sort(),
    );

    for (const tool of TOOLS) {
      const doc = getToolDoc(tool.slug);
      if (!doc) throw new Error(`Missing tool doc for ${tool.slug}`);
      expect(doc.slug).toBe(tool.slug);
      expect(collectToolDocErrors(doc)).toEqual([]);
      expect(() => validateToolDoc(doc)).not.toThrow();
    }
  });

  it('rejects unknown block kinds', () => {
    const doc = firstDoc();
    const section = doc.sections[0];
    expect(() =>
      validateToolDoc({
        ...doc,
        sections: [{ ...section, blocks: [{ kind: 'unknown', text: 'nope' }] }],
      }),
    ).toThrow(/unknown block kind/);
  });

  it('rejects missing section data', () => {
    const doc = firstDoc();
    expect(() =>
      validateToolDoc({
        ...doc,
        sections: [{ id: '', label: '', title: '', blocks: [] }],
      }),
    ).toThrow(/sections\[0\]\.id is missing/);
  });
});
