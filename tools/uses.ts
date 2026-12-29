/**
 * What each kind of chart is good at: the questions it answers, and the columns it takes for them.
 * One source for the pages of the site and for `docs/GUIDE.md`, which a language model reads:
 * `tests/uses.test.ts` draws each one, and writes the table of the guide.
 */

import type { ChartOptions } from '../src/contracts/options.ts'
import type { ChartSpec } from '../src/contracts/spec.ts'

export type Kind = ChartSpec['kind']

/**
 * A question, and the chart that answers it.
 */
export interface Use {
  question: string

  /**
   * What the columns hold, in words: `x`, then the measures of `y`, then `series`.
   */
  x?: string
  y: string
  series?: string

  /**
   * The description, on the columns of the data of the test.
   */
  spec: ChartSpec
  options?: ChartOptions
}

const day = { field: 'day' }
const month = { field: 'day', period: 'month' as const }
const shop = { field: 'shop' }
const product = { field: 'product' }
const sum = [{ field: 'amount', compute: 'sum' }]
const count = [{ field: 'product', compute: 'count' }]
const average = [{ field: 'amount', compute: 'avg' }]

/** Ways to compute an amount, said in the same words everywhere. */
const AMOUNT = 'an amount, `sum` or `avg`; the rows, `count`'
const TOTAL = 'an amount that adds up, `sum`; the rows, `count`'
const CATEGORY = 'a category: product, shop, country'

/**
 * The uses of every kind, the most frequent first.
 */
