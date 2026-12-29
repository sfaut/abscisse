import type { Choice } from './choice.ts'
import { bars, lines } from './data.ts'

const byDay = Array.from({ length: 60 }, (_, index) => ({
  day: new Date(Date.UTC(2026, 3, 1 + index)).toISOString().slice(0, 10),
  cups: 450 + Math.round(60 * Math.sin(index / 6)),
}))
const daily = {
  spec: { kind: 'line' as const, x: { field: 'day' }, y: [{ field: 'cups' }] },
  data: { day: byDay.map(({ day }) => day), cups: byDay.map(({ cups }) => cups) },
}

/**
 * The settings of the values written on the marks, one chart per value.
 */
export const values = {
  show: [
    { ...bars, options: { valueLabels: { show: 'none' } }, initial: true },
    { ...bars, options: { valueLabels: { show: 'all' } } },
    { ...bars, options: { valueLabels: { show: 'extremes' } } },
    { ...lines, options: { valueLabels: { show: 'last' } } },
  ],
  overlap: [
    { ...daily, options: { valueLabels: { show: 'all', overlap: 'hide' } }, initial: true },
    { ...daily, options: { valueLabels: { show: 'all', overlap: 'keep' } } },
  ],
} satisfies Record<string, Choice[]>
