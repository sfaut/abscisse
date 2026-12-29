/**
 * The datasets of the playground, all made up, and the charts to start from on each one. Together
 * they give every kind of chart something to draw: dates one by one, figures already computed,
 * holes, negatives, numbers along X, flows.
 */
import type { ChartInput, Rows } from 'abscisse'

/**
 * A chart to start from.
 */
export interface Start {
  name: string
  spec: ChartInput['spec']
  options?: ChartInput['options']
}

/**
 * Rows, and what can be drawn from them.
 */
export interface Dataset {
  id: string
  name: string
  rows: Rows
  starts: [Start, ...Start[]]
}

/**
 * Numbers that look random, the same at each visit.
 *
 * @param seed Start of the list.
 */
function randomFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

const DAY = 86_400_000
const START = Date.UTC(2026, 0, 1)
const dayOf = (index: number) => new Date(START + index * DAY).toISOString().slice(0, 10)
const months = Array.from({ length: 12 }, (_, at) => `2026-${String(at + 1).padStart(2, '0')}`)

const SHOPS = ['Port', 'Park', 'Market', 'Station']
const PRICES = { Coffee: 2.4, Tea: 2.8, Juice: 4.2, Cake: 5.5, Sandwich: 7.9 }

/** Orders of a year: more in summer, at noon, and on the days of the week. */
function makeOrders(): Rows {
  const random = randomFrom(11)
  const products = Object.entries(PRICES)
  return Array.from({ length: 600 }, () => {
    const day = Math.floor(365 * (random() < 0.7 ? random() : (random() + random()) / 2))
    const weekday = new Date(START + day * DAY).getUTCDay()
    const kept = weekday === 0 ? Math.max(0, day - 2) : day
    const hour = 8 + Math.floor(11 * ((random() + random() + random()) / 3))
    const minute = String(Math.floor(random() * 60)).padStart(2, '0')
    const [product, price] = products[Math.floor(products.length * random() ** 1.5)]!
    const quantity = 1 + Math.floor(4 * random() ** 2)
    return {
      sold_at: `${dayOf(kept)}T${String(hour).padStart(2, '0')}:${minute}`,
      shop: SHOPS[Math.floor(SHOPS.length * random() ** 1.3)]!,
      product,
      quantity,
      amount: Math.round(price * quantity * 100) / 100,
    }
  }).toSorted((a, b) => a.sold_at.localeCompare(b.sold_at))
}

/** Cups of each month, with two months that nobody counted. */
const CUPS: Record<string, (number | null)[]> = {
  Port: [62, 60, 68, 84, 108, 132, 148, 151, 126, 97, 76, 70],
  Park: [88, 90, 97, null, null, 116, 104, 96, 108, 114, 106, 101],
  Market: [70, 64, 56, 44, 33, 24, 18, 16, 27, 45, 64, 82],
}

const INCOME = [42, 45, 51, 48, 56, 63, 71, 74, 60, 55, 49, 66]
const WAGES = [28, 28, 28, 29, 31, 34, 36, 36, 31, 29, 29, 32]
const RENT = 12

/** Mean of the year, distance to it in summer, for each town. */
const TOWNS: Record<string, [number, number]> = { Oslo: [6, 11], Lyon: [13, 9], Sydney: [18, -5] }

function makeTemperatures(): Rows {
  const random = randomFrom(5)
  return Object.entries(TOWNS).flatMap(([town, [mean, swing]]) =>
    Array.from({ length: 365 }, (_, day) => ({
      day: dayOf(day),
      town,
      degrees:
        Math.round(
          10 * (mean - swing * Math.cos((2 * Math.PI * (day - 18)) / 365) + 6 * (random() - 0.5)),
        ) / 10 || 0,
    })),
  )
}

/** Time of a sort, from ten items to ten million. */
const measures = Array.from({ length: 13 }, (_, at) => 10 ** (1 + at / 2)).flatMap((size) => {
  const items = Math.round(size)
  const round = (value: number) => Number(value.toPrecision(3))
  return [
    { items, method: 'Quick', milliseconds: round((items * Math.log2(items)) / 40_000 + 0.002) },
    { items, method: 'Merge', milliseconds: round((items * Math.log2(items)) / 26_000 + 0.004) },
    ...(items <= 100_000
      ? [{ items, method: 'Bubble', milliseconds: round(items ** 2 / 400_000 + 0.001) }]
      : []),
  ]
})

const MARKS: Record<string, number[]> = {
  Port: [82, 58, 71, 90, 66, 47],
  Park: [64, 88, 75, 52, 79, 68],
  Market: [73, 70, 92, 61, 48, 85],
}
const CRITERIA = ['Welcome', 'Choice', 'Prices', 'Advice', 'Comfort', 'Waiting']

const STEPS: [string, number, number][] = [
  ['Visits', 1840, 2210],
  ['Products seen', 1120, 1290],
  ['Baskets', 730, 660],
  ['Orders', 410, 435],
  ['Payments', 365, 402],
]

