/**
 * The settings shown on the site: each chart can be drawn, and no value is forgotten.
 */

import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import schema from '../schema.json'
import { axes } from '../site/src/choices/axes'
import { bar } from '../site/src/choices/bar'
import { chartOf, type Choice, inside, write } from '../site/src/choices/choice'
import { colors } from '../site/src/choices/colors'
import { size } from '../site/src/choices/size'
import { titles } from '../site/src/choices/titles'
import { tooltip } from '../site/src/choices/tooltip'
import { values } from '../site/src/choices/values'
import { settingsOf } from '../site/src/schema/settings'
import { type ChartInput, checkChart, createChart } from '../src'
import type { ChartOptions } from '../src/contracts/options'
import type { ChartSpec } from '../src/contracts/spec'
import { draw } from './drawing'

/**
 * Pages of settings: what they show, and the paths of the options they speak of.
 */
const PAGES: [string, Record<string, Choice[]>, string[]][] = [
  ['axes', axes, ['axes.x|axes.y', 'references']],
  ['titles', titles, ['title|subtitle', 'legend']],
  ['values', values, ['valueLabels']],
  ['tooltip', tooltip, ['tooltip', 'guides.x|guides.y']],
  ['colors', colors, ['colors', 'colorsByName']],
  ['size', size, ['size', 'interactive', 'edges', 'crowdedAbove']],
  ['bar', bar, ['bar']],
]

/**
 * What a reader sees of a chart: its drawing, then the tooltip and the guides at some places.
 *
 * @param input Chart, 832 pixels wide when it follows its container.
 * @param points Places read, as shares of the width and of the height.
 */
async function look(input: ChartInput, points: readonly (readonly [number, number])[]) {
  const place = document.createElement('div')
  document.body.append(place)
  const { size: given = 'container' } = input.options ?? {}
  const room = given === 'container' ? { width: 832, height: 256 } : given
  const chart = createChart(place, { ...input, options: { ...input.options, size: room } })
  await new Promise<void>((resolve) => {
    chart.on('state', ({ state }) => {
      if (state !== 'waiting') resolve()
    })
  })
  const root = place.firstElementChild as HTMLElement
  const seen = [root.innerHTML]
  for (const [across, down] of points) {
    const at = { clientX: room.width * across, clientY: room.height * down }
    root.dispatchEvent(new MouseEvent('pointermove', at))
    seen.push(root.innerHTML)
    root.dispatchEvent(new MouseEvent('pointerleave'))
  }
  chart.destroy()
  place.remove()
  return seen.join('\n').replace(/abscisse-\d+/g, 'id')
}

/**
 * The values given to a setting by the choices of a page.
 *
 * @param choices Choices.
 * @param path Path of the setting.
 */
function given(choices: Choice[], path: string): unknown[] {
  return choices.flatMap(({ options }) => {
    const step = (nodes: unknown[], key: string) =>
      nodes.flat().flatMap((node) => {
        const value = (node as Record<string, unknown> | undefined)?.[key]
        return value === undefined ? [] : [value]
      })
    return path.split('.').reduce<unknown[]>(step, [options])
  })
}

it('writes what is under the path, and tells the default', () => {
  const choice = {
    spec: axes.title[0]!.spec,
    data: {},
    options: { axes: { y: { min: 1, grid: true } } },
  }
  expect(inside(choice, 'options.axes.y')).toBe('min: 1,\ngrid: true')
  expect(inside({ ...choice, initial: true }, 'options.axes')).toBe(
    '// By default\ny: { min: 1, grid: true }',
  )
})

