/**
 * The examples of the site: each one is run as it is shown, and draws what its page says.
 */

import { readdirSync, readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

import { describe, expect, it } from 'vitest'

import { checkChart, type ChartInput } from '../src'

const FOLDER = 'site/src/examples'

/** The first chart, one file per way to write it; the page of TypeScript only loads `chart.ts`. */
const FIRST = readdirSync(`${FOLDER}/first`).filter((file) => file !== 'typescript.html')

/**
 * Runs an example, and gives the chart it asks for.
 *
 * @param file File of the example.
 */
function run(file: string): ChartInput {
  const text = readFileSync(`${FOLDER}/${file}`, 'utf8')
  const script = /<script[^>]*>(.*?)<\/script>/s.exec(text)?.[1] ?? text
  const plain = file.endsWith('.ts') ? stripTypeScriptTypes(script) : script
  const body = plain.replace(/^\s*import .*$/gm, '')
  if (file.endsWith('.vue')) return new Function(`${body}; return { data, spec }`)() as ChartInput
  const place = {}
  let chart: ChartInput | undefined
  const create = (_: unknown, input: ChartInput) => (chart = input)
  new Function('createChart', 'document', body)(create, { getElementById: () => place })
  return chart ?? (place as ChartInput)
}

describe('Quick start', () => {
  it.each(FIRST)('draws the same first chart with %s', async (file) => {
    const chart = run(`first/${file}`)
    expect(chart).toEqual(run('first/esm.html'))
    expect(chart.spec.kind).toBe('bar')
    expect(await checkChart(chart)).toEqual([])
  })

  it.each(['kind', 'series', 'sums', 'options'])('draws the change "%s"', async (name) => {
    expect(await checkChart(run(`changes/${name}.js`))).toEqual([])
  })

  it('shows a chart that cannot be drawn, and why', async () => {
    const problems = await checkChart(run('changes/mistake.js'))
    expect(problems.map(({ text }) => text)).toEqual([expect.stringContaining('"cup"')])
  })
})
