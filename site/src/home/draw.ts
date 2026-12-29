/**
 * The charts of the home page: the colors of the page, which follow the day and the night by
 * themselves, and the short names of the months and of the days.
 */

import { type Chart, type ChartInput, createChart, type ValueFormat } from 'abscisse'

const COLORS = [1, 2, 3, 4, 5].map((rank) => `var(--chart-${rank})`)
const NUMBER = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })

export const format: ValueFormat = (value, _column, place, part) => {
  if (part === 'day-of-week') return DAYS[Number(value) - 1]!
  if (place === 'share') return `${Math.round(Number(value))}%`
  if (typeof value === 'number') return NUMBER.format(value)
  const text = String(value)
  if (/^\d{4}-\d\d$/.test(text)) return MONTH.format(new Date(text))
  return /^\d{4}-(Q\d)$/.exec(text)?.[1] ?? text
}

/**
 * A chart of the page.
 *
 * @param place Element that receives it.
 * @param input Chart.
 */
export function draw(place: HTMLElement, input: ChartInput): Chart {
  return createChart(place, dressed(input))
}

/**
 * A chart in the colors and the words of the page.
 *
 * @param input Chart.
 */
export function dressed(input: ChartInput): ChartInput {
  return { format, ...input, options: { colors: COLORS, ...input.options } }
}

/**
 * The charts measure their texts: they wait for the font of the page, one second at most, and do
 * without it when it cannot be loaded.
 */
export const fontReady = () =>
  Promise.race([
    document.fonts.load('12px "Mona Sans Variable"').catch(() => []),
    new Promise((done) => setTimeout(done, 1000)),
  ])