export const USES: Record<Kind, Use[]> = {
  line: [
    {
      question: 'How does a figure change over time?',
      x: 'a date, by `period`',
      y: AMOUNT,
      spec: { kind: 'line', x: month, y: sum },
    },
    {
      question: 'Do several change together?',
      x: 'a date, by `period`',
      y: AMOUNT,
      series: 'a category, a few values',
      spec: { kind: 'line', x: month, y: sum, series: shop },
    },
    {
      question: 'Is this year like the others?',
      x: 'a date, by `part`: month, week',
      y: AMOUNT,
      series: 'the same date, by `period`: year',
      spec: {
        kind: 'line',
        x: { ...day, part: 'month' },
        y: sum,
        series: { ...day, period: 'year' },
      },
    },
    {
      question: 'What is a total made of, over time?',
      x: 'a date, by `period`',
      y: TOTAL,
      series: 'the parts, a few',
      spec: { kind: 'line', x: month, y: sum, series: shop, stack: 'value' },
    },
    {
      question: 'How does a figure follow another one?',
      x: 'a number: distance, price, temperature',
      y: 'a measure, one for each number, or its `avg`',
      spec: { kind: 'line', x: { field: 'price' }, y: average },
    },
  ],
  bar: [
    {
      question: 'Which is the greatest?',
      x: CATEGORY,
      y: AMOUNT,
      spec: { kind: 'bar', x: product, y: sum, sort: 'value' },
    },
    {
      question: 'The same, with long names',
      x: 'a category with long names',
      y: AMOUNT,
      spec: { kind: 'bar', x: product, y: sum, sort: 'value', direction: 'horizontal' },
    },
    {
      question: 'How much in each period?',
      x: 'a date, by `period`',
      y: TOTAL,
      spec: { kind: 'bar', x: month, y: sum },
    },
    {
      question: 'Which day of the week, which hour is the strongest?',
      x: 'a date, by `part`',
      y: AMOUNT,
      spec: { kind: 'bar', x: { ...day, part: 'day-of-week' }, y: sum },
    },
    {
      question: 'Who does best in each category?',
      x: CATEGORY,
      y: AMOUNT,
      series: 'who is compared, a few',
      spec: { kind: 'bar', x: product, y: sum, series: shop },
    },
    {
      question: 'What is each total made of?',
      x: 'a category, or a date by `period`',
      y: TOTAL,
      series: 'the parts, a few',
      spec: { kind: 'bar', x: month, y: sum, series: shop, stack: 'value' },
    },
    {
      question: 'How does the share of each part change?',
      x: 'a date, by `period`',
      y: TOTAL,
      series: 'the parts, a few',
      spec: { kind: 'bar', x: month, y: sum, series: shop, stack: 'share' },
    },
    {
      question: 'What comes in, and what goes out?',
      x: 'a date, by `period`',
      y: 'several amounts, `sum`, those that go out below 0',
      spec: {
        kind: 'bar',
        x: month,
        y: [...sum, { field: 'cost', compute: 'sum' }],
        stack: 'value',
      },
    },
  ],
  histogram: [
    {
      question: 'How are the values spread?',
      x: 'a number: price, duration, age',
      y: 'the rows, `count`',
      spec: { kind: 'histogram', x: { field: 'amount' }, y: count },
    },
    {
      question: 'Are two groups spread alike?',
      x: 'a number: price, duration, age',
      y: 'the rows, `count`',
      series: 'the groups, two or three',
      spec: { kind: 'histogram', x: { field: 'amount' }, y: count, series: shop },
    },
    {
      question: 'What is the average for each range of a number?',
      x: 'a number, in `bins`',
      y: 'another number, `avg`',
      spec: { kind: 'histogram', x: { field: 'price', bins: { count: 5 } }, y: average },
    },
  ],
  pie: [
    {
      question: 'What are the parts of a whole?',
      x: 'the parts, two to six',
      y: 'an amount that adds up, `sum`, never below 0; the rows, `count`',
      spec: { kind: 'pie', x: shop, y: sum },
    },
    {
      question: 'The same, with the total in the middle',
      x: 'the parts, two to six',
      y: 'an amount that adds up, `sum`, never below 0; the rows, `count`',
      spec: { kind: 'pie', x: shop, y: sum },
      options: { pie: { hole: 0.6 } },
    },
    {
      question: 'What are the parts of each part?',
      x: 'the parts',
      y: 'an amount that adds up, `sum`, never below 0; the rows, `count`',
      spec: { kind: 'pie', x: shop, y: sum, levels: [product] },
    },
  ],
  ranking: [
    {
      question: 'Who overtakes whom?',
      x: 'a date, by `period`',
      y: AMOUNT,
      series: 'who is ranked',
      spec: { kind: 'ranking', x: month, y: sum, series: product },
    },
    {
      question: 'Who is on the podium?',
      y: AMOUNT,
      series: 'who is ranked, three or more',
      spec: { kind: 'ranking', y: sum, series: product },
    },
    {
      question: 'Who is the fastest, the cheapest?',
      y: 'a time, a price: `min` or `avg`',
      series: 'who is ranked, three or more',
      spec: { kind: 'ranking', y: average, series: product, best: 'lowest' },
    },
  ],
  sankey: [
    {
      question: 'What goes from where to where?',
      x: 'where it leaves from',
      y: TOTAL,
      series: 'where it arrives',
      spec: { kind: 'sankey', x: shop, y: sum, series: product },
    },
    {
      question: 'Which ways are taken, over several steps?',
      x: 'a step',
      y: TOTAL,
      series: 'the step after, which other rows leave from',
      spec: {
        kind: 'sankey',
        x: { field: 'from' },
        y: [{ field: 'visits', compute: 'sum' }],
        series: { field: 'to' },
      },
    },
  ],
  radar: [
    {
      question: 'What are the strengths and the weaknesses?',
      x: 'the criteria, three to ten',
      y: 'a mark on one scale for all, one for each, or its `avg`',
      spec: { kind: 'radar', x: product, y: average },
    },
    {
      question: 'How do two profiles compare?',
      x: 'the criteria, three to ten',
      y: 'a mark on one scale for all, one for each, or its `avg`',
      series: 'the profiles, two or three',
      spec: { kind: 'radar', x: product, y: average, series: shop },
    },
  ],
  funnel: [
    {
      question: 'How many are left at each step?',
      x: 'the steps, in their order',
      y: 'those who are left: a number, or the rows, `count`',
      spec: { kind: 'funnel', x: { field: 'step' }, y: [{ field: 'left', compute: 'max' }] },
    },
    {
      question: 'Which step loses the most?',
      x: 'the steps, in their order',
      y: 'those who are left: a number, or the rows, `count`',
      spec: { kind: 'funnel', x: { field: 'step' }, y: [{ field: 'left', compute: 'max' }] },
      options: { funnel: { shares: 'previous' } },
    },
  ],
  gauge: [
    {
      question: 'Where does a figure stand between two bounds?',
      y: 'one figure: a load, a rate, `avg`',
      spec: { kind: 'gauge', y: average },
      options: { gauge: { min: 0, max: 100 } },
    },
    {
      question: 'Is the target reached?',
      y: 'one figure',
      spec: { kind: 'gauge', y: average },
      options: { gauge: { max: 100, targets: [{ at: 75, label: 'Target' }] } },
    },
    {
      question: 'How far is each one?',
      x: 'who is followed, two to six',
      y: 'one figure on one scale for all',
      spec: { kind: 'gauge', x: shop, y: average },
      options: { gauge: { max: 100 } },
    },
  ],
  unit: [
    {
      question: 'How many out of a hundred?',
      x: 'the parts, two to six',
      y: TOTAL,
      spec: { kind: 'unit', x: shop, y: sum },
      options: { unit: { shape: 'square', by: 'share' } },
    },
    {
      question: 'How many of each, one by one?',
      x: 'a category, a few values',
      y: 'people or things, `count` or `sum`',
      spec: { kind: 'unit', x: shop, y: count },
      options: { unit: { layout: 'columns', shape: 'person' } },
    },
    {
      question: 'Who holds the seats?',
      x: 'the groups, in the order of the seats',
      y: 'their seats, a whole number',
      spec: { kind: 'unit', x: shop, y: count },
      options: { unit: { layout: 'half-circle' } },
    },
    {
      question: 'How do the shares change from one drawing to the next?',
      x: 'a category, or a date by `period`: one drawing each',
      y: TOTAL,
      series: 'the parts, two to six',
      spec: { kind: 'unit', x: { ...day, period: 'quarter' }, y: sum, series: shop },
      options: { unit: { shape: 'square', by: 'share' } },
    },
  ],
  heatmap: [
    {
      question: 'When is it busy?',
      x: 'a date, by `part`: hour',
      y: AMOUNT,
      series: 'the same date, by `part`: day-of-week',
      spec: {
        kind: 'heatmap',
        x: { ...day, part: 'hour' },
        y: sum,
        series: { ...day, part: 'day-of-week' },
      },
    },
    {
      question: 'Which days of the year stand out?',
      x: 'a date, with `period`: day',
      y: AMOUNT,
      spec: { kind: 'heatmap', x: { ...day, period: 'day' }, y: sum },
      options: { heatmap: { layout: 'calendar' } },
    },
    {
      question: 'Which pairs go together?',
      x: 'a category',
      y: AMOUNT,
      series: 'another category',
      spec: { kind: 'heatmap', x: product, y: sum, series: shop },
    },
    {
      question: 'What is above, and what is below the usual?',
      x: 'a category, or a date by `period`',
      y: 'a gap, on both sides of 0',
      series: 'a category',
      spec: {
        kind: 'heatmap',
        x: month,
        y: [{ field: 'gap', compute: 'avg' }],
        series: shop,
      },
    },
  ],
}

