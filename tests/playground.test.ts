/**
 * The playground: what it reads, what it offers, and what it starts from.
 */

import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { write } from '../site/src/choices/choice'
import { readData, typeOf, writeData } from '../site/src/playground/data'
import { DATASETS } from '../site/src/playground/datasets'
import { LONGEST, readLink, writeLink } from '../site/src/playground/link'
import { controls, type Host, SHARED_PATHS } from '../site/src/playground/form'
import { readScript } from '../site/src/playground/literal'
import { changeSheet, changeKind, guess, rowsBehind } from '../site/src/playground/playground'
import { SERVICES } from '../site/src/playground/openIn'
import { writeCode, writePage } from '../site/src/playground/write'
import { isWritable } from '../site/src/playground/tryIt'
import { DRAWN, type Kind } from '../site/src/schema/kinds'
import { type Node, nodeAt, resolved } from '../site/src/schema/settings'
import { checkChart, dataSource, type Picked, type Rows } from '../src'

const rows: Rows = [
  { shop: 'Port', year: '2026', cups: 412, note: 'a, "b"' },
  { shop: 'Park', year: '2027', cups: null, note: '' },
]

describe('What is written in the playground', () => {
  it('reads the values of a script, never its code', () => {
    const text = `import { x } from 'y'
      // A comment, with 'quotes'
      const spec = { kind: "bar", 'x': { field: 'it\\'s' }, y: [{ field: \`n\` },], };
      const options = { a: -1.5e2, b: [true, null], }
      const chart = createChart(document.getElementById('chart'), { spec })
      alert(1)`
    const found = readScript(text)
    expect(found.get('spec')!.value).toEqual({
      kind: 'bar',
      x: { field: "it's" },
      y: [{ field: 'n' }],
    })
    expect(found.get('options')!.value).toEqual({ a: -150, b: [true, null] })
    for (const wrong of [
      'alert(1)',
      '{ a: b }',
      '{ a: `${1}` }',
      '{ a: 1',
      '[1 2]',
      '{ a: 1 + 1 }',
    ])
      expect(() => readScript(wrong), wrong).toThrow(/^Line 1: /)
    expect(() => readScript('{\n  a: 1\n  b: 2\n}')).toThrow('Line 3: "," or "}" is expected')
  })

  it('leaves the prototype of the objects alone', () => {
    const { value } = readScript('{ __proto__: { polluted: true } }').get('')!
    expect((value as Record<string, unknown>).polluted).toBeUndefined()
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('reads back what it writes', () => {
    const value = { a: "it's", 'b-c': ['\\', '\n', ''], d: {}, e: [], f: { g: [1, 2.5, null] } }
    expect(readScript(write(value, 20)).get('')!.value).toEqual(value)
    expect(readData(writeData(rows)).data).toEqual(rows)
  })

  it('reads the examples of the documentation', () => {
    const folder = 'site/src/examples/kinds'
    for (const file of readdirSync(folder)) {
      const text = readFileSync(`${folder}/${file}`, 'utf8')
      expect([...readScript(text).keys()]).toEqual(['data', 'spec', 'options'])
      expect(readData(text).format).toMatch(/^(objects|columns)$/)
    }
  })

  it.each([
    ['commas', 'shop,cups\nPort,412\nPark,\n'],
    ['semicolons', 'shop;cups\r\nPort;412\r\nPark;\r\n'],
    ['tabs', 'shop\tcups\nPort\t412\n\nPark'],
  ])('reads a table with %s', (name, text) => {
    const { data, format, places } = readData(text)
    expect(data).toEqual([
      { shop: 'Port', cups: 412 },
      { shop: 'Park', cups: null },
    ])
    expect(format).toContain(name)
    expect(text.slice(...places[0]!)).toMatch(/^Port.412$/)
  })

  it.each(['[{ "shop": "Port", "cups": 412 }]', "const data = [{ shop: 'Port', cups: 412 }];"])(
    'reads the objects of %s',
    (text) => {
      const { data, places } = readData(text)
      expect(data).toEqual([{ shop: 'Port', cups: 412 }])
      expect(text.slice(...places[0]!)).toMatch(/^\{.*\}$/)
    },
  )

  it('keeps a quoted number, a code and a long number as texts', () => {
    const { data } = readData('a,b,c\n"2026",007,12a\n2027,012,3')
    expect(data).toEqual([
      { a: '2026', b: '007', c: '12a' },
      { a: '2027', b: '012', c: '3' },
    ])
    expect(readData('{ a: [1, 2] }').data).toEqual({ a: [1, 2] })
  })

  it.each(['', '[1, 2]', 'a,a\n1,2', 'a\n1,2', 'a\n"1"2', 'a\n"1'])('refuses %j', (text) => {
    expect(() => readData(text)).toThrow()
  })

  it('holds a chart in a link', async () => {
    const sheet = {
      data: rows,
      spec: { kind: 'bar' as const, y: [{ field: 'cups' }] },
      options: {},
    }
    const link = await writeLink(sheet)
    expect(link).toMatch(/^[\w-]+$/)
    expect(await readLink(link)).toEqual(sheet)
    for (const wrong of ['', 'x', '%%%', link.slice(0, 20), btoa('null')])
      expect(await readLink(wrong)).toBeNull()
  })
})

describe('The datasets of the playground', () => {
  const starts = DATASETS.flatMap(({ id, rows: data, starts: own }) =>
    own.map((start) => [`${id}, ${start.name}`, { data, ...start }] as const),
  )

  it('give every kind something to draw', () => {
    const kinds = new Set(starts.map(([, { spec }]) => spec.kind))
    expect([...kinds].toSorted()).toEqual(Object.keys(DRAWN).toSorted())
  })

  it.each(starts)('draw %s', async (_, { data, spec, options }) => {
    expect(await checkChart({ data, spec, options })).toEqual([])
  })

  it.each(DATASETS)('fit in a link with $id', async ({ rows: data, starts: [{ spec }] }) => {
    expect((await writeLink({ data, spec, options: {} })).length).toBeLessThan(LONGEST)
  })

  it('open from the documentation, unless a function is needed', () => {
    const chart = { data: rows, spec: { kind: 'bar' as const, y: [{ field: 'cups' }] } }
    expect(isWritable(chart)).toBe(true)
    expect(isWritable({ ...chart, data: dataSource(rows) })).toBe(false)
    expect(isWritable({ ...chart, format: String })).toBe(false)
  })

  it.each(DATASETS)('read back what is shown of $id', ({ rows: data }) => {
    expect(readData(writeData(data)).data).toEqual(data)
  })
})

/**
 * Every setting under a node, as the path that its control bears.
 */
function pathsOf(node: Node, path: string): string[] {
  const own = resolved(node)
  if (own.properties === undefined) return [path]
  return Object.entries(own.properties).flatMap(([key, one]) => pathsOf(one, `${path}.${key}`))
}

describe('The controls of the playground', () => {
  type Sheet = Parameters<typeof changeKind>[0]
  const first = DATASETS[0]!
  let sheet: Sheet
  const host: Host = {
    get: (path) =>
      path.reduce<unknown>((at, key) => (at as Record<string, unknown> | undefined)?.[key], sheet),
    set: (path, value) => {
      sheet = changeSheet(sheet, path, value)
    },
    columns: Object.keys(first.rows[0]!),
    typeOf: (column) => typeOf(sheet.data, column),
    names: ['Port', 'Park'],
  }
  const shown = () => {
    const form = document.createElement('form')
    form.append(...controls(host, new Set()))
    return form
  }
  const startOf = (kind: Kind): Sheet => {
    const found = DATASETS.flatMap(({ rows: data, starts }) =>
      starts.map(({ spec, options = {} }) => ({ data, spec, options })),
    ).find(({ spec }) => spec.kind === kind)!
    return structuredClone(found)
  }

  it('give every setting of the schema a control', () => {
    const found = new Set<string>()
    for (const kind of Object.keys(DRAWN) as Kind[]) {
      sheet = startOf(kind)
      for (const one of shown().querySelectorAll<HTMLElement>('[data-path]'))
        found.add(one.dataset.path!)
    }
    const all = pathsOf(nodeAt('options'), 'options')
    expect(all.filter((path) => !found.has(path))).toEqual([])
    const drawn = Object.keys(nodeAt('spec').properties!).map((key) => `spec.${key}`)
    const parts = ['period', 'part', 'extent.from', 'bins.width', 'bins.empty', 'type', 'label']
    const columns = parts.map((part) => `spec.x.${part}`)
    expect([...drawn, ...columns].filter((path) => !found.has(path))).toEqual([])
  })

  it('leave out what has no effect on a kind', () => {
    sheet = startOf('pie')
    expect(shown().querySelector('[data-path^="options.axes"]')).toBeNull()
    expect(shown().querySelector('[data-path^="options.bar"]')).toBeNull()
    expect(Object.values(SHARED_PATHS).flat()).toContain('axes.x')
  })

  it('open the lists and the objects that a setting takes', () => {
    sheet = startOf('unit')
    const paths = [
      'size',
      'unit.shape',
      'unit.layout',
      'references',
      'gauge.zones',
      'gauge.targets',
    ]
    for (const path of paths) {
      sheet = startOf(path.startsWith('gauge') ? 'gauge' : path === 'references' ? 'bar' : 'unit')
      host.set(['options', ...path.split('.')], undefined)
      const place = `[data-path="options.${path}"]`
      const add = shown().querySelector<HTMLButtonElement>(`${place} > button`)
      if (add) add.click()
      else {
        const list = shown().querySelector<HTMLSelectElement>(`${place} select`)
        const last = shown().querySelector<HTMLInputElement>(`${place} label:last-child input`)
        if (list) {
          list.value = list.options[list.options.length - 1]!.value
          list.dispatchEvent(new Event('change'))
        } else last!.dispatchEvent(new Event('change'))
      }
      expect(shown().querySelector(`[data-path^="options.${path}."]`), path).not.toBeNull()
    }
  })

  // Two settings can refuse each other, which the message explains: none is badly written.
  it.each(Object.keys(DRAWN) as Kind[])(
    'write every choice of a %s as it is read',
    async (kind) => {
      const wrong: unknown[] = []
      const start = startOf(kind)
      const data = (start.data as Rows).slice(0, 20)
      sheet = start
      // The controls write in the chart as it is at that time: each choice starts from the same one.
      for (const place of shown().querySelectorAll<HTMLElement>(
        '.setting[data-path^="options."]',
      )) {
        const list = place.querySelector<HTMLSelectElement>('.widgets > select')
        const presses = [
          ...[...(list?.options ?? [])].map(({ value }) => () => {
            list!.value = value
            list!.dispatchEvent(new Event('change'))
          }),
          ...[...place.querySelectorAll('.pick input')].map(
            (box) => () => box.dispatchEvent(new Event('change')),
          ),
        ]
        for (const press of presses) {
          sheet = start
          press()
          // Two settings can refuse each other, which the message explains: none is badly written.
          const problems = await checkChart({ ...sheet, data })
          if (problems.some(({ path }) => path !== 'data'))
            wrong.push([place.dataset.path, problems])
        }
      }
      expect(wrong).toEqual([])
    },
  )

  it('leave out of the code what is at its default', () => {
    sheet = startOf('bar')
    const before = writeCode(sheet)
    const box = () =>
      shown().querySelectorAll<HTMLInputElement>('[data-path="options.tooltip.values"] input')
    const other = [...box()].find(({ checked }) => !checked)!
    other.dispatchEvent(new Event('change'))
    expect(writeCode(sheet)).not.toBe(before)
    const at = [...box()].findIndex(({ checked }) => !checked)
    box()[at]!.dispatchEvent(new Event('change'))
    expect(writeCode(sheet)).toBe(before)
  })

  it('keep the data under another kind, and only what it takes', () => {
    sheet = startOf('bar')
    const { spec, options } = changeKind(changeSheet(sheet, ['options', 'bar', 'gap'], 0.4), 'pie')
    expect(Object.keys(spec)).toEqual(['kind', 'x', 'y'])
    expect(options).toEqual({})
  })

  it('draw data that nobody described', async () => {
    for (const { rows: data } of DATASETS)
      expect(await checkChart({ data, spec: guess(data) })).toEqual([])
  })

  it('write a page that a text of the data cannot break', () => {
    const data = [{ a: '</script><script>alert(1)</script>', b: 1 }]
    const page = writePage({ data, spec: guess(data), options: {} })
    expect(page.match(/<\/script>/g)).toHaveLength(1)
  })

  it.each(SERVICES)('go to $name whole, with the data', ({ action, fields }) => {
    const sent = Object.values(fields({ data: rows, spec: guess(rows), options: {} })).join('\n')
    expect(new URL(action).protocol).toBe('https:')
    for (const part of ['id=', 'chart', 'Port', "kind: 'bar'", 'createChart', 'abscisse'])
      expect(sent).toContain(part)
  })

  it('find the rows behind a mark', async () => {
    const rowsAt = (name: string, start: number, picked: Picked) => {
      const { rows: data, starts } = DATASETS.find(({ id }) => id === name)!
      const { spec, options = {} } = starts[start]!
      return rowsBehind({ data, spec, options }, picked)
    }
    const orders = first.rows
    const where = (is: (row: Record<string, string | number>) => boolean) =>
      orders.flatMap((row, index) => (is(row) ? [index] : []))
    expect(await rowsAt('orders', 0, { x: '2026-03', series: 'Port' })).toEqual(
      where(({ sold_at: at, shop }) => String(at).startsWith('2026-03') && shop === 'Port'),
    )
    expect(await rowsAt('orders', 3, { x: 'Port', levels: ['Tea'] })).toEqual(
      where(({ shop, product }) => shop === 'Port' && product === 'Tea'),
    )
    expect(await rowsAt('orders', 5, { x: 4 })).toEqual(
      where(({ amount }) => Number(amount) >= 4 && Number(amount) < 6),
    )
    expect(await rowsAt('flows', 0, { x: 'Market' })).toHaveLength(3)
    expect(await rowsAt('flows', 0, { x: 'Web', series: 'Port' })).toEqual([0])
    expect(await rowsAt('servers', 1, { x: null })).toHaveLength(4)
    expect(await rowsAt('temperatures', 0, { x: '2026-01-02' })).toHaveLength(3)
  })
})
