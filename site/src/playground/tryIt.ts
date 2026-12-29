/**
 * The way from a chart of the documentation to the playground, where its data and its settings can
 * be changed.
 */
import type { ChartInput } from 'abscisse'

import { type Sheet, writeLink } from './link.ts'

/**
 * Whether a chart can go in a link: a source and the functions that write the texts cannot.
 *
 * @param input Chart.
 */
export const isWritable = (input: ChartInput): input is ChartInput & Sheet =>
  !('read' in input.data) && input.format === undefined && input.describe === undefined

/**
 * Puts a link on a chart, which opens it in the playground, in a new tab: beside the name of its
 * code, near the button that copies it, or under a chart shown without code.
 *
 * @param place Element of the chart.
 * @param input Chart.
 * @param base Address of the site.
 */
export async function tryIt(place: HTMLElement, input: ChartInput, base: string): Promise<void> {
  if (!isWritable(input)) return
  const { data, spec, options = {} } = input
  const link = document.createElement('a')
  link.className = 'try'
  link.target = '_blank'
  link.textContent = 'Try it'
  link.ariaLabel = 'Try it in the playground, in a new tab'
  link.href = `${base.replace(/\/$/, '')}/playground/#${await writeLink({ data, spec, options })}`
  const head = place.previousElementSibling?.querySelector('.has-title .header')
  if (head) head.append(link)
  else place.after(link)
}
