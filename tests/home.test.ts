/**
 * The home page of the site: every chart that a reader can ask for is drawn, and the figures told
 * are those of the rows.
 */

import { readFileSync } from 'node:fs'
import { expect, it, describe } from 'vitest'

import { type ChartInput, checkChart, dataSource } from '../src/index'
import { data, RIGHT, WRONG } from '../site/src/home/exchange'
import { QUESTIONS } from '../site/src/home/questions'
import { MONTHS, ORDERS } from '../site/src/home/rows'
import { CHOICES, type Chosen, told } from '../site/src/home/sums'

const texts = async (input: ChartInput) => (await checkChart(input)).map(({ text }) => text)
const keys = <Name extends keyof typeof CHOICES>(name: Name) =>
  Object.keys(CHOICES[name]) as Chosen[Name][]

describe('The home page', () => {
  const all = keys('give').flatMap((give) =>
    keys('kind').flatMap((kind) =>
      keys('compute').flatMap((compute) => keys('by').map((by) => ({ give, kind, compute, by }))),
    ),
  )
  it.each(all)('draws $give, $kind, $compute, $by', async (chosen) => {
    const { chart, names, rows, count } = told(chosen)
    expect(await texts(chart)).toEqual([])
    expect(rows.length).toBeLessThanOrEqual(count)
    for (const row of rows) expect(row).toHaveLength(names.length)
  })

  it('gives orders that add up to the figures of the months', async () => {
    const { columns } = await dataSource(ORDERS).read(
      {
        groups: [{ field: 'sold_at', period: 'month' }, { field: 'shop' }],
        measures: [{ field: 'cups', compute: 'sum' }],
      },
      new AbortController().signal,
    )
    const [month, shop, cups] = columns.map(({ values }) => values)
    const added = cups!.map((sum, at) => ({ month: month![at], shop: shop![at], cups: sum }))
    expect(added).toHaveLength(MONTHS.length)
    expect(added).toEqual(expect.arrayContaining(MONTHS))
  })

  it.each(QUESTIONS)('answers "$question"', async ({ kind, chart }) => {
    expect(await texts(chart)).toEqual([])
    expect(chart.spec.kind).toBe(kind)
    expect(readFileSync(`site/src/content/docs/${kind}.mdx`, 'utf8')).toContain('title:')
  })

  it('shows two mistakes, then none', async () => {
    expect(await texts({ ...WRONG, data })).toHaveLength(2)
    expect(await texts({ ...RIGHT, data })).toEqual([])
  })
})
