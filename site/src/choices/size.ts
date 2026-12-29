import type { Choice } from './choice.ts'
import { bars, lines } from './data.ts'

const point: [number, number] = [0.62, 0.55]

/** One order a day, from the middle of a month to the middle of another. */
const days = Array.from({ length: 119 }, (_, index) =>
  new Date(Date.UTC(2026, 0, 20 + index)).toISOString().slice(0, 10),
)
const orders = {
  spec: {
    kind: 'line' as const,
    x: { field: 'sold_at', period: 'month' as const },
    y: [{ field: 'cups', compute: 'sum' }],
  },
  data: { sold_at: days, cups: days.map((_, index) => 12 + ((index * 7) % 5)) },
}

const tables = Array.from({ length: 60 }, (_, index) => index + 1)
const many = {
  spec: { kind: 'bar' as const, x: { field: 'table' }, y: [{ field: 'cups' }] },
  data: {
    table: tables.map((table) => `Table ${table}`),
    cups: tables.map((table) => 20 + ((table * 37) % 60)),
  },
}

/**
 * The settings of the size, of the interaction and of the limits, one chart per value.
 */
export const size = {
  size: [
    { ...bars, options: { size: 'container' }, initial: true },
    { ...bars, options: { size: { width: 280, height: 160 } } },
  ],
  interactive: [
    { ...lines, point, options: { interactive: true }, initial: true },
    { ...lines, point, options: { interactive: false } },
  ],
  edges: [
    { ...orders, options: { edges: 'extent' }, initial: true },
    { ...orders, options: { edges: 'full' } },
  ],
  crowded: [
    { ...many, options: { crowdedAbove: 50 }, initial: true },
    { ...many, options: { crowdedAbove: 'none' } },
  ],
} satisfies Record<string, Choice[]>
