import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('..', import.meta.url));
const fromRoot = (relativePath) => resolve(root, relativePath);

const readSource = (relativePath) => {
  const sourcePath = fromRoot(relativePath);
  return ts.createSourceFile(
    sourcePath,
    readFileSync(sourcePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
};

const configSource = readSource('src/features/marketing/content/siteConfig.ts');
const identitySource = readSource('src/shared/config/siteIdentity.ts');

const exportedObject = (source, name) => {
  const declaration = source.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => Array.from(statement.declarationList.declarations))
    .find((item) => item.name.getText(source) === name);

  let initializer = declaration?.initializer;
  while (initializer && (ts.isAsExpression(initializer) || ts.isSatisfiesExpression(initializer))) {
    initializer = initializer.expression;
  }
  if (!initializer || !ts.isObjectLiteralExpression(initializer)) {
    throw new Error(`${name} object literal not found`);
  }
  return initializer;
};

const propertyOf = (source, object, name) => {
  const property = object.properties.find(
    (item) => ts.isPropertyAssignment(item) && item.name.getText(source) === name,
  );
  if (!property) throw new Error(`${name} not found`);
  return property.initializer;
};

const textOf = (source, object, name) => {
  const value = propertyOf(source, object, name);
  if (!ts.isStringLiteral(value)) throw new Error(`${name} is not a string literal`);
  return value.text;
};

const objectOf = (source, object, name) => {
  const value = propertyOf(source, object, name);
  if (!ts.isObjectLiteralExpression(value)) throw new Error(`${name} is not an object`);
  return value;
};

const config = exportedObject(configSource, 'SITE_CONFIG');
const identity = exportedObject(identitySource, 'SITE_IDENTITY');
const brand = objectOf(identitySource, identity, 'brand');
const identityContact = objectOf(identitySource, identity, 'contact');
const contact = objectOf(configSource, config, 'contact');

const brandName = textOf(identitySource, brand, 'name');
const nameMeaning = textOf(identitySource, brand, 'nameMeaning');
const description = textOf(identitySource, brand, 'description');
const siteUrl = textOf(identitySource, brand, 'siteUrl').replace(/\/$/, '');
const opsEmail = textOf(identitySource, identityContact, 'opsEmail');
const headquarters = textOf(configSource, contact, 'headquarters');

const manifestPath = fromRoot('src/shared/config/indexableRoutes.json');
const routes = JSON.parse(readFileSync(manifestPath, 'utf8'));

if (!Array.isArray(routes) || routes.length === 0) {
  throw new Error('indexableRoutes.json must contain at least one route');
}

const seen = new Set();
for (const route of routes) {
  for (const field of ['path', 'label', 'category', 'lastmod', 'changefreq', 'priority']) {
    if (typeof route[field] !== 'string' || route[field].length === 0) {
      throw new Error(`Invalid ${field} in indexableRoutes.json`);
    }
  }
  if (seen.has(route.path)) throw new Error(`Duplicate route in manifest: ${route.path}`);
  seen.add(route.path);
}

const absoluteUrl = (path) => `${siteUrl}${path === '/' ? '/' : path}`;
const escapeXml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.flatMap((route) => [
    '  <url>',
    `    <loc>${escapeXml(absoluteUrl(route.path))}</loc>`,
    `    <lastmod>${escapeXml(route.lastmod)}</lastmod>`,
    `    <changefreq>${escapeXml(route.changefreq)}</changefreq>`,
    `    <priority>${escapeXml(route.priority)}</priority>`,
    '  </url>',
  ]),
  '</urlset>',
  '',
].join('\n');

const categoryHeadings = {
  home: 'Overview',
  learning: 'Learning',
  service: 'Services',
  tool: 'Open-source tools',
  blog: 'Blog',
  company: 'Company',
  utility: 'Utilities',
  legal: 'Legal',
};

const llmsLines = [`# ${brandName}`, '', `> ${nameMeaning}`, '', description, ''];

const categoryOrder = ['home', 'learning', 'service', 'blog', 'utility', 'tool', 'company', 'legal'];
const categories = Array.from(new Set(routes.map((route) => route.category)));
const orderedCategories = [
  ...categoryOrder.filter((category) => categories.includes(category)),
  ...categories.filter((category) => !categoryOrder.includes(category)),
];

for (const category of orderedCategories) {
  llmsLines.push(`## ${categoryHeadings[category] ?? category}`, '');
  for (const route of routes.filter((item) => item.category === category)) {
    llmsLines.push(`- ${route.label}: ${absoluteUrl(route.path)}`);
  }
  llmsLines.push('');
}

llmsLines.push('## Contact', '', `- Operations: ${opsEmail}`, `- Location: ${headquarters}`, '');
const llms = llmsLines.join('\n');

writeFileSync(fromRoot('public/sitemap.xml'), sitemap);
writeFileSync(fromRoot('public/llms.txt'), llms);

console.log(`Generated sitemap.xml and llms.txt from ${routes.length} indexable routes.`);
