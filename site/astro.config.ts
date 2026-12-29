import { fileURLToPath } from 'node:url'

import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'

import { code } from './src/code.ts'
import { markdown, type Part } from './src/markdown/integration.ts'

const SITE = 'https://sfaut.github.io'
const BASE = '/abscisse'

/** The menu of the manual, in its order. */
const PARTS: Part[] = [
  { label: 'Start', items: ['quick-start', 'data', 'sources', 'playground'] },
  {
    label: 'Every chart',
    items: ['titles', 'axes', 'values', 'tooltip', 'colors', 'size', 'texts', 'methods'],
  },
  {
    label: 'Each chart',
    items: [
      'line',
      'bar',
      'histogram',
      'pie',
      'ranking',
      'radar',
      'funnel',
      'sankey',
      'gauge',
      'unit',
      'heatmap',
    ],
  },
]

/**
 * Address of a source file of the library.
 *
 * @param path Path from this folder.
 */
const source = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The site of Abscisse, static, served by GitHub Pages under the name of the repository. Its charts
// are drawn by the sources of the library: they show what the next version does.
export default defineConfig({
  site: SITE,
  base: BASE,
  integrations: [
    starlight({
      title: 'Abscisse',
      description: 'Charts drawn in SVG from your data and a short description.',
      favicon: '/favicon.svg',
      customCss: [
        '@fontsource-variable/mona-sans/standard.css',
        '@fontsource-variable/geist-mono/index.css',
        './src/styles/theme.css',
        './src/styles/manual.css',
      ],
      components: {
        Pagination: './src/components/Pagination.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      expressiveCode: code,
      social: [{ icon: 'github', label: 'Source code', href: 'https://github.com/sfaut/abscisse' }],
      sidebar: PARTS,
      routeMiddleware: './src/markdown/head.ts',
    }),
    markdown(PARTS, `${SITE}${BASE}/`),
  ],
  vite: {
    resolve: {
      alias: [{ find: /^abscisse$/, replacement: source('../src/index.ts') }],
      dedupe: ['vue'],
    },
    server: { fs: { allow: [source('..')] } },
  },
})
