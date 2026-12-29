import type { Choice } from './choice.ts'

const kind = 'unit' as const
const shop = { field: 'shop' }
const people = [{ field: 'people' }]

const few = {
  spec: { kind, x: shop, y: people },
  data: { shop: ['Port', 'Park', 'Market', 'Station'], people: [46, 31, 15, 8] },
}
const lots = { ...few, data: { ...few.data, people: [4600, 3100, 1500, 800] } }

const parts = {
  spec: { kind, x: { field: 'year' }, y: people, series: shop },
  data: {
    year: ['2025', '2025', '2025', '2026', '2026', '2026'],
    shop: ['Port', 'Park', 'Market', 'Port', 'Park', 'Market'],
    people: [30, 18, 12, 24, 27, 29],
  },
}

/** A cup, in a box of 24 by 24. */
const cup = {
  path: 'M3 5H18V8H19A3.5 3.5 0 0 1 19 15H17.6A7 7 0 0 1 13 19H8A5 5 0 0 1 3 14Z',
  viewBox: [0, 0, 24, 24],
}

/** A leaf, written in its own address. */
const leaf =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22%3E%3Cpath fill=%22%232f7d4f%22 d=%22M21 3C9 3 3 9 3 16c0 2 1 4 1 4C7 13 12 10 16 9c-4 2-8 6-10 12 9 1 15-5 15-18Z%22/%3E%3C/svg%3E'

const seats = { layout: 'half-circle' as const }

/**
 * What a drawing of units shows, and its settings, one chart per value.
 */
export const unit = {
  marks: [{ ...few, written: { x: shop, y: people } }],
  several: [{ ...parts, written: { x: { field: 'year' }, y: people, series: shop } }],
  order: [
    { ...few, written: { sort: 'data' }, initial: true },
    { ...few, data: { ...few.data, people: [15, 31, 8, 46] }, written: { sort: 'value' } },
    { ...parts, written: { series: shop, seriesOrder: ['Market', 'Park', 'Port'] } },
  ],
  layout: [
    { ...few, options: { unit: { layout: 'grid' } }, initial: true },
    { ...few, options: { unit: { layout: 'half-circle' } } },
    { ...few, options: { unit: { layout: 'circle' } } },
    { ...few, options: { unit: { layout: 'groups' } } },
    { ...few, options: { unit: { layout: 'columns' } } },
    { ...few, options: { unit: { layout: 'funnel' } } },
    { ...few, options: { unit: { layout: 'heart' } } },
    { ...few, options: { unit: { layout: cup } } },
  ],
  shape: [
    { ...few, options: { unit: { shape: 'circle' } }, initial: true },
    { ...few, options: { unit: { shape: 'square' } } },
    { ...few, options: { unit: { shape: 'person' } } },
    { ...few, options: { unit: { shape: cup } } },
    { ...few, options: { unit: { shape: { image: leaf } } } },
    { ...few, options: { unit: { shape: { image: leaf, tinted: false } } } },
  ],
  by: [
    { ...lots, options: { unit: { by: 'value' } }, initial: true },
    { ...lots, options: { unit: { by: 'share' } } },
    { ...lots, options: { unit: { by: 'share', marks: 50 } } },
  ],
  perMark: [
    { ...lots, options: { unit: { perMark: 'auto', maxMarks: 400 } }, initial: true },
    { ...lots, options: { unit: { perMark: 200 } } },
    { ...lots, options: { unit: { maxMarks: 100 } } },
  ],
  whole: [
    { ...few, options: { unit: { whole: 'auto' } }, initial: true },
    { ...few, options: { unit: { whole: 150 } } },
  ],
  rows: [
    { ...few, options: { unit: { marksPerRow: 'auto' } }, initial: true },
    { ...few, options: { unit: { marksPerRow: 10 } } },
  ],
  fill: [
    { ...few, options: { unit: { fill: 'auto' } }, initial: true },
    { ...few, options: { unit: { fill: 'up' } } },
    { ...few, options: { unit: { fill: 'right' } } },
    { ...few, options: { unit: { ...seats, fill: 'down' } } },
  ],
  seats: [
    { ...few, options: { unit: { ...seats, sweep: 'auto', hole: 'auto', rows: 'auto' } } },
    { ...few, options: { unit: { ...seats, sweep: 240 } } },
    { ...few, options: { unit: { ...seats, hole: 0.7 } } },
    { ...few, options: { unit: { ...seats, rows: 3 } } },
  ],
  rotation: [
    { ...few, options: { unit: { layout: 'heart', rotation: 0 } } },
    { ...few, options: { unit: { layout: 'heart', rotation: 30 } } },
  ],
  neck: [
    { ...few, options: { unit: { layout: 'funnel', neckWidth: 0.28, neckHeight: 0.4 } } },
    { ...few, options: { unit: { layout: 'funnel', neckWidth: 0.6, neckHeight: 0.1 } } },
  ],
  parts: [
    { ...few, options: { unit: { layout: 'groups', partsPerRow: 'auto' } } },
    { ...few, options: { unit: { layout: 'groups', partsPerRow: 2 } } },
  ],
  names: [
    { ...few, options: { unit: { layout: 'groups', names: true } } },
    { ...few, options: { unit: { layout: 'groups', names: false } } },
  ],
  gap: [
    { ...few, options: { unit: { gap: 0.15 } }, initial: true },
    { ...few, options: { unit: { gap: 0.5 } } },
  ],
} satisfies Record<string, Choice[]>
