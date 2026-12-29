/**
 * "An AI writes it, and corrects itself": what is asked, the chart written with two mistakes, then
 * the same one corrected. The answers in between are those of the library.
 */

import type { ChartInput, ChartSpec } from 'abscisse'

import { MONTHS } from './rows.ts'

export const ASKED =
  'Show the cups sold per quarter, by shop, the best quarter first, with the legend on the side.'

type Drawn = Pick<ChartInput, 'spec' | 'options'>

const spec: ChartSpec = {
  kind: 'bar',
  x: { field: 'month', period: 'quarter' },
  y: [{ field: 'cups', compute: 'sum' }],
  series: { field: 'shop' },
  stack: 'value',
}

export const data = MONTHS

/** Neither `best` nor `left` exists. */
export const WRONG = {
  spec: { ...spec, sort: 'best' },
  options: { legend: { place: 'left' } },
} as unknown as Drawn

export const RIGHT: Drawn = {
  spec: { ...spec, sort: 'value' },
  options: { legend: { place: 'right' } },
}
