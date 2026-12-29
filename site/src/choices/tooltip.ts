import type { Choice } from './choice.ts'
import { groups, lines } from './data.ts'

const onLines = { ...lines, point: [0.62, 0.55] as [number, number] }
const onBar = { ...groups, point: [0.44, 0.7] as [number, number] }

/**
 * The settings of the tooltip and of the guides, one chart per value, with what the pointer reads.
 */
export const tooltip = {
  trigger: [
    { ...onBar, options: { tooltip: { trigger: 'x' } }, initial: true },
    { ...onBar, options: { tooltip: { trigger: 'mark' } } },
    { ...onBar, options: { tooltip: { trigger: 'none' } } },
  ],
  place: [
    { ...onLines, options: { tooltip: { place: 'pointer' } }, initial: true },
    { ...onLines, options: { tooltip: { place: 'beside' } } },
    { ...onLines, options: { tooltip: { place: 'over' } } },
  ],
  values: [
    { ...onLines, options: { tooltip: { values: 'all' } }, initial: true },
    { ...onLines, options: { tooltip: { values: 'pointed' } } },
  ],
  sort: [
    { ...onLines, options: { tooltip: { sort: 'series' } }, initial: true },
    { ...onLines, options: { tooltip: { sort: 'value' } } },
  ],
  sums: [
    { ...onLines, options: { tooltip: { total: false, shares: false } }, initial: true },
    { ...onLines, options: { tooltip: { total: true } } },
    { ...onLines, options: { tooltip: { total: true, shares: true } } },
  ],
  look: [
    {
      ...onLines,
      options: { tooltip: { background: 'dark', opacity: 0.85, swatch: true } },
      initial: true,
    },
    { ...onLines, options: { tooltip: { background: 'page' } } },
    { ...onLines, options: { tooltip: { opacity: 0.5 } } },
    { ...onLines, options: { tooltip: { swatch: false } } },
  ],
  guides: [
    {
      ...onLines,
      options: { guides: { x: { line: 'auto', label: false }, y: { line: 'none', label: false } } },
      initial: true,
    },
    { ...onLines, options: { guides: { x: { line: 'dashed' } } } },
    { ...onLines, options: { guides: { x: { line: 'band' } } } },
    { ...onLines, options: { guides: { x: { line: 'none' } } } },
    { ...onLines, options: { guides: { x: { label: true }, y: { line: 'solid', label: true } } } },
    { ...onBar, options: { guides: { x: { line: 'solid' } } } },
  ],
} satisfies Record<string, Choice[]>
