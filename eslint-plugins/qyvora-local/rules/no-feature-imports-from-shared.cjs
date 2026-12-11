'use strict';

const path = require('node:path');

// Existing ownership debt is allowed only as an exact file + import pair.
// This keeps current builds green while preventing the boundary from growing.
const BASELINE_IMPORTS = new Set([
  'src/shared/seo/toolSeo.ts|@/features/marketing/data/tools/registry',
  'src/shared/seo/toolSeo.ts|@/features/marketing/data/tools',
  'src/shared/seo/toolSeoCore.ts|@/features/marketing/data/tools/registry',
  'src/shared/seo/toolSeoCore.ts|@/features/marketing/data/tools/types',
  'src/shared/seo/toolSeoForPrerender.ts|@/features/marketing/data/tools/registry',
  'src/shared/seo/toolSeoForPrerender.ts|@/features/marketing/data/tools',
  'src/shared/constants/achievements.tsx|@/features/student/data/courses/courseStructure',
  'src/shared/constants/achievements.tsx|@/features/student/data/courses/courseIcons',
  'src/shared/constants/achievements.tsx|@/features/student/constants/labs',
  'src/shared/constants/achievements.tsx|@/features/student/constants/learningStructure',
  'src/shared/components/CourseIconBackground.tsx|@/features/student/data/courses/courseIcons',
  'src/shared/components/SEO.tsx|@/features/marketing/data/tools/registry',
  'src/shared/utils/breadcrumbBuilders.ts|@/features/student/constants/learningStructure',
  'src/shared/utils/breadcrumbBuilders.ts|@/features/student/data/courses/courseStructure',
  'src/shared/utils/curriculumBuilders.ts|@/features/student/constants/learningStructure',
  'src/shared/utils/curriculumBuilders.ts|@/features/student/data/courses/courseStructure',
  'src/shared/learning/labIdentity.ts|@/features/student/constants/learningStructure',
  'src/shared/learning/types/blocks.ts|@/features/student/data/courses/types',
  'src/shared/learning/utils/apiBlockAdapter.ts|@/features/student/data/courses/types',
  'src/shared/components/layout/PublicNavigation.tsx|@/features/marketing/data/tools/registry',
  'src/shared/components/layout/PublicNavigation.tsx|@/features/marketing/data/products/registry',
  'src/shared/components/walkthrough/WalkthroughLayout.tsx|@/features/student/components/SimulatedTerminal/types',
  'src/shared/components/walkthrough/WalkthroughLayout.tsx|@/features/student/data/simulations/terminal-configs',
  'src/shared/components/walkthrough/WalkthroughLayout.tsx|@/features/student/hooks/useLabConnection',
  'src/shared/components/walkthrough/WalkthroughLayout.tsx|@/features/student/components/simulations',
  'src/shared/components/learning/TerminalWrapper.tsx|@/features/student/components/SimulatedTerminal/TerminalShell',
  'src/shared/components/learning/TerminalWrapper.tsx|@/features/student/components/SimulatedTerminal/types',
]);

const isFeatureSpecifier = (specifier) =>
  typeof specifier === 'string' &&
  (specifier.startsWith('@/features/') || /(?:^|\/)features\//.test(specifier));

const isTestFile = (filename) =>
  /(?:^|\/)(__tests__|tests)(?:\/|$)|\.(?:test|spec)\.[cm]?[jt]sx?$/.test(filename);

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent shared and core modules from importing feature-owned code.',
    },
    schema: [],
    messages: {
      featureImport:
        'Shared/core code must not import feature-owned modules. Move the dependency to app/feature composition or settle a domain owner; exact legacy imports are tracked in this rule.',
    },
  },

  create(context) {
    const filename = path.relative(process.cwd(), context.getFilename()).replace(/\\/g, '/');
    if ((!filename.startsWith('src/shared/') && !filename.startsWith('src/core/')) || isTestFile(filename)) {
      return {};
    }

    const check = (node, specifier) => {
      if (!isFeatureSpecifier(specifier)) return;
      if (BASELINE_IMPORTS.has(`${filename}|${specifier}`)) return;
      context.report({ node, messageId: 'featureImport' });
    };

    return {
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source.value);
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        check(node, node.source.value);
      },
      TSImportType(node) {
        check(node, node.parameter.value);
      },
      CallExpression(node) {
        if (node.callee.type === 'Import' && node.arguments.length === 1) {
          const [argument] = node.arguments;
          if (argument.type === 'Literal') check(node, argument.value);
        }
      },
    };
  },
};
