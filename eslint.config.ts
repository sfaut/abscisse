import { defineConfig, globalIgnores } from 'eslint/config'
import skipFormatting from 'eslint-config-prettier/flat'
import astro from 'eslint-plugin-astro'
import tseslint from 'typescript-eslint'

/** What no file of the package imports: Prisme, and the modules of D3 that write in the page. */
const FOREIGN = [
  {
    group: ['@/*', '@pivot-engine*', 'prisme*', '**/web/**', '**/crates/**'],
    caseSensitive: true,
    message: 'Abscisse knows nothing of Prisme.',
  },
  {
    group: ['d3', 'd3-selection', 'd3-axis', 'd3-transition', 'd3-zoom', 'd3-brush', 'd3-drag'],
    message: 'D3 computes, Abscisse draws.',
  },
]

export default defineConfig(
  globalIgnores(['**/dist/**', 'site/.astro/**']),
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  { rules: { '@typescript-eslint/no-restricted-imports': ['error', { patterns: FOREIGN }] } },
  {
    name: 'abscisse/core',
    files: ['src/**/*.ts'],
    ignores: ['src/vue.ts', 'src/element.ts', 'src/single.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            ...FOREIGN,
            {
              group: ['vue', '**/vue', '**/vue.ts', '**/element', '**/element.ts'],
              message: 'The core knows no wrapper.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'abscisse/examples',
    // Some examples of the site are a part of a script, which the next one uses.
    files: ['site/src/examples/**'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' },
  },
  skipFormatting,
)
