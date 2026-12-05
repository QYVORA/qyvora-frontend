import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('..', import.meta.url));
const fromRoot = (p) => resolve(root, p);
const source = readFileSync(fromRoot('src/shared/config/publicRoutes.ts'), 'utf8');

// Very small extractor: evaluate by transpiling to JS and importing as data URL.
// We avoid bundler deps.
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const dataUrl = 'data:text/javascript;base64,' + Buffer.from(js).toString('base64');
const mod = await import(dataUrl);
const routes = mod.PUBLIC_ROUTES_MANIFEST;
const indexable = routes.filter((r) => r.indexable).map((r) => ({
  path: r.path, label: r.label ?? r.id, category: r.category ?? 'utility', lastmod: r.lastmod ?? '2026-08-04', changefreq: r.changefreq ?? 'monthly', priority: r.priority ?? '0.50'
}));
writeFileSync(fromRoot('src/shared/config/indexableRoutes.json'), JSON.stringify(indexable, null, 2) + '\n');
console.log(`Generated indexableRoutes.json (${indexable.length} routes) from publicRoutes.ts`);
