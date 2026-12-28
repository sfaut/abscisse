const capabilities = {
  computes: ['sum', 'avg', 'count'],
  periods: ['month', 'year'],
}

const accepted = {
  kind: 'bar',
  x: { field: 'sold_at', period: 'year' },
  y: [{ field: 'cups', compute: 'avg' }],
}

const refused = {
  kind: 'bar',
  // this source cannot group by period "week"
  x: { field: 'sold_at', period: 'week' },
  y: [{ field: 'cups', compute: 'sum' }],
}
