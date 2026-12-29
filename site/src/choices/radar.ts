import type { Choice } from './choice.ts'

const kind = 'radar' as const
const mark = [{ field: 'mark' }]
const criterion = { field: 'criterion' }
const shop = { field: 'shop' }

const criteria = ['Welcome', 'Choice', 'Prices', 'Advice', 'Comfort', 'Waiting']
const port = [82, 58, 71, 90, 66, 47]
const park = [64, 88, 75, 52, 79, 69]

const one = {
  spec: { kind, x: criterion, y: mark },
  data: { criterion: criteria, mark: port, usual: park },
}
const two = {
  spec: { kind, x: criterion, y: mark, series: shop },
  data: {
    criterion: [...criteria, ...criteria],
    shop: [...criteria.map(() => 'Port'), ...criteria.map(() => 'Park')],
    mark: [...port, ...park],
  },
}
const hole = { ...one, data: { ...one.data, mark: port.map((own, at) => (at === 2 ? null : own)) } }

/**
 * What a radar draws, and its settings, one chart per value.
 */
export const radar = {
  spokes: [{ ...one, written: { x: criterion, y: mark } }],
  several: [
    { ...two, written: { y: mark, series: shop } },
    { ...one, written: { y: [{ field: 'mark' }, { field: 'usual' }] } },
  ],
  order: [{ ...two, written: { series: shop, seriesOrder: ['Park', 'Port'] } }],
  sort: [
    { ...one, written: { sort: 'data' }, initial: true },
    { ...one, written: { sort: 'value' } },
  ],
  area: [
    { ...two, options: { radar: { area: true, areaOpacity: 0.25 } }, initial: true },
    { ...two, options: { radar: { area: false } } },
    { ...two, options: { radar: { areaOpacity: 0.6 } } },
  ],
  width: [
    { ...two, options: { radar: { width: 2 } }, initial: true },
    { ...two, options: { radar: { width: 5 } } },
  ],
  points: [
    { ...two, options: { radar: { points: 'none' } }, initial: true },
    { ...two, options: { radar: { points: 'all' } } },
  ],
  missing: [
    { ...hole, options: { radar: { missing: 'cut' } }, initial: true },
    { ...hole, options: { radar: { missing: 'join' } } },
    { ...hole, options: { radar: { missing: 'dashed' } } },
    { ...hole, options: { radar: { missing: 'zero' } } },
  ],
} satisfies Record<string, Choice[]>
