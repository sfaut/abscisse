/**
 * What the site gives to a language model, written at the end of the build: each page of the manual
 * in Markdown, beside its address (`bar.md` for `bar/`), the guide, the schema, and `llms.txt`,
 * which lists them (https://llmstxt.org).
 */

import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import type { AstroIntegration } from 'astro'

import { toMarkdown } from './page.ts'

/** A part of the menu: its name, and its pages. */
export interface Part {
  label: string
  items: string[]
}

/** The playground is used, not read: it stays a page. */
export const NOT_READ = ['playground']

/** Files of the library that the site gives too, by their name there. */
const GIVEN = { 'guide.md': '../../../docs/GUIDE.md', 'schema.json': '../../../schema.json' }

/**
 * Writes the pages in Markdown and `llms.txt`.
 *
 * @param parts Menu of the manual.
 * @param home Address of the site, with its last slash.
 */
export const markdown = (parts: Part[], home: string): AstroIntegration => ({
  name: 'markdown',
  hooks: {
    'astro:build:done': ({ dir, logger, pages }) => {
      const names = parts.flatMap(({ items }) => items).filter((name) => !NOT_READ.includes(name))
      const built = pages.map(({ pathname }) => pathname.replace(/\/$/, ''))
      const forgotten = built.filter(
        (name) =>
          name !== '' && name !== '404' && !names.includes(name) && !NOT_READ.includes(name),
      )
      if (forgotten.length > 0) throw new Error(`Pages out of the menu: ${forgotten.join(', ')}`)

      const base = new URL(home).pathname
      const link = (href: string) => {
        if (!href.startsWith(base)) return href
        const [path = '', hash] = href.slice(base.length).split('#')
        const name = path.replace(/\/$/, '')
        const isWritten = names.includes(name)
        if (!isWritten && name !== '' && !NOT_READ.includes(name))
          throw new Error(`A link to a page that does not exist: ${href}`)
        return `${home}${isWritten ? `${name}.md` : path}${hash === undefined ? '' : `#${hash}`}`
      }
      const told = new Map<string, string>()
      for (const name of names) {
        const page = toMarkdown(readFileSync(new URL(`${name}/index.html`, dir), 'utf8'), link)
        writeFileSync(new URL(`${name}.md`, dir), page.text)
        told.set(name, `- [${page.title}](${home}${name}.md): ${page.description}`)
      }
      for (const [name, path] of Object.entries(GIVEN))
        copyFileSync(fileURLToPath(new URL(path, import.meta.url)), new URL(name, dir))
      writeFileSync(new URL('llms.txt', dir), index(parts, told, home))
      logger.info(`${names.length} pages in Markdown, and llms.txt`)
    },
  },
})

/**
 * The text of `llms.txt`.
 *
 * @param parts Menu of the manual.
 * @param told Line of each page.
 * @param home Address of the site.
 */
const index = (parts: Part[], told: Map<string, string>, home: string) =>
  `# Abscisse

> A JavaScript library that draws charts in SVG from rows of data and a short description. It groups the rows and computes the figures by itself. For a plain page, Vue, or an HTML element.

A chart is made of three parts: \`data\`, the rows; \`spec\`, what to draw; \`options\`, how to draw it, which can be left out.

\`\`\`js
import { createChart } from 'abscisse'

createChart(document.getElementById('chart'), {
  data: [
    { shop: 'Port', cups: 412 },
    { shop: 'Park', cups: 366 },
  ],
  spec: { kind: 'bar', x: { field: 'shop' }, y: [{ field: 'cups' }] },
})
\`\`\`

The place of the chart needs a height. \`checkChart({ data, spec, options })\` lists every error, each with what to give instead. It runs in Node too.

## To write a chart

- [Guide](${home}guide.md): from a question to the right chart, in one page. Read it first.
- [Schema](${home}schema.json): every setting, with its values, its limits and its default, as a JSON Schema.

${parts
  .map(({ label, items }) => {
    const lines = items.flatMap((name) => told.get(name) ?? [])
    return `## ${label}\n\n${lines.join('\n')}\n`
  })
  .join('\n')}
## Optional

- [Playground](${home}playground/): to try a chart in a browser.
- [Source code](https://github.com/sfaut/abscisse)
- [Changes of each version](https://github.com/sfaut/abscisse/blob/master/docs/CHANGELOG.md)
`
