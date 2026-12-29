/**
 * A chart written for its reader: its description, a script, a whole page.
 */
import { write } from '../choices/choice.ts'
import type { Sheet } from './link.ts'

/**
 * Where a page without a build takes the library.
 */
export const FROM_CDN = 'https://unpkg.com/abscisse'

/**
 * The element that the scripts draw in.
 */
export const PLACE = '<div id="chart" style="height: 20rem"></div>\n'

/**
 * Writes the description and the options of a chart, as the documentation does.
 *
 * @param sheet Chart.
 */
export function writeCode({ spec, options }: Pick<Sheet, 'spec' | 'options'>): string {
  const isPlain = Object.keys(options).length === 0
  return `const spec = ${write(spec, 60)}${isPlain ? '' : `\n\nconst options = ${write(options, 60)}`}\n`
}

/**
 * Writes the whole script of a chart, with its data.
 *
 * @param sheet Chart.
 * @param from Where the library comes from.
 */
export function writeScript(sheet: Sheet, from = 'abscisse'): string {
  const given = Object.keys(sheet.options).length === 0 ? 'data, spec' : 'data, spec, options'
  return `import { createChart } from '${from}'

const data = ${write(sheet.data, 100)}

${writeCode(sheet)}
createChart(document.getElementById('chart'), { ${given} })
`
}

/**
 * Writes a page that draws a chart, to open as it is.
 *
 * @param sheet Chart.
 */
export function writePage(sheet: Sheet): string {
  // A text of the data cannot close the script.
  const script = writeScript(sheet, FROM_CDN).replaceAll('</', '<\\/')
  return `<!doctype html>
<meta charset="utf-8" />
<title>Chart</title>

${PLACE}
<script type="module">
${script.trimEnd().replace(/^(?=.)/gm, '  ')}
</script>
`
}
