import type { Choice } from './choice.ts'
import { groups, stack } from './data.ts'

const alarm: Record<string, string> = { Park: '#e4572e' }
const quiet: Record<string, string> = { Port: '#93939b', Market: '#93939b' }

/**
 * The colors of the series, one chart per way to give them.
 */
export const colors = {
  list: [{ ...stack, options: { colors: ['#4c7dc7', '#bc5b5b', '#088f94'] } }],
  names: [
    { ...groups, options: { colorsByName: alarm } },
    { ...groups, options: { colorsByName: quiet } },
  ],
} satisfies Record<string, Choice[]>
