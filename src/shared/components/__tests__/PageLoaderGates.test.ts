import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const CALL = /usePageDataReady\(([^)]*)\)/g;
const LOADING_IDENTIFIER = /\b\w*[Ll]oading\w*\b/g;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function isSourceFile(file: string): boolean {
  return (
    (file.endsWith('.ts') || file.endsWith('.tsx')) &&
    !file.includes('__tests__') &&
    !file.endsWith('.test.ts') &&
    !file.endsWith('.test.tsx') &&
    !file.endsWith('.spec.ts') &&
    !file.endsWith('.spec.tsx')
  );
}

function isNegated(source: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  return source.charAt(cursor) === '!';
}

describe('page data readiness gates', () => {
  it('requires loading flags to be negated before being passed as ready gates', () => {
    const offenders = walk(join(ROOT, 'src'))
      .filter(isSourceFile)
      .filter((file) => !file.endsWith('PageLoader.tsx'))
      .flatMap((file) => {
        const source = readFileSync(file, 'utf8');
        const bad: string[] = [];
        for (const match of source.matchAll(CALL)) {
          const expression = match[1];
          for (const identifier of expression.matchAll(LOADING_IDENTIFIER)) {
            const absoluteIndex = match.index + match[0].indexOf('(') + 1 + identifier.index;
            if (!isNegated(source, absoluteIndex)) {
              bad.push(expression.trim());
              break;
            }
          }
        }
        return bad.map((expression) => `${relative(ROOT, file)}: usePageDataReady(${expression})`);
      });

    expect(offenders).toEqual([]);
  });
});
