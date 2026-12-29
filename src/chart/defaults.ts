/**
 * What a chart does without being told: the text of its values, and that of an error of a source.
 */

import type { ValueFormat } from '../contracts/chart'
import type { ChartSpec } from '../contracts/spec'
import { shortOf } from '../dates/names'
import { ChartError } from '../messages'

/**
 * Days of the week, from Monday.
 */
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * Writes a value as it is, a date without what the row under it says, a share with its sign, a day
 * of the week by its name.
 *
 * @param value Value.
 * @param _field Its column.
 * @param place Where it is written.
 * @param part Part of a date that it stands for, if any.
 */
export const asIs: ValueFormat = (value, _field, place, part) => {
  if (place === 'share' && typeof value === 'number') return `${Math.round(value * 10) / 10}%`
  if (part === 'day-of-week') return WEEKDAYS[Number(value) - 1] ?? String(value)
  return place === 'tick' ? shortOf(String(value)) : String(value)
}

/**
 * Rounds an average: two decimals, or three digits below 1.
 *
 * @param value Average.
 */
const roundAverage = (value: number) =>
  Math.abs(value) < 1 ? Number(value.toPrecision(3)) : Math.round(value * 100) / 100

/**
 * Digits beyond which a number comes from a division: nobody writes as many.
 */
const LONG = 13

const isLong = (value: number) => String(value).replace(/e.*|\D/g, '').length >= LONG

/**
 * Writes the values of a chart that says nothing of them: as they are, but for the averages, whose
 * decimals do not end. A column that is also drawn otherwise, and the ticks of an axis, keep the
 * figures that are short.
 *
 * @param spec What is drawn.
 */
export function formatOf({ x, y, levels = [], series }: ChartSpec): ValueFormat {
  const uses = [x, series, ...levels, ...y.filter(({ compute }) => compute !== 'avg')]
  const others = new Set(uses.map((use) => use?.field))
  const averages = new Set(y.filter(({ compute }) => compute === 'avg').map(({ field }) => field))
  return (value, field, place, part) => {
    const isAverage = typeof value === 'number' && averages.has(field) && place !== 'share'
    const isKept = place === 'axis' || others.has(field)
    if (!isAverage || (isKept && !isLong(value))) return asIs(value, field, place, part)
    return asIs(roundAverage(value), field, place, part)
  }
}

/**
 * The error of a chart: its own, or the reason a source gives.
 *
 * @param error What was thrown.
 */
export function asChartError(error: unknown): ChartError {
  if (error instanceof ChartError) return error
  const reason = error instanceof Error ? error.message : String(error)
  return new ChartError('read-failed', { reason })
}
