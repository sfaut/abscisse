/**
 * The settings as `schema.json` describes them, for the tables of the site: a value or a default
 * that changes in the library changes here with it.
 */

import schema from '../../../schema.json'

interface Node {
  type?: string
  enum?: string[]
  anyOf?: Node[]
  items?: Node
  additionalProperties?: Node | false
  properties?: Record<string, Node>
  pattern?: string
  minimum?: number
  maximum?: number
  default?: unknown
}

export interface Setting {
  name: string

  /**
   * Values accepted, in Markdown: a code between backquotes.
   */
  values: string
  default: string
}

const written = (value: unknown): string =>
  Array.isArray(value)
    ? `[${value.map(written).join(', ')}]`
    : typeof value === 'string'
      ? `'${value}'`
      : JSON.stringify(value)
const code = (value: unknown) => `\`${written(value)}\``

/**
 * What a setting accepts, in words.
 *
 * @param node Its schema.
 */
function valuesOf(node: Node): string {
  const { type, minimum, maximum } = node
  if (node.anyOf !== undefined) return node.anyOf.map(valuesOf).join(', ')
  if (node.enum !== undefined) return node.enum.map(code).join(', ')
  if (type === 'boolean') return '`true`, `false`'
  if (node.pattern !== undefined) return 'a color'
  if (type === 'string') return 'a text'
  if (type === 'array') {
    const { items = {} } = node
    return items.enum || items.properties ? `a list of ${valuesOf(items)}` : 'a list of colors'
  }
  if (node.properties !== undefined) return `\`{ ${Object.keys(node.properties).join(', ')} }\``
  if (type === 'object') return 'a color per name'
  if (type === 'integer') return `a whole number from ${minimum}`
  if (maximum !== undefined) return `a number from ${minimum} to ${maximum}`
  return `a number${minimum === undefined ? '' : ` from ${minimum}`}`
}

/**
 * The settings under a path of the options, level by level.
 *
 * @param path Path, as `axes.y`; that of a list gives the settings of its items, and that of a
 *     setting without others inside, this one alone.
 */
export function settingsOf(path: string): Setting[] {
  const options = schema.properties.options as Node
  const found = path
    .split('.')
    .reduce<Node | undefined>((at, key) => at?.properties?.[key], options)
  if (found === undefined) throw new Error(`No setting ${path}`)
  const walk = (node: Node, before: string): Setting[] =>
    Object.entries(node.properties ?? {}).flatMap(([key, one]) => {
      const name = `${before}${key}`
      if (one.properties !== undefined) return walk(one, `${name}.`)
      return [{ name, values: valuesOf(one), default: 'default' in one ? code(one.default) : '' }]
    })
  const inner = found.items ?? found
  if (inner.properties === undefined) {
    const { default: own } = found
    // A long list is shown on the page.
    const told = Array.isArray(own) ? `${own.length} colors` : code(own)
    return [{ name: path, values: valuesOf(found), default: told }]
  }
  return walk(inner, '')
}
