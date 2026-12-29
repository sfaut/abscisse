import type { Choice } from './choice.ts'

const kind = 'histogram' as const
const price = { field: 'price' }
const count = [{ field: 'price', compute: 'count' }]

/** Baskets of two shops, gathered around two prices, and one far from the others. */
const baskets = Array.from({ length: 400 }, (_, index) => {
  const spread = [7919, 104_729, 1_299_709].reduce((sum, by) => sum + ((index * by) % 101) / 101, 0)
  return { shop: index % 3 ? 'Port' : 'Park', price: (index % 3 ? 8 : 22) + 6 * spread }
})
baskets.push({ shop: 'Park', price: 62 })
const shops = {
  spec: { kind, x: price, y: count },
  data: {
    price: baskets.map((basket) => Math.round(basket.price * 10) / 10),
    shop: baskets.map(({ shop }) => shop),
    cups: baskets.map((basket) => 1 + Math.round(basket.price / 7)),
  },
}

/**
 * What a histogram draws, and its settings, one chart per value.
 */
export const histogram = {
  along: [
    { ...shops, written: { x: price, y: count } },
    { ...shops, written: { x: price, y: [{ field: 'cups', compute: 'avg' }] } },
  ],
  bins: [
    { ...shops, written: { x: { ...price, bins: { width: 5 } } } },
    { ...shops, written: { x: { ...price, bins: { count: 6 } } } },
    { ...shops, written: { x: { ...price, bins: { min: 0, max: 40 } } } },
  ],
  series: [{ ...shops, written: { series: { field: 'shop' } } }],
  order: [{ ...shops, written: { series: { field: 'shop' }, seriesOrder: ['Port', 'Park'] } }],
  stack: [
    { ...shops, written: { series: { field: 'shop' }, stack: 'value' }, initial: true },
    { ...shops, written: { series: { field: 'shop' }, stack: 'share' } },
  ],
  count: [
    { ...shops, options: { histogram: { count: 20 } }, initial: true },
    { ...shops, options: { histogram: { count: 50 } } },
  ],
  empty: [
    { ...shops, options: { histogram: { empty: 'zero' } }, initial: true },
    { ...shops, options: { histogram: { empty: 'omit' } } },
  ],
} satisfies Record<string, Choice[]>
