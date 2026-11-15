import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

const DEFAULT_API_IMPORT = /import\s+\w+\s+from\s+['"]@\/core\/services\/api['"]/;
const DIRECT_API_CALL = /\bapi\.(get|post|put|patch|delete)\s*\(/;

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

function isServiceOrHook(file: string): boolean {
  return /[\\/](hooks|services)[\\/]/.test(file);
}

describe('API data safety', () => {
  it('routes service and hook API calls through the validating request client', () => {
    const candidates = [
      ...walk(join(ROOT, 'src/core/services')).filter(isSourceFile),
      ...walk(join(ROOT, 'src/features'))
        .filter(isSourceFile)
        .filter(isServiceOrHook),
    ].filter(
      (file) =>
        !file.endsWith('api.ts') &&
        !file.endsWith('request.ts') &&
        !file.endsWith('responseSchemas.ts') &&
        !file.endsWith('safeParse.ts'),
    );

    const offenders = candidates
      .filter((file) => {
        const source = readFileSync(file, 'utf8');
        return DEFAULT_API_IMPORT.test(source) || DIRECT_API_CALL.test(source);
      })
      .map((file) => relative(ROOT, file));

    expect(offenders).toEqual([]);
  });
});
