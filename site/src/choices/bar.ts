import type { Choice } from './choice.ts'
import { bars, groups } from './data.ts'

const kind = 'bar' as const
const shop = { field: 'shop' }
const cups = [{ field: 'cups' }]
const sum = [{ field: 'cups', compute: 'sum' }]

const shops = {
  spec: { kind, x: shop, y: cups },
  data: {
    shop: ['Port', 'Park', 'Market', 'Station', 'Old town'],
    cups: [412, 366, 248, 503, 294],
    cakes: [96, 81, 134, 72, 118],
  },
}

/** One order a day, from the first of January. */
const days = Array.from({ length: 150 }, (_, index) => index)
const orders = {
  spec: { kind, x: { field: 'sold_at' }, y: sum },
  data: {
    sold_at: days.map((day) => new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10)),
    cups: days.map((day) => 10 + ((day * 3) % 7) + (day % 7 === 3 ? 12 : 0)),
  },
}

const gap = {
  spec: { kind, x: { field: 'month' }, y: cups },
  data: { month: ['2026-01', '2026-02', '2026-05', '2026-06'], cups: [412, 436, 502, 538] },
}

const prices = {
  spec: { kind, x: { field: 'price' }, y: cups },
  data: { price: [4.5, 2, 3, 2.5], cups: [120, 412, 248, 366] },
}

const cash = {
  spec: { kind, x: { field: 'month' }, y: cups },
  data: {
    month: ['2026-01', '2026-02', '2026-03', '2026-04'],
    result: [120, -45, 80, -20],
    sales: [410, 380, 450, 390],
    wages: [-220, -240, -220, -235],
    rent: [-70, -185, -150, -175],
  },
}

/**
 * What a bar chart draws, and its settings, one chart per value.
 */
export const bar = {
  along: [
    { ...shops, written: { x: { field: 'shop' } } },
    { ...prices, written: { x: { field: 'price' } } },
  ],
  dates: [
    { ...gap, written: { x: { field: 'month', type: 'date' } } },
    { ...orders, written: { x: { field: 'sold_at', period: 'month' }, y: sum } },
    { ...orders, written: { x: { field: 'sold_at', part: 'day-of-week' }, y: sum } },
  ],
  several: [
    { ...shops, written: { y: [{ field: 'cups' }, { field: 'cakes' }] } },
    { ...groups, written: { y: cups, series: { field: 'shop' } } },
  ],
  order: [{ ...groups, written: { series: shop, seriesOrder: ['Market', 'Park', 'Port'] } }],
  stack: [
    { ...groups, written: { series: shop, stack: 'value' } },
    { ...groups, written: { series: shop, stack: 'share' } },
  ],
  below: [
    { ...cash, written: { y: [{ field: 'result' }] } },
    {
      ...cash,
      written: { y: [{ field: 'sales' }, { field: 'wages' }, { field: 'rent' }], stack: 'value' },
    },
  ],
  direction: [
    { ...shops, written: { direction: 'vertical' }, initial: true },
    { ...shops, written: { direction: 'horizontal' } },
  ],
  sort: [
    { ...shops, written: { sort: 'data' }, initial: true },
    { ...shops, written: { sort: 'value' } },
  ],
  width: [
    { ...bars, options: { bar: { maxWidth: 40 } }, initial: true },
    { ...bars, options: { bar: { maxWidth: 8 } } },
    { ...bars, options: { bar: { maxWidth: 200 } } },
  ],
  corners: [
    { ...bars, options: { bar: { cornerRadius: 1 } }, initial: true },
    { ...bars, options: { bar: { cornerRadius: 12 } } },
  ],
} satisfies Record<string, Choice[]>
