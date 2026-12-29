import type { ChartInput } from 'abscisse'

/**
 * A chart that shows one value of a setting: its options are the code written above it.
 */
export type Choice = Pick<ChartInput, 'spec' | 'data'> & {
  options: NonNullable<ChartInput['options']>

  /**
   * What a chart does when it is told nothing.
   */
  initial?: boolean
}

/**
 * Writes a value as in a script, on one line as long as it fits.
 *
 * @param value Value.
 * @param room Longest line.
 * @param indent What comes before each line.
 */
export function write(value: unknown, room = 46, indent = ''): string {
  if (typeof value === 'string') return `'${value}'`
  if (value === null || typeof value !== 'object') return String(value)
  const isList = Array.isArray(value)
  const [open, close] = isList ? ['[', ']'] : ['{', '}']
  const parts = (inner: number, before: string) =>
    Object.entries(value).map(
      ([key, one]) => (isList ? '' : `${key}: `) + write(one, inner, before),
    )
  const flat = parts(Infinity, '').join(', ')
  const line = isList ? `[${flat}]` : `{ ${flat} }`
  if (line.length + indent.length <= room) return line
  const next = `${indent}  `
  return `${open}\n${parts(room - 8, next)
    .map((part) => `${next}${part},\n`)
    .join('')}${indent}${close}`
}
