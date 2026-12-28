// One row per shop, already added up
const data = [
  { shop: 'Port', cups: 9 },
  { shop: 'Park', cups: 5 },
  { shop: 'Market', cups: 4 },
]

const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups' }],
}
