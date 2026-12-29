/**
 * The examples of the site: each one is run as it is shown, and draws what its page says.
 */

import { readdirSync, readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

import { describe, expect, it, vi } from 'vitest'

import { checkChart, type ChartInput, dataSource, tableFromRows } from '../src'
import type { DataQuery, DataSource, Rows } from '../src/contracts/data'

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

describe('Sources', () => {
  const page = readFileSync('site/src/content/docs/sources.mdx', 'utf8')
  const read = (name: string) => readFileSync(`${FOLDER}/sources/${name}`, 'utf8')
  const rows = JSON.parse(read('answer.json')) as Rows
  const question = JSON.parse(read('question.json')) as DataQuery

  /**
   * Runs the source shown, before a server that gives its answer.
   *
   * @param answer Answer of the server.
   */
  function runSource(answer: Partial<Response>) {
    const fetch = vi.fn<(address: string, sent: RequestInit) => Promise<unknown>>(() =>
      Promise.resolve(answer),
    )
    let chart: ChartInput | undefined
    const names = ['createChart', 'tableFromRows', 'document', 'fetch']
    const create = (_: unknown, input: ChartInput) => (chart = input)
    const body = read('source.js').replace(/^import .*$/gm, '')
    new Function(...names, body)(create, tableFromRows, { getElementById: () => null }, fetch)
    const { data, spec } = chart as unknown as ChartInput
    return { data: data as DataSource, spec, fetch }
  }

  it('asks the question shown, and draws the answer shown', async () => {
    const { data, spec, fetch } = runSource({ ok: true, json: () => Promise.resolve(rows) })
    expect(await checkChart({ data, spec })).toEqual([])
    expect(JSON.parse(fetch.mock.calls[0]?.[1].body as string)).toEqual(question)
    const { columns } = await data.read(question, new AbortController().signal)
    expect(columns.map(({ values }) => values)).toEqual([
      ['2026-01', '2026-02', '2026-03'],
      [412, 366, 508],
    ])
  })

  it('tells the error of the server', async () => {
    const { data, spec } = runSource({ ok: false })
    const [problem] = await checkChart({ data, spec })
    expect(problem?.text).toContain('The server does not answer')
  })

  it('answers with the query shown', () => {
    const { DatabaseSync } = process.getBuiltinModule('node:sqlite')
    const database = new DatabaseSync(':memory:')
    database.exec('CREATE TABLE orders (sold_at TEXT, cups INTEGER)')
    const insert = database.prepare('INSERT INTO orders VALUES (?, ?)')
    for (const { sold_at, cups } of rows) {
      insert.run(`${sold_at}-05`, cups - 2)
      insert.run(`${sold_at}-20`, 2)
    }
    expect(
      database
        .prepare(read('figures.sql'))
        .all()
        .map((row) => ({ ...row })),
    ).toEqual(rows)
    database.close()
  })

  it('receives the question shown, and writes the query shown', () => {
    const [line, body] = read('request.http').split('\n\n')
    expect(line).toBe('POST /figures')
    expect(JSON.parse(body ?? '')).toEqual(question)
    const write = new Function(`${read('write.js')}; return writeQuery`)() as (
      asked: DataQuery,
    ) => string
    const flat = (query: string) =>
      query
        .replace(/ --.*$/gm, '')
        .replace(/\s+/g, ' ')
        .trim()
    expect(flat(write(question))).toBe(flat(read('figures.sql')))
    expect(write({ ...question, groups: [] })).toBe('SELECT sum(cups) AS cups FROM orders ')
    const other = { field: 'cups; DROP TABLE orders', compute: 'sum' }
    expect(() => write({ groups: [], measures: [other] })).toThrow('Refused')
  })

  it('accepts and refuses what is shown, without a call to the server', async () => {
    const code = read('limits.js')
    const { capabilities, accepted, refused } = new Function(
      `${code}; return { capabilities, accepted, refused }`,
    )() as { capabilities: DataSource['capabilities'] } & Record<string, ChartInput['spec']>
    const { data, fetch } = runSource({ ok: true, json: () => Promise.resolve([]) })
    expect(data.capabilities).toEqual(capabilities)
    expect(await checkChart({ data, spec: accepted! })).toEqual([])
    fetch.mockClear()
    const [problem] = await checkChart({ data, spec: refused! })
    expect(code).toContain(`// ${problem?.text}\n`)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('names the periods as the README, whose names are tested', () => {
    const names = (text: string) => text.match(/^\| `[a-z-]+` +\| `[\dTXHQW:.-]+`.*/gm)
    expect(names(page)).toEqual(names(readFileSync('README.md', 'utf8')))
    expect(names(page)).toHaveLength(13)
  })

  it('lists every value of the capabilities, and the numbers of the parts', async () => {
    const row = (name: string) => new RegExp(`^\\| \`${name}\` .*$`, 'm').exec(page)?.[0] ?? ''
    const values = (name: string) =>
      [...(row(name).split('|')[2] ?? '').matchAll(/`'([\w-]+)'`/g)].map(([, value]) => value)
    const { capabilities } = dataSource([])
    expect(values('computes')).toEqual(capabilities.computes)
    expect(values('periods')).toEqual(capabilities.periods)
    expect(values('parts')).toEqual(capabilities.parts)
    const numbers = page.split('## How to write a part')[1] ?? ''
    for (const part of capabilities.parts ?? []) {
      const [, from, to] = new RegExp(`\\| \`${part}\` +\\| (\\d+) to (\\d+)`).exec(numbers) ?? []
      const query = { groups: [{ field: 'at', part }], measures: [{ field: 'n', compute: 'sum' }] }
      const { columns } = await dataSource([
        // A Monday, a Sunday, and a day of a week 53
        { at: '2026-01-26T00:00:00', n: 1 },
        { at: '2026-05-31T23:59:59', n: 1 },
        { at: '2026-12-31T12:00:00', n: 1 },
      ]).read(query, new AbortController().signal)
      const answered = columns[0]?.values as number[]
      expect([part, answered[0], answered.at(-1)]).toEqual([part, Number(from), Number(to)])
    }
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
