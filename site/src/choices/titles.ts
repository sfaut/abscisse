import type { Choice } from './choice.ts'
import { line, lines } from './data.ts'

const text = 'Cups by month'

/**
 * The settings of the titles and of the legend, one chart per value.
 */
export const titles = {
  title: [
    {
      ...lines,
      options: { title: { text }, subtitle: { text: 'Three shops, first half of 2026' } },
    },
  ],
  heading: [
    {
      ...lines,
      options: { title: { text, align: 'left', fontSize: 16, bold: true, color: 'auto' } },
      initial: true,
    },
    { ...lines, options: { title: { text, align: 'center' } } },
    { ...lines, options: { title: { text, align: 'right' } } },
    { ...lines, options: { title: { text, fontSize: 28, bold: false } } },
    { ...lines, options: { title: { text, color: '#ca40a1' } } },
  ],
  place: [
    { ...lines, options: { legend: { place: 'top' } }, initial: true },
    { ...lines, options: { legend: { place: 'right' } } },
    { ...lines, options: { legend: { place: 'bottom' } } },
    { ...lines, options: { legend: { place: 'none' } } },
  ],
  single: [
    { ...line, options: { legend: { singleSeries: false } }, initial: true },
    { ...line, options: { legend: { singleSeries: true } } },
  ],
} satisfies Record<string, Choice[]>
