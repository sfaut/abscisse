/**
 * What the page of each kind tells beside its settings: the keys of `spec` that it takes, and the
 * shared settings that it leaves aside. `tests/choices.test.ts` measures both on the charts.
 */

import type { ChartInput } from 'abscisse'

export type Kind = ChartInput['spec']['kind']
type Key = Exclude<keyof ChartInput['spec'], 'kind'>

/** Values and default of a key, in Markdown. */
type Told = [values: string, byDefault: string]

const column = 'a column: `{ field, type, period, part, extent, label }`'
const binned = 'a column: `{ field, type, period, part, extent, bins, label }`'
const REQUIRED = 'required'
const measures: Told = ['a list of columns: `{ field, compute, label }`', REQUIRED]
const measure: Told = ['a list of one column: `[{ field, compute, label }]`', REQUIRED]
const x: Told = [column, REQUIRED]
const series: Told = ['a column, as `x`, without `bins`', 'a single series']
const seriesOrder: Told = ['a list of names', 'the order of the data']
const stack = (none: string): Told => ["`'value'`, `'share'`", none]
const sort: Told = ["`'data'`, `'value'`", "`'data'`"]
const direction: Told = ["`'vertical'`, `'horizontal'`", "`'vertical'`"]

/**
 * The keys of `spec` that each kind takes.
 */
export const DRAWN: Record<Kind, Partial<Record<Key, Told>>> = {
  line: {
    x: [binned, REQUIRED],
    y: measures,
    series,
    seriesOrder,
    stack: stack('each on its own'),
    sort,
  },
  bar: {
    x: [binned, REQUIRED],
    y: measures,
    series,
    seriesOrder,
    stack: stack('side by side'),
    direction,
    sort,
  },
  histogram: {
    x: [binned, REQUIRED],
    y: measures,
    series,
    seriesOrder,
    stack: stack("`'value'` with several series"),
  },
  pie: {
    x,
    y: measure,
    seriesOrder: ['a list of names, those of `x`', 'the order of `sort`'],
    levels: ['a list of columns, as `x`', '`[]`'],
    sort: ["`'data'`, `'value'`", "`'value'` for texts, `'data'` for numbers and dates"],
  },
  ranking: {
    x: [column, 'none, a podium'],
    y: measure,
    series: ['a column, as `x`', REQUIRED],
    best: ["`'highest'`, `'lowest'`", "`'highest'`"],
  },
  sankey: { x, y: measure, series: ['a column, as `x`', REQUIRED] },
  radar: {
    x,
    y: measures,
    series: ['a column, as `x`', 'a single series'],
    seriesOrder,
    sort,
  },
  funnel: { x, y: measure, direction, sort },
  gauge: {
    x: [column, 'none, one ring per column of `y`'],
    y: ['a list of columns: `{ field, compute, label }`; one with `x`', REQUIRED],
    sort,
  },
  unit: {
    x: [column, 'required without `series`'],
    y: measure,
    series: ['a column, as `x`', 'none, the parts are those of `x`'],
    seriesOrder,
    sort,
  },
  heatmap: {
    x,
    y: measure,
    series: ['a column, as `x`', 'a single row'],
    seriesOrder,
    sort,
  },
}

/**
 * The pages of the shared settings, by their name in a sentence.
 */
export const SHARED = {
  titles: 'titles and legend',
  axes: 'axes and fixed lines',
  values: 'values',
  tooltip: 'tooltip and guides',
  colors: 'colors',
  size: 'size and limits',
  texts: 'texts',
}

/**
 * The shared settings that a kind leaves aside.
 */
export const ASIDE: Record<Kind, (keyof typeof SHARED)[]> = {
  line: [],
  bar: [],
  histogram: [],
  pie: ['axes', 'values'],
  ranking: ['axes', 'values'],
  sankey: ['axes'],
  radar: ['values'],
  funnel: ['axes', 'values'],
  gauge: ['axes', 'values'],
  unit: ['axes', 'values'],
  heatmap: ['axes'],
}
