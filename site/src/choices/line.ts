import type { Choice } from './choice.ts'
import { line as one, lines } from './data.ts'

const kind = 'line' as const
const cups = [{ field: 'cups' }]
const sum = [{ field: 'cups', compute: 'sum' }]
const shop = { field: 'shop' }

const depths = {
  spec: { kind, x: { field: 'distance' }, y: [{ field: 'minutes' }] },
  data: { distance: [1, 2, 3, 8, 12], minutes: [9, 14, 18, 31, 38] },
}

const gap = {
  spec: { kind, x: { field: 'month' }, y: cups },
  data: { month: ['2026-01', '2026-02', '2026-05', '2026-06'], cups: [412, 436, 502, 538] },
}

/** One order a day, for two years. */
const days = Array.from({ length: 730 }, (_, index) => index)
const orders = {
  spec: { kind, x: { field: 'sold_at' }, y: sum },
  data: {
    sold_at: days.map((day) => new Date(Date.UTC(2025, 0, 1 + day)).toISOString().slice(0, 10)),
    cups: days.map((day) => 12 + Math.round(5 * Math.sin(day / 58) + day / 180) + ((day * 3) % 5)),
  },
}

const sales = {
  spec: { kind, x: { field: 'month' }, y: cups },
  data: { ...one.data, cakes: [96, 128, 119, 164, 151, 188] },
}

const holes = {
  spec: { kind, x: { field: 'month' }, y: cups },
  data: { ...one.data, cups: [412, 436, null, 471, 502, 538] },
}

const towns = {
  spec: { kind, x: shop, y: cups },
  data: { shop: ['Port', 'Park', 'Market', 'Station'], cups: [366, 412, 248, 503] },
}

/**
 * What a line chart draws, and its settings, one chart per value.
 */
export const line = {
  along: [
    { ...one, written: { x: { field: 'month' } } },
    { ...depths, written: { x: { field: 'distance' } } },
  ],
  dates: [
    { ...gap, written: { x: { field: 'month', type: 'date' } } },
    { ...orders, written: { x: { field: 'sold_at', period: 'month' }, y: sum } },
    {
      ...orders,
      written: {
        x: { field: 'sold_at', part: 'month' },
        y: sum,
        series: { field: 'sold_at', period: 'year' },
      },
    },
  ],
  several: [
    { ...sales, written: { y: [{ field: 'cups' }, { field: 'cakes' }] } },
    { ...lines, written: { y: cups, series: shop } },
  ],
  order: [{ ...lines, written: { series: shop, seriesOrder: ['Market', 'Park', 'Port'] } }],
  stack: [
    { ...lines, written: { series: shop, stack: 'value' } },
    { ...lines, written: { series: shop, stack: 'share' } },
  ],
  sort: [
    { ...towns, written: { sort: 'data' }, initial: true },
    { ...towns, written: { sort: 'value' } },
  ],
  curve: [
    { ...lines, options: { line: { curve: 'straight' } }, initial: true },
    { ...lines, options: { line: { curve: 'smooth' } } },
    { ...lines, options: { line: { curve: 'step' } } },
  ],
  width: [
    { ...lines, options: { line: { width: 2 } }, initial: true },
    { ...lines, options: { line: { width: 5 } } },
  ],
  points: [
    { ...lines, options: { line: { points: 'none' } }, initial: true },
    { ...lines, options: { line: { points: 'all' } } },
  ],
  area: [
    { ...one, options: { line: { area: 'auto' } }, initial: true },
    { ...one, options: { line: { area: true } } },
    { ...one, options: { line: { area: true, areaOpacity: 0.7 } } },
    {
      ...lines,
      spec: { ...lines.spec, stack: 'value' as const },
      options: { line: { area: false } },
    },
  ],
  missing: [
    { ...holes, options: { line: { missing: 'cut' } }, initial: true },
    { ...holes, options: { line: { missing: 'join' } } },
    { ...holes, options: { line: { missing: 'dashed' } } },
    { ...holes, options: { line: { missing: 'zero' } } },
  ],
} satisfies Record<string, Choice[]>
