import type { Choice } from './choice.ts'

const kind = 'sankey' as const
const cups = [{ field: 'cups' }]

const flowsOf = (rows: readonly (readonly [string, string, number])[]) => ({
  spec: { kind, x: { field: 'from' }, y: cups, series: { field: 'to' } },
  data: {
    from: rows.map(([from]) => from),
    to: rows.map(([, to]) => to),
    cups: rows.map(([, , sold]) => sold),
  },
})

const two = [
  ['Web', 'Port', 260],
  ['Web', 'Park', 150],
  ['Counter', 'Port', 160],
  ['Counter', 'Park', 220],
  ['Counter', 'Market', 130],
] as const
const three = flowsOf([
  ...two,
  ['Port', 'Drunk here', 290],
  ['Port', 'Taken away', 130],
  ['Park', 'Drunk here', 110],
  ['Park', 'Taken away', 260],
  ['Market', 'Taken away', 130],
])

/**
 * What a Sankey draws, and its settings, one chart per value.
 */
export const sankey = {
  flows: [
    {
      ...flowsOf(two),
      written: { x: { field: 'from' }, y: cups, series: { field: 'to' } },
    },
  ],
  steps: [{ ...three, written: { x: { field: 'from' }, y: cups, series: { field: 'to' } } }],
  nodeWidth: [
    { ...three, options: { sankey: { nodeWidth: 12 } }, initial: true },
    { ...three, options: { sankey: { nodeWidth: 40 } } },
  ],
  nodeGap: [
    { ...three, options: { sankey: { nodeGap: 18 } }, initial: true },
    { ...three, options: { sankey: { nodeGap: 50 } } },
  ],
  gap: [
    { ...three, options: { sankey: { gap: 0 } }, initial: true },
    { ...three, options: { sankey: { gap: 8 } } },
  ],
  bend: [
    { ...three, options: { sankey: { bend: 0.7 } }, initial: true },
    { ...three, options: { sankey: { bend: 0.2 } } },
  ],
  opacity: [
    { ...three, options: { sankey: { opacity: 0.45 } }, initial: true },
    { ...three, options: { sankey: { opacity: 0.9 } } },
  ],
  border: [
    { ...three, options: { sankey: { border: 1 } }, initial: true },
    { ...three, options: { sankey: { border: 4 } } },
  ],
} satisfies Record<string, Choice[]>
