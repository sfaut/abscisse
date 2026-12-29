/**
 * What `format` is told of a value, and what is written without it: the days of the week have their
 * names wherever they stand.
 */

import { describe, expect, it, vi } from 'vitest'

import { asIs, formatOf } from '../src/chart/defaults'
import { createChart } from '../src'
import type { ValueFormat } from '../src/contracts/chart'
import { completeSpec } from '../src/settings/spec'
import type { ChartSpec } from '../src/contracts/spec'
import { questionOf } from '../src/data/question'
import { dataSource } from '../src/data/dataSource'
import { completeOptions } from '../src/settings/schema'
import { figuresOf } from '../src/scene/figures'
import { layout } from '../src/scene/layout'
import { describeInEnglish } from '../src/messages'
import type { Shape } from '../src/scene/shapes'
import { PAGE } from '../src/draw/theme'

const DAY = { field: 'sold_at', part: 'day-of-week' } as const
const SHELF = { field: 'shelf' }
const COUNT = { field: 'sold_at', compute: 'count' }

/**
 * Three weeks of sales, four shelves.
 */
const ROWS = Array.from({ length: 84 }, (_, index) => ({
  sold_at: `2026-03-${String((index % 21) + 2).padStart(2, '0')}`,
  shelf: ['a', 'b', 'c', 'd'][index % 4] as string,
}))

async function drawn(given: ChartSpec, format: ValueFormat = asIs) {
  const spec = completeSpec(given)
  const table = await dataSource(ROWS).read(questionOf(spec), new AbortController().signal)
  const scene = layout(figuresOf(table, spec, format), {
    spec,
    options: completeOptions({ legend: { place: 'top' } }),
    size: { width: 900, height: 500 },
    theme: PAGE,
    measure: (text: string) => text.length * 6,
    format,
    describe: describeInEnglish,
  })
  const texts = (shapes: readonly Shape[]): string[] =>
    shapes.flatMap(({ text, children = [] }) => [...(text ? [text] : []), ...texts(children)])
  return { texts: texts(scene.shapes), series: scene.series }
}

describe('a chart without a format', () => {
  const average = { field: 'mark', compute: 'avg' }

  it('writes an average with two decimals, or three digits below 1', () => {
    const format = formatOf({ kind: 'bar', x: SHELF, y: [average] })
    expect(format(427 / 6, 'mark', 'label')).toBe('71.17')
    expect(format(-427 / 6, 'mark', 'tooltip')).toBe('-71.17')
    expect(format(1 / 300, 'mark', 'label')).toBe('0.00333')
    expect(format(71, 'mark', 'label')).toBe('71')
  })

  it('leaves the other figures as they are', () => {
    const format = formatOf({ kind: 'bar', x: SHELF, y: [average, { field: 'price' }] })
    expect(format(1.23456, 'price', 'label')).toBe('1.23456')
    expect(format(10.005, 'mark', 'axis')).toBe('10.005')
    expect(format(12.345, 'mark', 'share')).toBe('12.3%')
    // The same column, added up too.
    const both = formatOf({ kind: 'bar', y: [average, { field: 'mark', compute: 'sum' }] })
    expect(both(1485.255, 'mark', 'label')).toBe('1485.255')
    expect(both(427 / 6, 'mark', 'label')).toBe('71.17')
  })

  it('writes it so in the chart', async () => {
    const element = document.createElement('div')
    const data = [
      { shop: 'Port', mark: 1 },
      { shop: 'Port', mark: 1 },
      { shop: 'Port', mark: 2 },
    ]
    const chart = createChart(element, {
      data,
      spec: { kind: 'bar', x: { field: 'shop' }, y: [average] },
      options: { size: { width: 400, height: 300 }, valueLabels: { show: 'all' } },
    })
    await vi.waitFor(() => expect(element.textContent).toContain('1.33'))
    expect(element.textContent).not.toContain('1.333')
    chart.destroy()
  })
})

describe('format', () => {
  it.each<[string, ChartSpec]>([
    ['bar', { kind: 'bar', x: DAY, y: [COUNT] }],
    ['bar', { kind: 'bar', x: DAY, y: [COUNT], direction: 'horizontal' }],
    ['line', { kind: 'line', x: DAY, y: [COUNT] }],
    ['pie', { kind: 'pie', x: DAY, y: [COUNT] }],
    ['radar', { kind: 'radar', x: DAY, y: [COUNT] }],
    ['funnel', { kind: 'funnel', x: DAY, y: [COUNT] }],
    ['unit', { kind: 'unit', x: DAY, y: [COUNT] }],
    ['heatmap', { kind: 'heatmap', x: DAY, y: [COUNT], series: SHELF }],
    ['heatmap', { kind: 'heatmap', x: SHELF, y: [COUNT], series: DAY }],
    ['bar', { kind: 'bar', x: SHELF, y: [COUNT], series: DAY }],
    ['ranking', { kind: 'ranking', y: [COUNT], series: DAY }],
    ['sankey', { kind: 'sankey', x: SHELF, y: [COUNT], series: DAY }],
  ])('names the days of the week in a %s', async (_, spec) => {
    const { texts } = await drawn(spec)
    expect(texts.filter((text) => /^\W*(Mon|Tue|Wed)\b/.test(text)).length).toBeGreaterThan(0)
  })

  it('keeps the name in the data of what it shows by another', async () => {
    const { series } = await drawn({ kind: 'bar', x: SHELF, y: [COUNT], series: DAY })
    expect(series.find(({ label }) => label === 'Mon')?.name).toBe('1')
    const { series: parts } = await drawn({ kind: 'unit', x: DAY, y: [COUNT] })
    expect(parts.find(({ label }) => label === 'Mon')?.name).toBe('1')
  })

  it('is told the part of a date, never for a figure of the same column', async () => {
    const format = vi.fn<ValueFormat>(asIs)
    await drawn({ kind: 'bar', x: DAY, y: [COUNT] }, format)
    const told = format.mock.calls.filter(([, , , part]) => part !== undefined)
    expect(told.length).toBeGreaterThan(0)
    expect(told.every(([value]) => Number(value) >= 1 && Number(value) <= 7)).toBe(true)
    // The axis of the figures.
    expect(format.mock.calls.some(([, , place, part]) => place === 'axis' && !part)).toBe(true)
  })
})
