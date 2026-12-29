/**
 * Data that the choices share: figures by month, for one shop and for three.
 */

const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06']
const port = [412, 436, 428, 471, 502, 538]
const sold = {
  Park: [366, 351, 389, 402, 377, 415],
  Port: port,
  Market: [248, 262, 301, 287, 330, 342],
}

const cells = Object.entries(sold).flatMap(([shop, cups]) =>
  cups.map((one, index) => ({ month: months[index]!, shop, cups: one })),
)

const x = { field: 'month' }
const y = [{ field: 'cups' }]
const series = { field: 'shop' }

const one = { month: months, cups: port }
const three = {
  month: cells.map(({ month }) => month),
  shop: cells.map(({ shop }) => shop),
  cups: cells.map(({ cups }) => cups),
}

/** One line, one series of bars. */
export const line = { spec: { kind: 'line' as const, x, y }, data: one }
export const bars = { spec: { kind: 'bar' as const, x, y }, data: one }

/** Three lines, three series of bars, side by side or in a stack. */
export const lines = { spec: { kind: 'line' as const, x, y, series }, data: three }
export const groups = { spec: { kind: 'bar' as const, x, y, series }, data: three }
export const stack = { spec: { ...groups.spec, stack: 'value' as const }, data: three }
