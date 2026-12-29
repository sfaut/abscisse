// The names that may enter a query: any other is refused
const COLUMNS = ['sold_at', 'shop', 'cups']
const COMPUTES = ['sum', 'avg', 'count']
const PERIODS = { month: '%Y-%m', year: '%Y' }

function check(name, allowed) {
  if (!allowed.includes(name)) throw new Error(`Refused: ${name}`)
  return name
}

// { field: 'sold_at', period: 'month' } → strftime('%Y-%m', sold_at) AS sold_at
function writeGroup({ field, period }) {
  const column = check(field, COLUMNS)
  if (period === undefined) return column
  const format = PERIODS[check(period, Object.keys(PERIODS))]
  return `strftime('${format}', ${column}) AS ${column}`
}

// { field: 'cups', compute: 'sum' } → sum(cups) AS cups
function writeMeasure({ field, compute }) {
  const column = check(field, COLUMNS)
  return `${check(compute, COMPUTES)}(${column}) AS ${column}`
}

// The body of the request → the query
function writeQuery({ groups, measures }) {
  const columns = [...groups.map(writeGroup), ...measures.map(writeMeasure)]
  const places = groups.map((_, index) => index + 1)
  const grouped = places.length > 0 ? `GROUP BY ${places} ORDER BY ${places}` : ''
  return `SELECT ${columns.join(', ')} FROM orders ${grouped}`
}
