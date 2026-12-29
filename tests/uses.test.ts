/**
 * The uses of the kinds (`tools/uses.ts`): each one can be drawn on the same rows, and the table of
 * `docs/GUIDE.md` is written from them.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import schema from '../schema.json'
import { type ChartInput, checkChart } from '../src'
import { guideTable, setBy, USES } from '../tools/uses'

/** Orders of three months, with what every use asks for. */
const rows = Array.from({ length: 90 }, (_, index) => ({
  day:
    new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 11) +
    String(8 + (index % 12)).padStart(2, '0') +
    ':30',
  shop: ['Port', 'Park', 'Market'][index % 3]!,
  product: ['Coffee', 'Tea', 'Cake', 'Juice'][index % 4]!,
  price: 1 + (index % 5),
  amount: 20 + ((index * 7) % 60),
  cost: -10 - (index % 9),
  gap: (index % 7) - 3,
  step: ['Visit', 'Basket', 'Order'][index % 3]!,
  left: [900, 300, 120][index % 3]!,
  from: ['Search', 'Letter', 'Home'][index % 3]!,
  to: ['Home', 'Home', 'Order'][index % 3]!,
  visits: 5,
}))

const all = Object.entries(USES).flatMap(([kind, uses]) =>
  uses.map((use) => [kind, use.question, use] as const),
)

it('tells the uses of every kind', () => {
  expect(Object.keys(USES).toSorted()).toEqual(
    schema.properties.spec.properties.kind.enum.toSorted(),
  )
})

it.each(all)('%s: %s', async (kind, _, use) => {
  const { spec, options = {} } = use
  expect(spec.kind).toBe(kind)
  expect(await checkChart({ spec, options, data: rows } satisfies ChartInput)).toEqual([])
  // The words tell the columns that the description has, and no other.
  expect(use.x !== undefined).toBe(spec.x !== undefined)
  expect(use.series !== undefined).toBe(spec.series !== undefined)
  for (const [group, words] of [
    [spec.x, use.x],
    [spec.series, use.series],
  ] as const) {
    expect(words?.includes('`period`') || !group?.period).toBeTruthy()
    expect(words?.includes('`part`') || !group?.part).toBeTruthy()
  }
  expect(Object.keys(setBy(use).spec)).not.toContain('kind')
})

it('writes the table of the guide', () => {
  const file = 'docs/GUIDE.md'
  const guide = readFileSync(file, 'utf8')
  const [before = '', after = ''] = guide.split(/\| Question .*?\n(?!\|)/s)
  expect(after).not.toBe('')
  const written = `${before}${guideTable()}\n${after}`
  if (written !== guide) writeFileSync(file, written)
  expect(guide).toBe(written)
})
