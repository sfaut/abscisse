import type { Choice } from './choice.ts'

const kind = 'funnel' as const
const step = { field: 'step' }
const visitors = [{ field: 'visitors' }]

const steps = {
  spec: { kind, x: step, y: visitors },
  data: {
    step: ['Visits', 'Baskets', 'Orders', 'Payments'],
    visitors: [1840, 730, 410, 365],
  },
}
const mixed = {
  spec: { kind, x: step, y: visitors },
  data: {
    step: ['Orders', 'Visits', 'Payments', 'Baskets'],
    visitors: [410, 1840, 365, 730],
  },
}

/**
 * What a funnel draws, and its settings, one chart per value.
 */
export const funnel = {
  steps: [{ ...steps, written: { x: step, y: visitors } }],
  sort: [
    { ...mixed, written: { sort: 'data' }, initial: true },
    { ...mixed, written: { sort: 'value' } },
  ],
  direction: [
    { ...steps, written: { direction: 'vertical' }, initial: true },
    { ...steps, written: { direction: 'horizontal' } },
  ],
  shares: [
    { ...steps, options: { funnel: { shares: 'both' } }, initial: true },
    { ...steps, options: { funnel: { shares: 'first' } } },
    { ...steps, options: { funnel: { shares: 'previous' } } },
    { ...steps, options: { funnel: { shares: 'none' } } },
  ],
  joined: [
    { ...steps, options: { funnel: { joined: true } }, initial: true },
    { ...steps, options: { funnel: { joined: false } } },
  ],
  corners: [
    { ...steps, options: { funnel: { cornerRadius: 1 } }, initial: true },
    { ...steps, options: { funnel: { cornerRadius: 10 } } },
  ],
} satisfies Record<string, Choice[]>