/**
 * What a use sets beside its columns, key by key.
 *
 * @param use Use.
 */
export function setBy({ spec, options }: Use): {
  spec: Partial<ChartSpec>
  options?: ChartOptions
} {
  const columns = ['kind', 'x', 'y', 'series']
  const rest = Object.fromEntries(Object.entries(spec).filter(([key]) => !columns.includes(key)))
  return { spec: rest, ...(options && { options }) }
}

/**
 * The table of the guide.
 */
export function guideTable(): string {
  const json = (value: unknown) =>
    JSON.stringify(value, null, 1).replace(/\n */g, ' ').replaceAll('[ ', '[').replaceAll(' ]', ']')
  const rows = Object.entries(USES).flatMap(([kind, uses]) =>
    uses.map((use) => {
      const { spec, options } = setBy(use)
      const set = [
        ...Object.entries(spec).map(([key, value]) => `\`"${key}": ${json(value)}\``),
        ...(options ? [`options \`${json(options)}\``] : []),
      ]
      return [use.question, `\`${kind}\``, use.x ?? 'none', use.y, use.series ?? '', set.join(', ')]
    }),
  )
  const head = ['Question', '`kind`', '`x`', '`y`', '`series`', 'With']
  const all = [head, ...rows]
  const widths = head.map((_, at) => Math.max(...all.map((row) => row[at]!.length)))
  const line = (row: string[]) =>
    `| ${row.map((cell, at) => cell.padEnd(widths[at]!)).join(' | ')} |`
  const rule = `| ${widths.map((width) => '-'.repeat(width)).join(' | ')} |`
  return [line(head), rule, ...rows.map(line)].join('\n')
}