const FLOWS: [string, string, number][] = [
  ['Web', 'Port', 260],
  ['Web', 'Park', 150],
  ['Phone', 'Park', 90],
  ['Phone', 'Market', 40],
  ['Counter', 'Port', 160],
  ['Counter', 'Park', 220],
  ['Counter', 'Market', 130],
  ['Port', 'Drunk here', 250],
  ['Port', 'Taken away', 170],
  ['Park', 'Drunk here', 310],
  ['Park', 'Taken away', 150],
  ['Market', 'Taken away', 170],
]

const SEATS: Record<string, [number, number]> = {
  Left: [58, 41],
  Greens: [22, 47],
  Center: [71, 64],
  Right: [64, 58],
  Others: [10, 15],
}

const sum = (field: string) => [{ field, compute: 'sum' }]
const field = (name: string) => ({ field: name })

/**
 * The datasets, the most general first.
 */
export const DATASETS: Dataset[] = [
  {
    id: 'orders',
    name: 'Orders, one by one',
    rows: makeOrders(),
    starts: [
      {
        name: 'Sales by month and shop',
        spec: {
          kind: 'bar',
          x: { field: 'sold_at', period: 'month' },
          y: sum('amount'),
          series: field('shop'),
          stack: 'value',
        },
      },
      {
        name: 'Sales by week',
        spec: { kind: 'line', x: { field: 'sold_at', period: 'week' }, y: sum('amount') },
        options: { line: { area: true } },
      },
      {
        name: 'Best products',
        spec: {
          kind: 'bar',
          x: field('product'),
          y: sum('amount'),
          direction: 'horizontal',
          sort: 'value',
        },
        options: { valueLabels: { show: 'all' } },
      },
      {
        name: 'Products of each shop',
        spec: {
          kind: 'pie',
          x: field('shop'),
          y: sum('amount'),
          levels: [field('product')],
        },
        options: { pie: { hole: 0.3 } },
      },
      {
        name: 'Busy hours',
        spec: {
          kind: 'heatmap',
          x: { field: 'sold_at', part: 'hour' },
          y: sum('quantity'),
          series: { field: 'sold_at', part: 'day-of-week' },
        },
      },
      {
        name: 'Amount of an order',
        spec: {
          kind: 'histogram',
          x: { field: 'amount', bins: { width: 2 } },
          y: [{ field: 'amount', compute: 'count' }],
        },
      },
      {
        name: 'Rank of the shops by quarter',
        spec: {
          kind: 'ranking',
          x: { field: 'sold_at', period: 'quarter' },
          y: sum('amount'),
          series: field('shop'),
        },
      },
    ],
  },
  {
    id: 'cups',
    name: 'Figures by month, with holes',
    rows: Object.entries(CUPS).flatMap(([shop, cups]) =>
      cups.map((own, at) => ({ month: months[at]!, shop, cups: own })),
    ),
    starts: [
      {
        name: 'Lines with missing figures',
        spec: {
          kind: 'line',
          x: { field: 'month', type: 'date' },
          y: [field('cups')],
          series: field('shop'),
        },
        options: { line: { missing: 'dashed', points: 'all' } },
      },
      {
        name: 'Shares of a stack',
        spec: {
          kind: 'bar',
          x: { field: 'month', type: 'date' },
          y: [field('cups')],
          series: field('shop'),
          stack: 'share',
        },
      },
      {
        name: 'Rank of each month',
        spec: {
          kind: 'ranking',
          x: { field: 'month', type: 'date' },
          y: [field('cups')],
          series: field('shop'),
        },
      },
    ],
  },
  {
    id: 'accounts',
    name: 'Income and expenses, below 0',
    rows: months.map((month, at) => ({
      month,
      income: INCOME[at]!,
      wages: -WAGES[at]!,
      rent: -RENT,
      balance: INCOME[at]! - WAGES[at]! - RENT,
    })),
    starts: [
      {
        name: 'What comes in, what goes out',
        spec: {
          kind: 'bar',
          x: { field: 'month', type: 'date' },
          y: [field('income'), field('wages'), field('rent')],
          stack: 'value',
        },
      },
      {
        name: 'Balance',
        spec: { kind: 'line', x: { field: 'month', type: 'date' }, y: [field('balance')] },
        options: {
          line: { curve: 'step', area: true },
          references: [{ axis: 'y', at: 10, label: 'Goal' }],
        },
      },
    ],
  },
  {
    id: 'temperatures',
    name: 'Temperatures of a year',
    rows: makeTemperatures(),
    starts: [
      {
        name: 'A calendar of their average',
        spec: {
          kind: 'heatmap',
          x: { field: 'day', period: 'day' },
          y: [{ field: 'degrees', compute: 'avg' }],
        },
        options: { heatmap: { layout: 'calendar', diverging: true, midpoint: 12 } },
      },
      {
        name: 'Towns week by week',
        spec: {
          kind: 'line',
          x: { field: 'day', period: 'week' },
          y: [{ field: 'degrees', compute: 'avg' }],
          series: field('town'),
        },
        options: { line: { curve: 'smooth' } },
      },
      {
        name: 'Towns month by month',
        spec: {
          kind: 'heatmap',
          x: { field: 'day', part: 'month' },
          y: [{ field: 'degrees', compute: 'avg' }],
          series: field('town'),
        },
        options: { valueLabels: { show: 'all' } },
      },
      {
        name: 'How the temperatures are spread',
        spec: {
          kind: 'histogram',
          x: { field: 'degrees', bins: { width: 2 } },
          y: [{ field: 'degrees', compute: 'count' }],
          series: field('town'),
        },
      },
    ],
  },
  {
    id: 'measures',
    name: 'Measures over a wide scale',
    rows: measures,
    starts: [
      {
        name: 'Time by number of items',
        spec: {
          kind: 'line',
          x: field('items'),
          y: [field('milliseconds')],
          series: field('method'),
        },
        options: {
          axes: {
            x: { title: 'Items', scale: 'log' },
            y: { title: 'Milliseconds', scale: 'log' },
          },
          line: { points: 'all' },
        },
      },
    ],
  },
  {
    id: 'marks',
    name: 'Marks by criterion',
    rows: Object.entries(MARKS).flatMap(([shop, marks]) =>
      marks.map((mark, at) => ({ criterion: CRITERIA[at]!, shop, mark })),
    ),
    starts: [
      {
        name: 'Profiles of the shops',
        spec: { kind: 'radar', x: field('criterion'), y: [field('mark')], series: field('shop') },
        options: { axes: { y: { max: 100 } } },
      },
      {
        name: 'Podium',
        spec: { kind: 'ranking', y: [{ field: 'mark', compute: 'avg' }], series: field('shop') },
        options: { ranking: { difference: true } },
      },
      {
        name: 'Marks side by side',
        spec: { kind: 'bar', x: field('criterion'), y: [field('mark')], series: field('shop') },
        options: { bar: { cornerRadius: 4 } },
      },
    ],
  },
  {
    id: 'steps',
    name: 'Steps of a purchase',
    rows: STEPS.map(([step, before, now]) => ({ step, before, now })),
    starts: [
      {
        name: 'From the visit to the payment',
        spec: { kind: 'funnel', x: field('step'), y: [field('now')] },
      },
      {
        name: 'Before and now',
        spec: {
          kind: 'bar',
          x: field('step'),
          y: [field('before'), field('now')],
          direction: 'horizontal',
        },
      },
    ],
  },
  {
    id: 'flows',
    name: 'Flows over two steps',
    rows: FLOWS.map(([from, to, cups]) => ({ from, to, cups })),
    starts: [
      {
        name: 'From the order to the cup',
        spec: { kind: 'sankey', x: field('from'), y: [field('cups')], series: field('to') },
      },
    ],
  },
  {
    id: 'seats',
    name: 'Seats of two assemblies',
    rows: Object.entries(SEATS).flatMap(([group, seats]) =>
      seats.map((own, at) => ({ year: at === 0 ? '2020' : '2026', group, seats: own })),
    ),
    starts: [
      {
        name: 'Both assemblies',
        spec: { kind: 'unit', x: field('year'), y: [field('seats')], series: field('group') },
        options: { unit: { layout: 'half-circle' } },
      },
      {
        name: 'Out of a hundred',
        spec: { kind: 'unit', x: field('group'), y: sum('seats') },
        options: { unit: { by: 'share', shape: 'square' } },
      },
      {
        name: 'Seats won and lost',
        spec: { kind: 'bar', x: field('group'), y: [field('seats')], series: field('year') },
      },
    ],
  },
  {
    id: 'servers',
    name: 'Load of the servers',
    rows: [
      { server: 'North', load: 67, limit: 80 },
      { server: 'South', load: 42, limit: 80 },
      { server: 'East', load: 88, limit: 90 },
      { server: 'West', load: 23, limit: 70 },
    ],
    starts: [
      {
        name: 'A ring for each server',
        spec: { kind: 'gauge', x: field('server'), y: [field('load')] },
        options: { gauge: { max: 100, targets: [{ at: 80, label: 'Limit' }] } },
      },
      {
        name: 'The busiest one',
        spec: { kind: 'gauge', y: [{ field: 'load', compute: 'max' }] },
        options: {
          gauge: {
            max: 100,
            shape: 'needle',
            zones: [
              { from: 0, to: 60, color: '#059a46', label: 'Calm' },
              { from: 60, to: 85, color: '#be6600', label: 'Busy' },
              { from: 85, to: 100, color: '#de3a46', label: 'Full' },
            ],
          },
        },
      },
    ],
  },
]
