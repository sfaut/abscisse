// @vitest-environment node
/**
 * What the README and the guide show is right: their charts pass the check, and their settings are
 * those of the library.
 */

import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

import {
  type ChartInput,
  checkChart,
  completeOptions,
  type DataQuery,
  type DataSource,
  dataSource,
  tableFromRows,
} from '../src/index'

const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')
const guide = read('docs/GUIDE.md')
const blocks = [...guide.matchAll(/```json\n(.*?)```/gs)].map(([, text]) => text as string)
const inline = [...guide.matchAll(/`(\{ .*?\})`/g)]
  .map(([, text]) => text as string)
  .filter((text) => !text.includes('"every"') && !text.includes('"month"'))

describe('guide', () => {
  it.each(blocks)('shows a chart that can be drawn: %s', async (text) => {
    expect(await checkChart(JSON.parse(text) as ChartInput)).toEqual([])
  })

  it.each(inline)('shows settings that exist: %s', (text) => {
    expect(() => completeOptions(JSON.parse(text))).not.toThrow()
  })

  it('shows enough of them', () => {
    expect(blocks.length).toBeGreaterThan(1)
    expect(inline.length).toBeGreaterThan(10)
  })
})

describe('README, from a server', () => {
  const section = read('README.md').split('### From a server')[1]?.split('## Check')[0] ?? ''
  const [computed = '', detail = '', source = ''] = [...section.matchAll(/```js\n(.*?)```/gs)].map(
    ([, text]) => (text as string).replace(/^import .*\n/, ''),
  )
  const [question = '', answer = ''] = [...section.matchAll(/```json\n(.*?)```/gs)].map(
    ([, text]) => text as string,
  )

  /**
   * Runs an example as it is shown, and gives what it hands to `createChart`.
   *
   * @param text Example.
   * @param rows Answer of the server.
   */
  async function run(text: string, rows: unknown) {
    const fetch = vi.fn<(address: string, sent?: { body: string }) => Promise<unknown>>(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(rows) }),
    )
    const body = `return (async () => {${text}})()`
    let chart: ChartInput | undefined
    const example = new Function('fetch', 'createChart', 'tableFromRows', 'host', body)
    const create = (_: unknown, input: ChartInput) => (chart = input)
    await (example(fetch, create, tableFromRows, null) as Promise<void>)
    return { chart: chart as unknown as ChartInput, fetch }
  }

  it.each([
    ['computed by the server', computed],
    ['given one by one', detail],
  ])('draws the rows %s', async (_, text) => {
    const { chart } = await run(text, [{ shop: 'Port', cups: 9 }])
    expect(await checkChart(chart)).toEqual([])
  })

  it('sends the question shown, and reads the answer shown', async () => {
    const { chart, fetch } = await run(source, JSON.parse(answer))
    expect(await checkChart(chart)).toEqual([])
    const query = JSON.parse(question) as DataQuery
    const table = await (chart.data as DataSource).read(query, new AbortController().signal)
    expect(JSON.parse(fetch.mock.calls.at(-1)?.[1]?.body ?? '')).toEqual(query)
    expect(table.columns.map(({ values }) => values)).toEqual([
      ['2026-01', '2026-02'],
      [5, 8],
    ])
  })

  it.each([
    [{ field: 'shop' }, 'max'],
    [{ field: 'sold_at', period: 'week' }, 'sum'],
    [{ field: 'sold_at', period: { every: 10, unit: 'minute' } }, 'sum'],
    [{ field: 'sold_at', part: 'day-of-week' }, 'sum'],
    [{ field: 'cups', bins: { width: 5 } }, 'count'],
  ] as const)('quotes the refusal of %j', async (x, compute) => {
    const { chart, fetch } = await run(source, [])
    const y = [{ field: 'cups', compute }]
    const [problem] = await checkChart({ ...chart, spec: { kind: 'bar', x, y } })
    expect(section).toContain(`\`${problem?.text}\``)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('names the periods as the library does', async () => {
    const periods = [...section.matchAll(/\| `([a-z-]+)` +\| `([\dTXHQW:.-]+)`/g)]
    expect(periods.length).toBe(13)
    const at = '2026-01-26T10:20:05.123456'
    for (const [, period, name] of periods) {
      const date = period === 'quarter' ? '2026-04-01' : at
      const query = {
        groups: [{ field: 'at', period }],
        measures: [{ field: 'n', compute: 'sum' }],
      }
      const { columns } = await dataSource([{ at: date, n: 1 }]).read(
        query as DataQuery,
        new AbortController().signal,
      )
      expect(columns[0]?.values).toEqual([name])
    }
  })
})

describe('package', () => {
  it('names its own version wherever an address names one', () => {
    const { version } = JSON.parse(read('package.json')) as { version: string }
    const texts = [guide, read('README.md')].join('\n')
    const named = [...texts.matchAll(/abscisse@([\d.]+)/g)].map(([, one]) => one)
    expect(new Set(named)).toEqual(new Set([version]))
    expect(read('docs/CHANGELOG.md')).toContain(`## v${version} `)
  })
})
