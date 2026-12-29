/**
 * "From a question to its chart": the questions, each with the chart that answers it.
 */

import type { ChartInput } from 'abscisse'

import type { Kind } from '../schema/kinds.ts'

export interface Question {
  /** Kind of the chart, which is also the name of its page. */
  kind: Kind
  question: string
  /** Title of the chart. */
  title: string
  chart: Pick<ChartInput, 'data' | 'spec' | 'options'>
}

const cups = [{ field: 'cups' }]

/** Cups of a day, more at the weekend. */
const soldOn = (at: number) =>
  Math.round(60 + 30 * Math.sin(at / 14) + (at % 7 > 4 ? 34 : 0) + 11 * Math.sin(at * 2.3))

const DRINKS = {
  drink: ['Espresso', 'Flat white', 'Filter', 'Latte', 'Tea'],
  cups: [420, 310, 205, 160, 85],
}

/** Rows from lists of values, under the names of the columns. */
const rows = <Name extends string>(names: Name[], lists: (string | number)[][]) =>
  lists.map(
    (list) =>
      Object.fromEntries(names.map((name, at) => [name, list[at]])) as Record<
        Name,
        string | number
      >,
  )

export const QUESTIONS: Question[] = [
  {
    kind: 'bar',
    question: 'Which is greater?',
    title: 'Cups sold per quarter',
    chart: {
      spec: {
        kind: 'bar',
        x: { field: 'quarter' },
        y: cups,
        series: { field: 'shop' },
        stack: 'value',
      },
      data: rows(
        ['quarter', 'shop', 'cups'],
        [
          ['2026-Q1', 'Port', 420],
          ['2026-Q1', 'Park', 330],
          ['2026-Q1', 'Market', 180],
          ['2026-Q2', 'Port', 510],
          ['2026-Q2', 'Park', 350],
          ['2026-Q2', 'Market', 260],
          ['2026-Q3', 'Port', 610],
          ['2026-Q3', 'Park', 300],
          ['2026-Q3', 'Market', 340],
          ['2026-Q4', 'Port', 560],
          ['2026-Q4', 'Park', 410],
          ['2026-Q4', 'Market', 290],
        ],
      ),
    },
  },
  {
    kind: 'ranking',
    question: 'Who overtakes whom?',
    title: 'Best-selling drinks',
    chart: {
      spec: { kind: 'ranking', x: { field: 'year' }, y: cups, series: { field: 'drink' } },
      data: rows(
        ['drink', 'year', 'cups'],
        [
          ['Espresso', '2023', 98],
          ['Espresso', '2024', 97],
          ['Espresso', '2025', 88],
          ['Espresso', '2026', 86],
          ['Flat white', '2023', 80],
          ['Flat white', '2024', 84],
          ['Flat white', '2025', 95],
          ['Flat white', '2026', 99],
          ['Filter', '2023', 71],
          ['Filter', '2024', 60],
          ['Filter', '2025', 58],
          ['Filter', '2026', 57],
          ['Latte', '2023', 52],
          ['Latte', '2024', 66],
          ['Latte', '2025', 70],
          ['Latte', '2026', 91],
          ['Tea', '2023', 30],
          ['Tea', '2026', 33],
        ],
      ),
      options: { ranking: { width: 6 } },
    },
  },
  {
    kind: 'pie',
    question: 'What is each part?',
    title: 'Sales by drink',
    chart: {
      spec: { kind: 'pie', x: { field: 'drink' }, y: [{ field: 'cups', label: 'Cups sold' }] },
      data: DRINKS,
      options: { pie: { hole: 0.6, center: 'both' } },
    },
  },
  {
    kind: 'heatmap',
    question: 'Which days are busy?',
    title: 'Cups sold per day',
    chart: {
      spec: {
        kind: 'heatmap',
        x: { field: 'day', type: 'date', period: 'day' },
        y: [{ field: 'cups', compute: 'sum' }],
      },
      data: Array.from({ length: 126 }, (_, at) => ({
        day: new Date(Date.UTC(2026, 0, 1 + at)).toISOString().slice(0, 10),
        cups: soldOn(at),
      })),
      options: { heatmap: { layout: 'calendar' } },
    },
  },
  {
    kind: 'histogram',
    question: 'How are values spread?',
    title: 'Customers by minutes waited',
    chart: {
      spec: {
        kind: 'histogram',
        x: { field: 'wait', bins: { width: 1 } },
        y: [{ field: 'wait', compute: 'count' }],
      },
      data: Array.from({ length: 400 }, (_, at) => ({
        wait: 6 + 1.9 * (Math.sin(at * 12.9) + Math.sin(at * 7.3) + Math.sin(at * 3.1)),
      })),
    },
  },
  {
    kind: 'sankey',
    question: 'What flows where?',
    title: 'From the bean to the cup',
    chart: {
      spec: { kind: 'sankey', x: { field: 'from' }, y: cups, series: { field: 'to' } },
      data: rows(
        ['from', 'to', 'cups'],
        [
          ['Ethiopia', 'Light', 40],
          ['Ethiopia', 'Medium', 25],
          ['Colombia', 'Medium', 55],
          ['Colombia', 'Dark', 20],
          ['Brazil', 'Dark', 60],
          ['Brazil', 'Medium', 15],
          ['Light', 'Filter', 32],
          ['Light', 'Espresso', 8],
          ['Medium', 'Filter', 30],
          ['Medium', 'Espresso', 65],
          ['Dark', 'Espresso', 80],
        ],
      ),
      options: { sankey: { gap: 2 } },
    },
  },
  {
    kind: 'radar',
    question: 'How do profiles compare?',
    title: 'Tasting notes of two coffees',
    chart: {
      spec: {
        kind: 'radar',
        x: { field: 'note' },
        y: [{ field: 'score' }],
        series: { field: 'bean' },
      },
      data: rows(
        ['note', 'bean', 'score'],
        [
          ['Aroma', 'Sidamo', 9],
          ['Aroma', 'Santos', 6],
          ['Body', 'Sidamo', 5],
          ['Body', 'Santos', 9],
          ['Acidity', 'Sidamo', 8],
          ['Acidity', 'Santos', 4],
          ['Sweetness', 'Sidamo', 7],
          ['Sweetness', 'Santos', 6],
          ['Balance', 'Sidamo', 7],
          ['Balance', 'Santos', 8],
          ['Finish', 'Sidamo', 8],
          ['Finish', 'Santos', 6],
        ],
      ),
      options: { radar: { area: true }, axes: { y: { min: 0, max: 10 } } },
    },
  },
  {
    kind: 'funnel',
    question: 'How many are left?',
    title: 'From the street to a second visit',
    chart: {
      spec: { kind: 'funnel', x: { field: 'step' }, y: [{ field: 'people' }] },
      data: {
        step: ['Passed by', 'Came in', 'Ordered', 'Came back'],
        people: [1840, 730, 610, 240],
      },
    },
  },
  {
    kind: 'unit',
    question: 'How many out of 100?',
    title: 'Drinks out of 100 orders',
    chart: {
      spec: { kind: 'unit', x: { field: 'drink' }, y: cups },
      data: DRINKS,
      options: { unit: { layout: 'grid', shape: 'square', by: 'share' } },
    },
  },
]
