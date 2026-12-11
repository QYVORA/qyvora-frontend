import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as ts from 'typescript';
import { hasExplicitResponseSchema } from '@/core/services/responseSchemas';

const ROOT = process.cwd();

const DEFAULT_API_IMPORT = /import\s+\w+\s+from\s+['"](?:@\/core\/services\/api|\.\.?\/.*api)['"]/;
const DIRECT_API_CALL = /\bapi\.(get|post|put|patch|delete)\s*\(/;
const EXCLUDED_FILES = new Set([
  'src/core/services/api.ts',
  'src/core/services/request.ts',
  'src/core/services/responseSchemas.ts',
  'src/core/services/safeParse.ts',
]);
const RUNTIME_BYPASS_RULES: Record<string, string[] | undefined> = {
  'src/features/marketing/components/tools/hooks/useToolRelease.ts': ['safeParse(', 'githubReleaseSchema'],
  'src/features/marketing/landing/utils/landingCache.ts': ['caches.open(', 'imageCache.put('],
};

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

function relativePath(file: string): string {
  return relative(ROOT, file).replace(/\\/g, '/');
}

function createSourceFile(file: string, source: string): ts.SourceFile {
  return ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
}

function findRuntimeBypasses(file: string, source: string): string[] {
  const sourceFile = createSourceFile(file, source);
  const hits: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(sourceFile);
      if (callee === 'fetch' || /^authApi\.(get|post|put|patch|delete)$/.test(callee)) {
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
        hits.push(`${callee}:${line}`);
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return hits;
}

function findUnvalidatedRequestCalls(file: string, source: string): string[] {
  const sourceFile = createSourceFile(file, source);
  const hits: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const method = /^request\.(get|post|put|patch|delete)$/.exec(
        node.expression.getText(sourceFile),
      )?.[1];
      const urlArg = node.arguments[0];
      if (method && (ts.isStringLiteral(urlArg) || ts.isNoSubstitutionTemplateLiteral(urlArg))) {
        const url = urlArg.text;
        if (!hasExplicitResponseSchema(method, url)) {
          const line =
            sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
          hits.push(`${method.toUpperCase()} ${url}:${line}`);
        }
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return hits;
}

describe('API data safety', () => {
  it('routes service and hook API calls through the validating request client', () => {
    const candidates = walk(join(ROOT, 'src'))
      .filter(isSourceFile)
      .filter((file) => !EXCLUDED_FILES.has(relativePath(file)));

    const offenders = candidates.flatMap((file) => {
      const source = readFileSync(file, 'utf8');
      const path = relativePath(file);
      const directApi = DEFAULT_API_IMPORT.test(source) || DIRECT_API_CALL.test(source);
      const requiredMarkers = RUNTIME_BYPASS_RULES[path];
      const bypasses = requiredMarkers ? [] : findRuntimeBypasses(file, source);
      const missingMarkers = (requiredMarkers ?? []).filter((marker) => !source.includes(marker));
      const detail = [
        ...(bypasses.length > 0 ? [`runtime bypass (${bypasses.join(', ')})`] : []),
        ...(missingMarkers.length > 0 ? [`missing marker (${missingMarkers.join(', ')})`] : []),
      ];

      if (!directApi && detail.length === 0) return [];
      return [`${path}${detail.length > 0 ? ` ${detail.join('; ')}` : ''}`];
    });

    expect(offenders).toEqual([]);
  });

  it('assigns an explicit schema to every static request endpoint', () => {
    const candidates = walk(join(ROOT, 'src'))
      .filter(isSourceFile)
      .filter((file) => !EXCLUDED_FILES.has(relativePath(file)));

    const offenders = candidates.flatMap((file) => {
      const hits = findUnvalidatedRequestCalls(file, readFileSync(file, 'utf8'));
      return hits.length > 0 ? [`${relativePath(file)} (${hits.join(', ')})`] : [];
    });

    expect(offenders).toEqual([]);
  });
});
