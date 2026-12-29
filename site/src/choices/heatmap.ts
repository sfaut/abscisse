import type { Choice } from './choice.ts'

const kind = 'heatmap' as const
const cups = [{ field: 'cups' }]
const day = { field: 'day' }
const hour = { field: 'hour' }

const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const cells = names.flatMap((name, row) =>
  Array.from({ length: 14 }, (_, at) => ({
    day: name,
    hour: 8 + at,
    cups: Math.round(
      60 * Math.exp(-((at - 2 - row / 3) ** 2) / 7) + 30 * Math.exp(-((at - 9) ** 2) / 6),
    ),
  })),
)
const week = {
  spec: { kind, x: hour, y: cups, series: day },
  data: {
    day: cells.map((cell) => cell.day),
    hour: cells.map((cell) => cell.hour),
    cups: cells.map((cell) => cell.cups),
  },
}

/** Orders dated to the hour, for a year. */
const orders = Array.from({ length: 1600 }, (_, index) => ({
  at: new Date(Date.UTC(2026, 0, 1, 8 + ((index * index) % 11)) + ((index * 5) % 364) * 864e5)
    .toISOString()
    .slice(0, 16),
  cups: 1 + ((index * 7) % 9),
}))
const sum = [{ field: 'cups', compute: 'sum' }]
const year = {
  spec: { kind, x: { field: 'sold_at', period: 'day' as const }, y: sum },
  data: { sold_at: orders.map(({ at }) => at), cups: orders.map((order) => order.cups) },
}

/** Its first months. */
const count = 420
const spring = orders.toSorted((a, b) => a.at.localeCompare(b.at)).slice(0, count)
const quarter = {
  ...year,
  data: { sold_at: spring.map(({ at }) => at), cups: spring.map((order) => order.cups) },
}

const towns: Record<string, (number | null)[]> = {
  Port: [-1.2, 0.4, 1.8, 2.1, 0.6, -0.8, 1.1, 2.6],
  Park: [0.3, 1.2, null, 2.9, 1.4, 0.2, 2.2, 3.1],
  Market: [-2.1, -1.4, -0.3, 0.8, 0.1, -1.6, -0.4, 0.9],
}
const gaps = Object.entries(towns).flatMap(([shop, own]) =>
  own.map((gap, at) => ({ shop, year: String(2019 + at), gap })),
)
const usual = {
  spec: { kind, x: { field: 'year' }, y: [{ field: 'gap' }], series: { field: 'shop' } },
  data: {
    year: gaps.map((gap) => gap.year),
    shop: gaps.map(({ shop }) => shop),
    gap: gaps.map(({ gap }) => gap),
  },
}

/**
 * What a heatmap draws, and its settings, one chart per value.
 */
export const heatmap = {
  cells: [{ ...week, written: { x: hour, y: cups, series: day } }],
  dates: [
    {
      ...year,
      written: {
        x: { field: 'sold_at', part: 'hour' },
        y: sum,
        series: { field: 'sold_at', part: 'day-of-week' },
      },
    },
  ],
  order: [
    { ...week, written: { series: day, seriesOrder: names.toReversed() } },
    { ...week, written: { sort: 'data' }, initial: true },
    { ...week, written: { sort: 'value' } },
  ],
  layout: [
    { ...quarter, options: { heatmap: { layout: 'grid' } }, initial: true },
    { ...quarter, options: { heatmap: { layout: 'calendar' } } },
  ],
  shape: [
    { ...week, options: { heatmap: { shape: 'square' } }, initial: true },
    { ...week, options: { heatmap: { shape: 'circle' } } },
    { ...week, options: { heatmap: { shape: 'diamond' } } },
    { ...week, options: { heatmap: { shape: 'hexagon' } } },
  ],
  diverging: [
    { ...usual, options: { heatmap: { diverging: 'auto', midpoint: 0 } }, initial: true },
    { ...usual, options: { heatmap: { diverging: false } } },
    { ...week, options: { heatmap: { diverging: true, midpoint: 30 } } },
  ],
  colors: [
    { ...usual, options: { heatmap: { color: 'auto', colorBelow: 'auto' } }, initial: true },
    { ...usual, options: { heatmap: { color: '#e4572e', colorBelow: '#17938c' } } },
  ],
  shades: [
    { ...week, options: { heatmap: { shades: 'auto' } }, initial: true },
    { ...week, options: { heatmap: { shades: 3 } } },
  ],
  bounds: [
    { ...week, options: { heatmap: { min: 'auto', max: 'auto' } }, initial: true },
    { ...week, options: { heatmap: { min: 0, max: 40 } } },
  ],
  stretched: [
    { ...week, options: { heatmap: { stretched: false } }, initial: true },
    { ...week, options: { heatmap: { stretched: true } } },
  ],
  gap: [
    { ...week, options: { heatmap: { gap: 2, cornerRadius: 2 } }, initial: true },
    { ...week, options: { heatmap: { gap: 0, cornerRadius: 0 } } },
    { ...week, options: { heatmap: { gap: 4, cornerRadius: 8 } } },
  ],
} satisfies Record<string, Choice[]>
