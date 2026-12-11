'use strict';

const { RuleTester } = require('eslint');
const rule = require('../rules/no-feature-imports-from-shared.cjs');

const tester = new RuleTester({
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
});

tester.run('no-feature-imports-from-shared', rule, {
  valid: [
    {
      filename: 'src/shared/ui/Button.tsx',
      code: "import { clsx } from 'clsx';",
    },
    {
      filename: 'src/shared/seo/schema.ts',
      code: "import { SITE_IDENTITY } from '@/shared/config/siteIdentity';",
    },
    {
      filename: 'src/shared/components/SEO.test.tsx',
      code: "import SEO from '@/features/marketing/components/SEO';",
    },
    {
      filename: 'src/features/student/pages/Home.tsx',
      code: "import Button from '@/shared/components/ui/Button';",
    },
  ],
  invalid: [
    {
      filename: 'src/shared/components/Example.tsx',
      code: "import { featureThing } from '@/features/student/featureThing';",
      errors: [{ messageId: 'featureImport' }],
    },
    {
      filename: 'src/core/services/example.ts',
      code: "export { featureThing } from '../features/admin/featureThing';",
      errors: [{ messageId: 'featureImport' }],
    },
    {
      filename: 'src/shared/components/Example.tsx',
      code: "const feature = import('@/features/marketing/feature');",
      errors: [{ messageId: 'featureImport' }],
    },
  ],
});
