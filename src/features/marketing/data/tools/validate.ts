import { DOC_BLOCK_KINDS, type DocBlockKind } from './types';

type UnknownRecord = Record<string, unknown>;

const DOC_BLOCK_KIND_SET: ReadonlySet<string> = new Set<string>(DOC_BLOCK_KINDS);

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isTextArray = (value: unknown): value is string[] => {
  if (!Array.isArray(value)) return false;
  const items: unknown[] = value;
  return items.length > 0 && items.every(isText);
};

const isDocBlockKind = (value: unknown): value is DocBlockKind =>
  typeof value === 'string' && DOC_BLOCK_KIND_SET.has(value);

const assertNeverKind = (value: never): never => {
  throw new Error(`Unhandled documentation block kind: ${JSON.stringify(value)}`);
};

const requireText = (
  record: UnknownRecord,
  key: string,
  path: string,
  errors: string[],
): void => {
  if (!isText(record[key])) errors.push(`${path}.${key} is missing`);
};

const requireItems = (
  block: UnknownRecord,
  path: string,
  errors: string[],
  checkItem: (item: UnknownRecord, itemPath: string) => void,
): void => {
  const items: unknown[] = Array.isArray(block.items) ? block.items : [];
  if (items.length === 0) {
    errors.push(`${path}.items is missing`);
    return;
  }

  items.forEach((item, index) => {
    const itemPath = `${path}.items[${index}]`;
    if (!isRecord(item)) {
      errors.push(`${itemPath} is not an object`);
      return;
    }
    checkItem(item, itemPath);
  });
};

const validateTable = (
  block: UnknownRecord,
  path: string,
  errors: string[],
): void => {
  const columns: unknown[] = Array.isArray(block.columns) ? block.columns : [];
  if (columns.length === 0) {
    errors.push(`${path}.columns is missing`);
  } else {
    columns.forEach((column, index) => {
      const columnPath = `${path}.columns[${index}]`;
      if (!isRecord(column)) {
        errors.push(`${columnPath} is not an object`);
        return;
      }
      requireText(column, 'key', columnPath, errors);
      requireText(column, 'label', columnPath, errors);
    });
  }

  const rows: unknown[] = Array.isArray(block.rows) ? block.rows : [];
  if (rows.length === 0) {
    errors.push(`${path}.rows is missing`);
    return;
  }

  rows.forEach((row, index) => {
    if (!isRecord(row)) errors.push(`${path}.rows[${index}] is not an object`);
  });
};

const validateBlock = (
  block: UnknownRecord,
  path: string,
  errors: string[],
): void => {
  if (!isDocBlockKind(block.kind)) {
    errors.push(`${path} has unknown block kind ${JSON.stringify(block.kind)}`);
    return;
  }

  switch (block.kind) {
    case 'prose':
    case 'subheading':
      requireText(block, 'text', path, errors);
      return;

    case 'code':
      requireText(block, 'code', path, errors);
      return;

    case 'command':
      requireText(block, 'command', path, errors);
      return;

    case 'commands':
      requireItems(block, path, errors, (item, itemPath) =>
        requireText(item, 'command', itemPath, errors),
      );
      return;

    case 'table':
      validateTable(block, path, errors);
      return;

    case 'note':
      requireText(block, 'text', path, errors);
      if (block.variant !== undefined && block.variant !== 'warning' && block.variant !== 'info') {
        errors.push(`${path}.variant is invalid`);
      }
      return;

    case 'list':
      if (!isTextArray(block.items)) errors.push(`${path}.items is missing`);
      return;

    case 'facts':
      requireItems(block, path, errors, (item, itemPath) => {
        requireText(item, 'label', itemPath, errors);
        requireText(item, 'value', itemPath, errors);
      });
      return;

    case 'definitions':
      requireItems(block, path, errors, (item, itemPath) => {
        requireText(item, 'term', itemPath, errors);
        requireText(item, 'detail', itemPath, errors);
      });
      return;

    case 'stages':
      requireItems(block, path, errors, (item, itemPath) => {
        requireText(item, 'name', itemPath, errors);
        requireText(item, 'detail', itemPath, errors);
      });
      return;

    case 'links':
      requireItems(block, path, errors, (item, itemPath) => {
        requireText(item, 'label', itemPath, errors);
        requireText(item, 'href', itemPath, errors);
      });
      return;
  }

  return assertNeverKind(block.kind);
};

export const collectToolDocErrors = (value: unknown): string[] => {
  const errors: string[] = [];
  if (!isRecord(value)) return ['doc is not an object'];

  for (const key of ['slug', 'seoTitle', 'seoDescription', 'summary'] as const) {
    requireText(value, key, 'doc', errors);
  }

  const sections: unknown[] = Array.isArray(value.sections) ? value.sections : [];
  if (sections.length === 0) {
    errors.push('sections is missing');
    return errors;
  }

  const seenIds = new Set<string>();
  sections.forEach((section, sectionIndex) => {
    const path = `sections[${sectionIndex}]`;
    if (!isRecord(section)) {
      errors.push(`${path} is not an object`);
      return;
    }

    for (const key of ['id', 'label', 'title'] as const) {
      requireText(section, key, path, errors);
    }

    if (isText(section.id)) {
      if (seenIds.has(section.id)) errors.push(`${path}.id is duplicated`);
      else seenIds.add(section.id);
    }

    const blocks: unknown[] = Array.isArray(section.blocks) ? section.blocks : [];
    if (blocks.length === 0) {
      errors.push(`${path}.blocks is missing`);
      return;
    }

    blocks.forEach((block, blockIndex) => {
      const blockPath = `${path}.blocks[${blockIndex}]`;
      if (!isRecord(block)) {
        errors.push(`${blockPath} is not an object`);
        return;
      }
      validateBlock(block, blockPath, errors);
    });
  });

  return errors;
};

export const validateToolDoc = (value: unknown): void => {
  const errors = collectToolDocErrors(value);
  if (errors.length === 0) return;

  const slug = isRecord(value) && isText(value.slug) ? value.slug : '(unknown)';
  throw new Error(`Invalid tool doc ${slug}: ${errors.join('; ')}`);
};
