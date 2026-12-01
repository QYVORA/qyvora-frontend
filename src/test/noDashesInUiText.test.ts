import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(process.cwd(), 'src');
const EXTS = new Set(['.ts', '.tsx']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '__tests__', 'test']);
const DASHES = ['\u2014', '\u2013'];

interface Hit {
  file: string;
  line: number;
  text: string;
}

function collectFiles(dir: string, out: string[]): void {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectFiles(full, out);
      continue;
    }
    if (!EXTS.has(path.extname(entry.name))) continue;
    if (entry.name.includes('.test.')) continue;
    out.push(full);
  }
}

function isRenderableLiteral(kind: ts.SyntaxKind): boolean {
  return (
    kind === ts.SyntaxKind.StringLiteral ||
    kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral ||
    kind === ts.SyntaxKind.TemplateHead ||
    kind === ts.SyntaxKind.TemplateMiddle ||
    kind === ts.SyntaxKind.TemplateTail ||
    kind === ts.SyntaxKind.JsxText
  );
}

function scanSource(file: string, text: string): Hit[] {
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const hits: Hit[] = [];

  const visit = (node: ts.Node): void => {
    if (isRenderableLiteral(node.kind)) {
      const start = node.getStart(sourceFile);
      const end = node.getEnd();
      const raw = text.slice(start, end);
      if (DASHES.some((dash) => raw.includes(dash))) {
        const line = sourceFile.getLineAndCharacterOfPosition(start).line + 1;
        hits.push({ file, line, text: raw.trim().slice(0, 120) });
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return hits;
}

describe('UI text dash guard', () => {
  it('does not use em or en dashes in rendered strings or JSX text', () => {
    const files: string[] = [];
    collectFiles(ROOT, files);
    expect(files.length).toBeGreaterThan(100);

    const hits = files.flatMap((file) => {
      const text = fs.readFileSync(file, 'utf8');
      if (!DASHES.some((dash) => text.includes(dash))) return [];
      return scanSource(file, text);
    });

    const report = hits.map((hit) => `${hit.file}:${hit.line} ${hit.text}`).join('\n');
    expect(hits, `Replace the dash with a colon, comma or full stop:\n${report}`).toEqual([]);
  });

  it('does not use em or en dashes in served static copy', () => {
    const staticFiles = [
      'index.html',
      'public/offline.html',
      'public/manifest.webmanifest',
    ];
    const hits = staticFiles.flatMap((relative) => {
      const file = path.resolve(process.cwd(), relative);
      const lines = fs.readFileSync(file, 'utf8').split('\n');
      return lines.flatMap((line, index) =>
        DASHES.some((dash) => line.includes(dash))
          ? [{ file, line: index + 1, text: line.trim().slice(0, 120) }]
          : [],
      );
    });
    const report = hits.map((hit) => `${hit.file}:${hit.line} ${hit.text}`).join('\n');
    expect(hits, `Replace the dash with a colon, comma or full stop:\n${report}`).toEqual([]);
  });
});