describe.each(PAGES)('The page "%s"', (_, groups, paths) => {
  const choices = Object.values(groups).flat()

  it('shows charts that can be drawn, under the code that asks for them', async () => {
    for (const choice of choices) {
      const chart = chartOf(choice)
      expect(await checkChart(chart)).toEqual([])
      const written = (choice as Choice).written ?? chart.options
      expect(new Function(`return ${write(written)}`)()).toEqual(written)
    }
  })

  it('shows charts that differ, at the width of the site', async () => {
    for (const [name, group] of Object.entries(groups)) {
      const drawn = await Promise.all(
        group.map((choice: Choice) => look(chartOf(choice), choice.point ? [choice.point] : [])),
      )
      // Texts are cut by default: this value alone is drawn as another.
      const same = name === 'labels' ? 1 : 0
      expect(new Set(drawn).size, name).toBe(group.length - same)
    }
  })

  it.each(paths)('shows every value of %s', (path) => {
    const places = path.split('|')
    for (const { name, values } of settingsOf(places[0]!)) {
      const shown = places.flatMap((place) =>
        given(choices, name === place ? place : `${place}.${name}`),
      )
      expect(shown, name).not.toHaveLength(0)
      for (const [, value] of values.matchAll(/`([^`{]+)`/g)) {
        expect(
          shown.map((one) => write(one)),
          name,
        ).toContain(value)
      }
    }
  })
})

describe('The charts that the page on the axes names', () => {
  const data = { x: ['a', 'b', 'c'], to: ['d', 'd', 'e'], y: [4, 9, 7] }
  const x = { field: 'x' }
  const y: ChartSpec['y'] = [{ field: 'y', compute: 'sum' }]
  const series = { field: 'x' }
  const all: ChartOptions[] = [
    { axes: { x: { title: 'X' } } },
    { references: [{ axis: 'y', at: 6 }] },
  ]
  const measured: ChartOptions[] = [
    { axes: { y: { max: 30 } } },
    { axes: { y: { scale: 'log' } } },
    { axes: { y: { grid: false } } },
  ]

  it.each<[ChartSpec, boolean, boolean]>([
    [{ kind: 'line', x, y }, true, true],
    [{ kind: 'bar', x, y }, true, true],
    [{ kind: 'histogram', x: { field: 'y' }, y: [{ field: 'y', compute: 'count' }] }, true, true],
    [{ kind: 'radar', x, y }, false, true],
    [{ kind: 'pie', x, y }, false, false],
    [{ kind: 'ranking', y, series }, false, false],
    [{ kind: 'sankey', x, y, series: { field: 'to' } }, false, false],
    [{ kind: 'funnel', x, y }, false, false],
    [{ kind: 'gauge', y }, false, false],
    [{ kind: 'unit', x, y }, false, false],
    [{ kind: 'heatmap', x, y, series }, false, false],
  ])('$kind follows what the page says', async (spec, followsAll, followsMeasured) => {
    const { shapes } = await draw(spec, data)
    for (const [settings, follows] of [
      [all, followsAll],
      [measured, followsMeasured],
    ] as const) {
      for (const options of settings) {
        const changed = (await draw(spec, data, options)).shapes
        expect(JSON.stringify(changed) !== JSON.stringify(shapes), JSON.stringify(options)).toBe(
          follows,
        )
      }
    }
  })
})

describe('The charts that the pages of the shared options name', () => {
  const data = {
    at: ['2026-01', '2026-01', '2026-02', '2026-02', '2026-03', '2026-03'],
    of: ['p', 'q', 'p', 'q', 'p', 'q'],
    n: [4, 9, 7, 5, 6, 8],
  }
  const x = { field: 'at' }
  const y = [{ field: 'n' }]
  const series = { field: 'of' }
  const sum = [{ field: 'n', compute: 'sum' }]
  const KINDS: Record<string, ChartSpec> = {
    line: { kind: 'line', x, y, series },
    bar: { kind: 'bar', x, y, series },
    histogram: {
      kind: 'histogram',
      x: { field: 'n' },
      y: [{ field: 'n', compute: 'count' }],
      series,
    },
    pie: { kind: 'pie', x: series, y: sum },
    ranking: { kind: 'ranking', x, y, series },
    podium: { kind: 'ranking', y: sum, series },
    sankey: { kind: 'sankey', x, y, series },
    radar: { kind: 'radar', x, y, series },
    funnel: { kind: 'funnel', x: series, y: sum },
    gauge: { kind: 'gauge', x: series, y: sum },
    unit: { kind: 'unit', x: series, y: sum },
    heatmap: { kind: 'heatmap', x, y, series },
  }
  const ALL = Object.keys(KINDS)
  const POINTS = [0.2, 0.35, 0.5, 0.65, 0.8].flatMap((across) =>
    [0.3, 0.5, 0.75].map((down) => [across, down] as const),
  )
  const bases = Object.fromEntries(
    ALL.map((kind) => [kind, look({ spec: KINDS[kind]!, data }, POINTS)]),
  )

  it.each<[string, ChartOptions, string[]]>([
    ['title', { title: { text: 'T' } }, ALL],
    [
      'legend',
      { legend: { place: 'right' } },
      ['line', 'bar', 'histogram', 'radar', 'unit', 'heatmap'],
    ],
    [
      'valueLabels',
      { valueLabels: { show: 'all' } },
      ['line', 'bar', 'histogram', 'sankey', 'heatmap'],
    ],
    ['tooltip.trigger none', { tooltip: { trigger: 'none' } }, ALL],
    ['tooltip.place', { tooltip: { place: 'beside' } }, ALL],
    ['tooltip.background', { tooltip: { background: 'page' } }, ALL],
    ['tooltip.opacity', { tooltip: { opacity: 1 } }, ALL],
    ['tooltip.swatch', { tooltip: { swatch: false } }, ALL],
    ['tooltip.shares', { tooltip: { shares: true } }, ALL],
    [
      'tooltip.trigger mark',
      { tooltip: { trigger: 'mark' } },
      ['line', 'bar', 'histogram', 'ranking', 'radar'],
    ],
    [
      'tooltip.values',
      { tooltip: { values: 'pointed' } },
      ['line', 'bar', 'histogram', 'ranking', 'radar'],
    ],
    ['tooltip.sort', { tooltip: { sort: 'value' } }, ['line', 'bar', 'histogram', 'radar']],
    [
      'tooltip.total',
      { tooltip: { total: true } },
      ['line', 'bar', 'histogram', 'pie', 'ranking', 'radar'],
    ],
    [
      'guides.x.line',
      { guides: { x: { line: 'dashed' } } },
      ['line', 'bar', 'histogram', 'ranking', 'radar'],
    ],
    ['guides.x.label', { guides: { x: { label: true } } }, ['line', 'bar', 'histogram']],
    ['guides.y', { guides: { y: { line: 'solid' } } }, ['line', 'bar', 'histogram']],
    ['colors', { colors: ['#000000'] }, ALL],
    [
      'colorsByName',
      { colorsByName: { p: '#123456' } },
      ALL.filter((kind) => kind !== 'funnel' && kind !== 'heatmap'),
    ],
    ['interactive', { interactive: false }, ALL],
  ])('%s', async (_, options, kinds) => {
    const following = await Promise.all(
      ALL.map(async (kind) => {
        const own = await look({ spec: KINDS[kind]!, data, options }, POINTS)
        return own === (await bases[kind]) ? [] : [kind]
      }),
    )
    expect(following.flat()).toEqual(kinds)
  })
  it.each<[string, ChartSpec['x'], ChartOptions, string[]]>([
    ['edges', { field: 'day', period: 'month' }, { edges: 'full' }, ['line', 'bar']],
    [
      'crowdedAbove',
      { field: 'at', type: 'text' },
      { crowdedAbove: 1 },
      ['bar', 'pie', 'radar', 'funnel'],
    ],
  ])('%s, by X', async (_, byX, options, kinds) => {
    const days = { ...data, day: data.at.map((month, index) => `${month}-${12 + index}`) }
    const following = await Promise.all(
      ALL.filter((kind) => !['histogram', 'podium', 'ranking', 'sankey'].includes(kind)).map(
        async (kind) => {
          const own: ChartSpec = { ...KINDS[kind]! }
          delete own.series
          const spec = { ...own, x: byX, y: sum } as ChartSpec
          const [one, other] = await Promise.all([
            look({ spec, data: days }, []),
            look({ spec, data: days, options }, []),
          ])
          return one === other ? [] : [kind]
        },
      ),
    )
    expect(following.flat()).toEqual(kinds)
  })

  it('crowdedAbove, by series', async () => {
    const following = await Promise.all(
      ['podium', 'ranking', 'sankey'].map(async (kind) => {
        const own = await look({ spec: KINDS[kind]!, data, options: { crowdedAbove: 1 } }, POINTS)
        return own === (await bases[kind]) ? [] : [kind]
      }),
    )
    expect(following.flat()).toEqual(['ranking', 'sankey'])
  })
})

describe('The page on the bars', () => {
  const page = readFileSync('site/src/content/docs/bar.mdx', 'utf8')
  const { spec } = schema.properties

  it('shows every value of the description, and lists it', () => {
    const written = Object.values(bar).flatMap((group: Choice[]) =>
      group.map((choice) => choice.written ?? {}),
    )
    // Those of other kinds.
    const others = ['kind', 'levels', 'best']
    const names = Object.keys(spec.properties).filter((name) => !others.includes(name))
    const rows = [...page.matchAll(/^\| `(\w+)` +\| (.*?) +\| /gm)]
    expect(rows.map(([, name]) => name)).toEqual(names)
    for (const [, name, values = ''] of rows) {
      const { enum: all = [] } = (spec.properties as Record<string, { enum?: string[] }>)[name!]!
      const shown = written.map((one) => one[name as keyof ChartSpec])
      expect(shown, name).toEqual(expect.arrayContaining(all))
      expect(
        shown.some((one) => one !== undefined),
        name,
      ).toBe(true)
      for (const value of all) expect(values).toContain(`'${value}'`)
    }
    const keys = (at: number) =>
      /\{ (.*) \}/
        .exec(rows[at]?.[2] ?? '')?.[1]
        ?.split(', ')
        .toSorted()
    expect(keys(0)).toEqual(Object.keys(schema.$defs.Dimension.properties).toSorted())
    expect(keys(1)).toEqual(Object.keys(spec.properties.y.items.properties).toSorted())
  })

  it('takes all the settings of every chart', async () => {
    const [chart] = bar.several.slice(1).map(chartOf)
    const base = await look(chart!, [])
    for (const options of [
      { title: { text: 'T' } },
      { legend: { place: 'none' } },
      { axes: { y: { min: 100 } } },
      { references: [{ axis: 'y', at: 100 }] },
      { valueLabels: { show: 'all' } },
      { colors: ['#000000'] },
    ] satisfies ChartOptions[])
      expect(await look({ ...chart!, options }, [])).not.toBe(base)
  })
})
