import type { Choice } from './choice.ts'

const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06']
const cups = [412, 436, 428, 471, 502, 538]
const line = {
  spec: { kind: 'line' as const, x: { field: 'month' }, y: [{ field: 'cups' }] },
  data: { month: months, cups },
}
const spread = {
  spec: { kind: 'bar' as const, x: { field: 'shop' }, y: [{ field: 'cups' }] },
  data: { shop: ['Port', 'Park', 'Market', 'Station'], cups: [4, 38, 520, 6100] },
}
const long = {
  spec: { kind: 'bar' as const, x: { field: 'coffee' }, y: [{ field: 'cups' }] },
  data: {
    coffee: [
      'Ethiopia Yirgacheffe',
      'Colombia Huila washed',
      'Brazil Santos natural',
      'Guatemala Antigua',
      'Costa Rica Tarrazu honey',
      'Kenya Nyeri peaberry',
      'Sumatra Mandheling',
      'Rwanda Nyungwe washed',
      'Peru Cajamarca organic',
      'Honduras Marcala',
      'Burundi Kayanza natural',
    ],
    cups: [96, 88, 81, 64, 52, 47, 41, 36, 30, 24, 19],
  },
}

/**
 * The settings of the axes and of the fixed lines, one chart per value.
 */
export const axes = {
  title: [
    { ...line, options: { axes: { y: { title: 'Cups' } } } },
    { ...line, options: { axes: { x: { title: 'Month' } } } },
  ],
  bounds: [
    {
      ...line,
      options: { axes: { y: { min: 'auto', max: 'auto', fromZero: false } } },
      initial: true,
    },
    { ...line, options: { axes: { y: { fromZero: true } } } },
    { ...line, options: { axes: { y: { min: 300, max: 600 } } } },
    { ...line, options: { axes: { y: { max: 480 } } } },
  ],
  scale: [
    { ...spread, options: { axes: { y: { scale: 'linear' } } }, initial: true },
    { ...spread, options: { axes: { y: { scale: 'log' } } } },
  ],
  grid: [
    { ...line, options: { axes: { x: { grid: false }, y: { grid: true } } }, initial: true },
    { ...line, options: { axes: { x: { grid: true }, y: { grid: false } } } },
  ],
  labels: [
    { ...long, options: { axes: { x: { labels: { overflow: 'auto' } } } }, initial: true },
    { ...long, options: { axes: { x: { labels: { overflow: 'truncate' } } } } },
    { ...long, options: { axes: { x: { labels: { overflow: 'thin' } } } } },
    { ...long, options: { axes: { x: { labels: { overflow: 'wrap' } } } } },
    { ...long, options: { axes: { x: { labels: { overflow: 'rotate' } } } } },
    { ...long, options: { axes: { x: { labels: { overflow: 'rotate', maxLength: 50 } } } } },
  ],
  references: [
    { ...line, options: { references: [{ axis: 'y', at: 500, label: 'Target' }] } },
    { ...line, options: { references: [{ axis: 'x', at: '2026-04', label: 'Opening' }] } },
    {
      ...line,
      options: {
        references: [
          { axis: 'y', at: 500, label: 'Target' },
          { axis: 'y', at: 430, label: 'Alert', color: '#de3a46' },
        ],
      },
    },
  ],
} satisfies Record<string, Choice[]>
