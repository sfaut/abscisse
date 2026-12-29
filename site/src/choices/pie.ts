import type { Choice } from './choice.ts'

const kind = 'pie' as const
const cups = [{ field: 'cups' }]
const shop = { field: 'shop' }

const shops = {
  spec: { kind, x: shop, y: cups },
  data: { shop: ['Park', 'Port', 'Market', 'Station'], cups: [366, 503, 248, 412] },
}

const shelves = [
  ['Port', 'Coffee', 280],
  ['Port', 'Tea', 140],
  ['Port', 'Juice', 83],
  ['Park', 'Coffee', 190],
  ['Park', 'Tea', 176],
  ['Market', 'Coffee', 130],
  ['Market', 'Juice', 118],
] as const
const rings = {
  spec: { kind, x: shop, y: cups, levels: [{ field: 'drink' }] },
  data: {
    shop: shelves.map(([name]) => name),
    drink: shelves.map(([, name]) => name),
    cups: shelves.map(([, , sold]) => sold),
  },
}

const names = ['Coffee', 'Tea', 'Juice', 'Cocoa', 'Milk', 'Mint', 'Cider', 'Soda', 'Water', 'Broth']
const many = {
  spec: { kind, x: { field: 'drink' }, y: cups },
  data: { drink: names, cups: [410, 300, 220, 160, 120, 90, 70, 60, 20, 12] },
}

/**
 * What a pie draws, and its settings, one chart per value.
 */
export const pie = {
  parts: [{ ...shops, written: { x: shop, y: cups } }],
  sort: [
    { ...shops, written: { sort: 'value' }, initial: true },
    { ...shops, written: { sort: 'data' } },
    { ...shops, written: { seriesOrder: ['Market', 'Station', 'Port', 'Park'] } },
  ],
  levels: [{ ...rings, written: { x: shop, levels: [{ field: 'drink' }] } }],
  hole: [
    { ...shops, options: { pie: { hole: 0 } }, initial: true },
    { ...shops, options: { pie: { hole: 0.6 } } },
  ],
  center: [
    { ...shops, options: { pie: { hole: 0.6, center: 'total' } } },
    { ...shops, options: { pie: { hole: 0.6, center: 'title' } } },
    { ...shops, options: { pie: { hole: 0.6, center: 'both' } } },
    { ...shops, options: { pie: { hole: 0.6, center: 'none' } } },
  ],
  labels: [
    { ...shops, options: { pie: { labels: 'outside' } }, initial: true },
    { ...shops, options: { pie: { labels: 'inside' } } },
    { ...shops, options: { pie: { labels: 'none' } } },
  ],
  content: [
    { ...shops, options: { pie: { labelContent: ['name', 'share'] } }, initial: true },
    { ...shops, options: { pie: { labelContent: ['name', 'value', 'share'] } } },
    { ...shops, options: { pie: { labelContent: ['value'] } } },
  ],
  others: [
    { ...many, options: { pie: { others: { minShare: 0.02, maxSlices: 8 } } }, initial: true },
    { ...many, options: { pie: { others: { minShare: 0.1 } } } },
    { ...many, options: { pie: { others: { maxSlices: 6 } } } },
    { ...many, options: { pie: { others: { minShare: 0, maxSlices: 'all' } } } },
  ],
  rings: [
    { ...rings, options: { pie: { maxLevels: 'all' } }, initial: true },
    { ...rings, options: { pie: { maxLevels: 1 } } },
  ],
} satisfies Record<string, Choice[]>
