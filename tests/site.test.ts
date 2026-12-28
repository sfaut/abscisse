/**
 * The examples of the site: each one is run as it is shown, and draws what its page says.
 */

import { readdirSync, readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

import { describe, expect, it, vi } from 'vitest'

import { checkChart, type ChartInput, dataSource } from '../src'
import type { Rows } from '../src/contracts/data'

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

/**
 * Text of an example on data.
 *
 * @param name Name of the example.
 */
const part = (name: string) => readFileSync(`${FOLDER}/data/${name}.js`, 'utf8')

describe('Your data', () => {
  const page = readFileSync('site/src/content/docs/data.mdx', 'utf8')
  const rows = new Function(`${part('rows')}; return data`)() as Rows

  /**
   * Runs parts of a script one after the other, before a server that answers with the rows.
   *
   * @param names Names of the examples.
   */
  async function runParts(...names: string[]) {
    const update = vi.fn<(input: Partial<ChartInput>) => void>()
    let chart: ChartInput | undefined
    const create = (_: unknown, input: ChartInput) => {
      chart = input
      return { update }
    }
    const fetch = () => Promise.resolve({ json: () => Promise.resolve(rows) })
    const body = `return (async () => {${names.map(part).join('\n')}; return { data, spec }})()`
    const given = (await new Function('createChart', 'document', 'fetch', body)(
      create,
      { getElementById: () => null },
      fetch,
    )) as ChartInput
    return { chart: chart ?? given, update }
  }

  /**
   * The figures of a chart, computed as it asks.
   *
   * @param chart Chart.
   */
  async function figures({ data, spec }: ChartInput) {
    expect(await checkChart({ data, spec })).toEqual([])
    const query = { groups: [spec.x!], measures: spec.y }
    const { columns } = await dataSource(data as Rows).read(query, new AbortController().signal)
    return columns.map(({ values }) => values)
  }

  it.each(['rows', 'columns', 'server'])('gives the same figures from %s', async (name) => {
    const { chart } = await runParts(name, 'same')
    expect(await figures(chart)).toEqual([
      ['Port', 'Park', 'Market'],
      [9, 5, 4],
    ])
  })

  it('draws the figures already computed as they are', async () => {
    const { chart } = await runParts('computed')
    expect(await checkChart(chart)).toEqual([])
    expect(chart.data).toEqual([
      { shop: 'Port', cups: 9 },
      { shop: 'Park', cups: 5 },
      { shop: 'Market', cups: 4 },
    ])
    const [problem] = await checkChart({ ...chart, data: rows })
    expect(page).toContain(`\n${problem?.text}\n`)
  })

  it('gives the data again when it changes', async () => {
    const { chart, update } = await runParts('computed', 'update')
    expect(update).toHaveBeenCalledWith({ data: chart.data })
  })

  it.each([412, 4.5, '412', null, undefined])('takes %j as a number', async (cups) => {
    const data = [{ shop: 'Port', cups }, { shop: 'Park' }]
    const spec = { kind: 'bar', x: { field: 'shop' }, y: [{ field: 'cups' }] } as const
    expect(await checkChart({ data, spec: { ...spec, y: [...spec.y] } })).toEqual([])
  })

  it('takes the dates shown, and quotes the refusal of another', async () => {
    const spec: ChartInput['spec'] = {
      kind: 'bar',
      x: { field: 'sold_at', period: 'month' },
      y: [{ field: 'cups', compute: 'sum' }],
    }
    const dates = ['2026-01-05', '2026-01-05T10:27', new Date(0).toISOString()]
    for (const sold_at of dates) {
      expect(await checkChart({ data: [{ sold_at, cups: 1 }], spec })).toEqual([])
    }
    const [problem] = await checkChart({ data: [{ sold_at: '05/01/2026', cups: 1 }], spec })
    expect(page).toContain(`\n${problem?.text}\n`)
  })
})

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
