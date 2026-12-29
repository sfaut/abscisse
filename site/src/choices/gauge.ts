import type { Choice } from './choice.ts'

const kind = 'gauge' as const
const load = [{ field: 'load' }]
const shop = { field: 'shop' }

const one = { spec: { kind, y: load }, data: { load: [67] } }
const rings = {
  spec: { kind, x: shop, y: load },
  data: { shop: ['Port', 'Park', 'Market'], load: [64, 47, 88] },
}
const sums = {
  spec: { kind, y: [{ field: 'cups' }, { field: 'cakes' }] },
  data: { cups: [412], cakes: [180] },
}
const zones = [
  { from: 0, to: 60, color: '#7ab33f', label: 'Calm' },
  { from: 60, to: 85, color: '#f2b705', label: 'Busy' },
  { from: 85, to: 100, color: '#e4572e', label: 'Full' },
]

/**
 * What a gauge draws, and its settings, one chart per value.
 */
export const gauge = {
  one: [{ ...one, written: { y: load } }],
  rings: [
    { ...rings, written: { x: shop, y: load } },
    { ...sums, written: { y: [{ field: 'cups' }, { field: 'cakes' }] } },
  ],
  sort: [
    { ...rings, written: { sort: 'data' }, initial: true },
    { ...rings, written: { sort: 'value' } },
  ],
  bounds: [
    { ...one, options: { gauge: { min: 0, max: 'auto' } }, initial: true },
    { ...one, options: { gauge: { max: 150 } } },
    { ...one, options: { gauge: { min: 50, max: 80 } } },
  ],
  shape: [
    { ...one, options: { gauge: { shape: 'arc' } }, initial: true },
    { ...one, options: { gauge: { shape: 'needle' } } },
  ],
  zones: [
    { ...one, options: { gauge: { max: 100, zones } } },
    { ...one, options: { gauge: { max: 100, shape: 'needle', zones } } },
  ],
  targets: [
    { ...one, options: { gauge: { max: 100, targets: [{ at: 75, label: 'Limit' }] } } },
    {
      ...rings,
      options: {
        gauge: {
          max: 100,
          targets: [
            { at: 50, label: 'Low' },
            { at: 80, label: 'High', color: '#e4572e' },
          ],
        },
      },
    },
  ],
  sweep: [
    { ...one, options: { gauge: { sweep: 270 } }, initial: true },
    { ...one, options: { gauge: { sweep: 180 } } },
    { ...one, options: { gauge: { sweep: 360 } } },
  ],
  thickness: [
    { ...one, options: { gauge: { thickness: 'auto' } }, initial: true },
    { ...one, options: { gauge: { thickness: 0.1 } } },
  ],
  rounded: [
    { ...one, options: { gauge: { rounded: false } }, initial: true },
    { ...one, options: { gauge: { rounded: true } } },
  ],
  ticks: [
    { ...one, options: { gauge: { ticks: false } }, initial: true },
    { ...one, options: { gauge: { ticks: true } } },
  ],
  value: [
    { ...one, options: { gauge: { value: true } }, initial: true },
    { ...one, options: { gauge: { value: false } } },
  ],
} satisfies Record<string, Choice[]>
