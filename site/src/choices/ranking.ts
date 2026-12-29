import type { Choice } from './choice.ts'

const kind = 'ranking' as const
const cups = [{ field: 'cups' }]
const shop = { field: 'shop' }

/** Shops of each year, the first one first. */
const years: Record<string, string[]> = {
  2022: ['Port', 'Park', 'Market', 'Station', 'Old town'],
  2023: ['Park', 'Port', 'Station', 'Market', 'Old town'],
  2024: ['Park', 'Station', 'Port', 'Old town', 'Market'],
  2025: ['Station', 'Park', 'Old town', 'Port', 'Market'],
  2026: ['Station', 'Old town', 'Park', 'Port', 'Market'],
}
const places = Object.entries(years).flatMap(([year, shops]) =>
  shops.map((name, place) => ({ year, name, cups: 520 - 64 * place })),
)
const yearly = {
  spec: { kind, x: { field: 'year' }, y: cups, series: shop },
  data: {
    year: places.map(({ year }) => year),
    shop: places.map(({ name }) => name),
    cups: places.map((place) => place.cups),
  },
}

const podium = {
  spec: { kind, y: cups, series: shop },
  data: {
    shop: ['Port', 'Park', 'Market', 'Station', 'Old town'],
    cups: [412, 366, 248, 503, 294],
  },
}

const point: [number, number] = [0.4, 0.32]

/**
 * What a ranking draws, and its settings, one chart per value.
 */
export const ranking = {
  along: [
    { ...yearly, written: { x: { field: 'year' }, y: cups, series: shop } },
    { ...podium, written: { y: cups, series: shop } },
  ],
  best: [
    { ...podium, written: { best: 'highest' }, initial: true },
    { ...podium, written: { best: 'lowest' } },
  ],
  ranks: [
    { ...yearly, options: { ranking: { maxRanks: 'all' } }, initial: true },
    { ...yearly, options: { ranking: { maxRanks: 3 } } },
  ],
  bend: [
    { ...yearly, options: { ranking: { bend: 0.5 } }, initial: true },
    { ...yearly, options: { ranking: { bend: 0 } } },
    { ...yearly, options: { ranking: { bend: 1 } } },
  ],
  names: [
    { ...yearly, options: { ranking: { names: 'both' } }, initial: true },
    { ...yearly, options: { ranking: { names: 'end' } } },
  ],
  width: [
    { ...yearly, options: { ranking: { width: 3 } }, initial: true },
    { ...yearly, options: { ranking: { width: 8 } } },
  ],
  faded: [
    { ...yearly, point, options: { ranking: { faded: true } }, initial: true },
    { ...yearly, point, options: { ranking: { faded: false } } },
  ],
  difference: [
    { ...podium, options: { ranking: { difference: false } }, initial: true },
    { ...podium, options: { ranking: { difference: true } } },
  ],
} satisfies Record<string, Choice[]>
