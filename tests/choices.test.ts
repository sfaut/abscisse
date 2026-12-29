/**
 * The settings shown on the site: each chart can be drawn, and no value is forgotten.
 */

import { describe, expect, it } from 'vitest'

import { axes } from '../site/src/choices/axes'
import { type Choice, inside, write } from '../site/src/choices/choice'
import { settingsOf } from '../site/src/schema/settings'
import { checkChart } from '../src'
import type { Columns } from '../src/contracts/data'
import type { ChartOptions } from '../src/contracts/options'
import type { ChartSpec } from '../src/contracts/spec'
import { draw } from './drawing'

/**
 * Pages of settings: what they show, and the paths of the options they speak of.
 */
const PAGES: [string, Record<string, Choice[]>, string[]][] = [
  ['axes', axes, ['axes.x|axes.y', 'references']],
]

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

describe.each(PAGES)('The page "%s"', (_, groups, paths) => {
  const choices = Object.values(groups).flat()

  it('shows charts that can be drawn, under the code that asks for them', async () => {
    for (const { spec, data, options } of choices) {
      expect(await checkChart({ spec, data, options })).toEqual([])
      expect(new Function(`return ${write(options)}`)()).toEqual(options)
    }
  })

  it('shows charts that differ, at the width of the site', async () => {
    for (const [name, group] of Object.entries(groups)) {
      const drawn = await Promise.all(
        group.map(async ({ spec, data, options }) => {
          const { shapes } = await draw(spec, data as Columns, options, { width: 832, height: 256 })
          return JSON.stringify(shapes)
        }),
      )
      // Texts are cut by default: this value alone is drawn as another.
      const same = name === 'labels' ? 1 : 0
      expect(new Set(drawn).size, name).toBe(group.length - same)
    }
  })

  it('writes what is under the path, and tells the default', () => {
    const choice = { ...choices[0]!, options: { axes: { y: { min: 1, grid: true } } } }
    expect(inside(choice, 'axes.y')).toBe('min: 1,\ngrid: true')
    expect(inside({ ...choice, initial: true }, 'axes')).toBe(
      '// By default\ny: { min: 1, grid: true }',
    )
  })

  it.each(paths)('shows every value of %s', (path) => {
    const places = path.split('|')
    for (const { name, values } of settingsOf(places[0]!)) {
      const shown = places.flatMap((place) => given(choices, `${place}.${name}`))
      expect(shown, name).not.toHaveLength(0)
      for (const [, value] of values.matchAll(/`([^`]+)`/g)) {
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
