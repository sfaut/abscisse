/**
 * "Abscisse does the sums": what the reader chooses, and the rows, the sentence and the chart that
 * go with it.
 */

import type { ChartInput, Dimension } from 'abscisse'

import { MONTHS, ORDERS, TOTALS } from './rows.ts'

/** What can be chosen, with the words of the page; the first of each is chosen at first. */
export const CHOICES = {
  give: { each: 'one by one', ready: 'already computed' },
  kind: { line: 'line', bar: 'bar', pie: 'pie', radar: 'radar' },
  compute: { sum: 'sum', avg: 'average', count: 'count' },
  by: { month: 'month', quarter: 'quarter', day: 'day of the week' },
} as const

export type Chosen = { [Name in keyof typeof CHOICES]: keyof (typeof CHOICES)[Name] }

export const FIRST: Chosen = { give: 'each', kind: 'line', compute: 'sum', by: 'month' }

const SAID: Record<Chosen['compute'], string> = {
  sum: 'The cups added up',
  avg: 'The cups of an average order',
  count: 'The number of orders',
}
const ALONG: Record<Chosen['by'], Partial<Dimension>> = {
  month: { period: 'month' },
  quarter: { period: 'quarter' },
  day: { part: 'day-of-week' },
}

const dayName = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const monthName = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' })
const written = (value: number) => value.toLocaleString('en')

/** The first orders where every shop is seen, with a few different figures. */
const FROM = ORDERS.findIndex((_, at) => {
  const six = ORDERS.slice(at, at + 6)
  const shops = new Set(six.slice(0, 3).map(({ shop }) => shop))
  return shops.size === 3 && new Set(six.map(({ cups }) => cups)).size > 3
})

export interface Told {
  /** Heads of the rows. */
  names: string[]
  /** Rows shown, those of a phone first. */
  rows: string[][]
  /** What the rows are, and how many. */
  unit: string
  count: number
  /** What the chart shows, in a sentence. */
  said: string
  chart: Pick<ChartInput, 'data' | 'spec'>
}

/**
 * What the page tells of a choice.
 *
 * @param chosen Choice.
 */
export function told({ give, kind, compute, by }: Chosen): Told {
  const isPie = kind === 'pie'
  const series = isPie ? {} : { series: { field: 'shop' } }
  if (give === 'ready') {
    const rows = isPie
      ? TOTALS.map(({ shop, cups }) => [shop, written(cups)])
      : MONTHS.map(({ month, shop, cups }) => [
          monthName.format(new Date(month)),
          shop,
          written(cups),
        ])
    return {
      names: isPie ? ['Shop', 'Cups'] : ['Month', 'Shop', 'Cups'],
      rows: rows.slice(0, 6),
      unit: 'figures',
      count: rows.length,
      said: 'Your figures, drawn as they are',
      chart: {
        data: isPie ? TOTALS : MONTHS,
        spec: {
          kind,
          x: { field: isPie ? 'shop' : 'month' },
          y: [{ field: 'cups' }],
          ...series,
        },
      },
    }
  }
  return {
    names: ['Sold on', 'Shop', 'Cups'],
    rows: ORDERS.slice(FROM, FROM + 6).map(({ sold_at, shop, cups }) => [
      dayName.format(new Date(sold_at)),
      shop,
      written(cups),
    ]),
    unit: 'orders',
    count: ORDERS.length,
    said: `${SAID[compute]}, by ${isPie ? '' : `${CHOICES.by[by]} and `}shop`,
    chart: {
      data: ORDERS,
      spec: {
        kind,
        x: isPie ? { field: 'shop' } : { field: 'sold_at', ...ALONG[by] },
        y: [{ field: 'cups', compute }],
        ...series,
      },
    },
  }
}
