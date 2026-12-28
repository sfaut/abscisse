/**
 * Table of a server that answers in rows.
 */

import type { ChartTable, DataQuery, Rows, Value } from '../contracts/data'
import { type Intervals, intervalsOf } from '../dates/intervals'
import { readName } from '../dates/names'
import { ChartError } from '../messages'
import { readSource } from './source'
import { nameOfGroup, nameOfMeasure, readNumbers } from './values'

/**
 * Turns the rows a server answers with into the table of a chart: one row per point, computed by
 * the server, under the names of the columns of the question. A period may be written as its first
 * instant, as `date_trunc` does: `2026-01-01` for the month `2026-01`.
 *
 * @param rows Rows of the answer.
 * @param query Question they answer.
 * @throws ChartError When a column is missing, or when two measures of one column cannot be told
 *     apart in a row.
 */
export function tableFromRows(rows: Rows, query: DataQuery): ChartTable {
  const fields = query.measures.map(({ field }) => field)
  const twice = fields.find((field, index) => fields.indexOf(field) !== index)
  if (twice !== undefined) throw new ChartError('column-twice', { field: twice })
  const source = readSource(rows)
  return {
    columns: [
      ...query.groups.map((group) => {
        const given = source.column(group.field)
        const intervals = group.period === undefined ? null : intervalsOf(group.period)
        const values =
          intervals === null ? given : given.map((value) => nameOfPeriod(value, intervals))
        const dated = group.type === 'date' || group.period !== undefined
        const numbers = !dated && values.every((value) => typeof value !== 'string')
        const type = dated ? ('date' as const) : (group.type ?? (numbers ? 'number' : 'text'))
        return { name: nameOfGroup(group), type, values }
      }),
      ...query.measures.map((measure) => ({
        name: nameOfMeasure(measure),
        type: 'number' as const,
        values: readNumbers(source.column(measure.field), measure.field),
      })),
    ],
  }
}

/**
 * Name of a period given by its first instant. Any other value is kept: its name already, or a
 * date within the period, which does not tell that the server cut it as asked.
 *
 * @param value Value of the answer.
 * @param intervals Periods asked.
 */
function nameOfPeriod(value: Value, intervals: Intervals): Value {
  const start = typeof value === 'string' ? readName(value)?.start : undefined
  if (start === undefined) return value
  const index = intervals.indexOf(start)
  const own = intervals.startOf(index)
  return own.day === start.day && own.micros === start.micros ? intervals.nameOf(index) : value
}
