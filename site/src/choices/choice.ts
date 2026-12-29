import type { ChartInput } from 'abscisse'

/**
 * A chart that shows one value of a setting: what it writes is the code above it.
 */
export type Choice = Pick<ChartInput, 'spec' | 'data'> & {
  options?: ChartInput['options']

  /**
   * Part of the description that shows the value, in place of the options.
   */
  written?: Partial<ChartInput['spec']>

  /**
   * What a chart does when it is told nothing.
   */
  initial?: boolean

  /**
   * Place that the chart shows read, as shares of its width and of its height.
   */
  point?: [number, number]
}

/**
 * The chart of a choice.
 *
 * @param choice Choice.
 */
export function chartOf({ spec, data, options = {}, written }: Choice): ChartInput {
  return { spec: { ...spec, ...written }, data, options }
}

const quote = (text: string) => (/['\\\n\r]/.test(text) ? JSON.stringify(text) : `'${text}'`)

/**
 * Writes a value as in a script, on one line as long as it fits.
 *
 * @param value Value.
 * @param room Longest line.
 * @param indent What comes before each line.
 */
export function write(value: unknown, room = 46, indent = ''): string {
  if (typeof value === 'string') return quote(value)
  if (value === null || typeof value !== 'object') return String(value)
  const isList = Array.isArray(value)
  const [open, close] = isList ? ['[', ']'] : ['{', '}']
  const parts = (inner: number, before: string) =>
    Object.entries(value).map(
      ([key, one]) =>
        (isList ? '' : `${/^[A-Za-z_$][\w$]*$/.test(key) ? key : quote(key)}: `) +
        write(one, inner, before),
    )
  if (parts(Infinity, '').length === 0) return `${open}${close}`
  const flat = parts(Infinity, '').join(', ')
  const line = isList ? `[${flat}]` : `{ ${flat} }`
  if (line.length + indent.length <= room) return line
  const next = `${indent}  `
  return `${open}\n${parts(room, next)
    .map((part) => `${next}${part},\n`)
    .join('')}${indent}${close}`
}

/**
 * What a choice writes under a path: the inside of the object that is there.
 *
 * @param choice Choice.
 * @param at Path, as `options.axes.y`, or `spec`.
 */
export function inside({ options, written, initial = false }: Choice, at: string): string {
  const keys = at.split('.')
  const found = keys.reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], {
    options,
    spec: written,
  })
  const lines = Object.entries(found as object)
    .map(([key, value]) => `${key}: ${write(value, 72)}`)
    .join(',\n')
  return initial ? `// By default\n${lines}` : lines
}
