/**
 * The data as the reader writes them: a table pasted from a file or from a spreadsheet, or the
 * objects of a script. A quoted number is a text, as in `"2026"`: everything else follows its look.
 */
import type { Columns, Rows, Value } from 'abscisse'

import { ReadError, readScript } from './literal.ts'

/**
 * Data read, and where they come from.
 */
export interface Written {
  data: Rows | Columns

  /**
   * What the text was read as.
   */
  format: string

  /**
   * Where each row starts and ends in the text; none for columns.
   */
  places: [from: number, to: number][]
}

const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][-+]?\d+)?$/
const SEPARATORS = { '\t': 'tabs', ';': 'semicolons', ',': 'commas' }

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Reads the text of the data.
 *
 * @param text Text.
 */
export function readData(text: string): Written {
  if (text.trim() === '') throw new ReadError('There is no row yet')
  if (!/^\s*(?:[[{]|\/[/*]|(?:export\s+)?(?:const|let|var|import)\b)/.test(text)) {
    return readTable(text)
  }
  const found = readScript(text)
  const { value, items } = found.get('data') ?? found.values().next().value!
  if (Array.isArray(value) && value.every(isObject)) {
    return { data: value as Rows, format: 'objects', places: items }
  }
  if (isObject(value) && Object.values(value).every(Array.isArray)) {
    return { data: value as Columns, format: 'columns', places: [] }
  }
  throw new ReadError('A list of objects, or an object of lists, is expected')
}

interface Cell {
  text: string
  isQuoted: boolean
}

/**
 * Reads a table whose first line names the columns.
 *
 * @param text Text of the table.
 */
function readTable(text: string): Written {
  const [head = ''] = text.trimStart().split('\n')
  const bare = head.replace(/"[^"]*"/g, '')
  const separator = (['\t', ';', ','] as const).find((sign) => bare.includes(sign)) ?? ','
  const lines: { cells: Cell[]; place: [number, number] }[] = []
  const cell = new RegExp(`"((?:[^"]|"")*)"|([^${separator}\\r\\n]*)`, 'y')
  let at = 0
  while (at < text.length) {
    const from = at
    const cells: Cell[] = []
    for (;;) {
      cell.lastIndex = at
      const [all, quoted, plain = ''] = cell.exec(text)!
      if (plain.startsWith('"')) {
        const line = text.slice(0, at).split('\n').length
        throw new ReadError(`Line ${line}: a quote is opened, and never closed`)
      }
      cells.push({
        text: quoted?.replaceAll('""', '"') ?? plain.trim(),
        isQuoted: quoted !== undefined,
      })
      at += all.length
      if (text[at] !== separator) break
      at += 1
    }
    const end = at
    if (at < text.length && text[at] !== '\r' && text[at] !== '\n') {
      const line = text.slice(0, at).split('\n').length
      throw new ReadError(`Line ${line}: a quote closes before the end of its cell`)
    }
    if (text[at] === '\r') at += 1
    if (text[at] === '\n') at += 1
    const isBlank = cells.length === 1 && cells[0]!.text === '' && !cells[0]!.isQuoted
    if (!isBlank) lines.push({ cells, place: [from, end] })
  }
  const [names, ...rows] = lines
  const columns = names!.cells.map(({ text: name }) => name)
  const twice = columns.find((name, index) => columns.indexOf(name) !== index)
  if (twice !== undefined) throw new ReadError(`Two columns are named "${twice}"`)
  const long = rows.findIndex(({ cells }) => cells.length > columns.length)
  if (long >= 0) throw new ReadError(`Row ${long + 1} has more cells than there are columns`)
  // A column is made of numbers when every cell looks like one.
  const isNumber = columns.map((_, index) =>
    rows.every(({ cells }) => {
      const { text: own = '', isQuoted = false } = cells[index] ?? {}
      return !isQuoted && (own === '' || NUMBER.test(own))
    }),
  )
  const valueOf = ({ text: own, isQuoted }: Cell, index: number): Value => {
    if (own === '' && !isQuoted) return null
    return isNumber[index] ? Number(own) : own
  }
  return {
    data: rows.map(({ cells }) =>
      Object.fromEntries(
        columns.map((name, index) => {
          const own = cells[index]
          return [name, own === undefined ? null : valueOf(own, index)]
        }),
      ),
    ),
    format: `a table, with ${SEPARATORS[separator]}`,
    places: rows.map(({ place }) => place),
  }
}

/**
 * The names of the columns.
 *
 * @param data Data.
 */
export const columnsOf = (data: Rows | Columns): string[] =>
  Array.isArray(data) ? [...new Set(data.flatMap(Object.keys))] : Object.keys(data)

/**
 * The data as rows.
 *
 * @param data Data.
 */
export function rowsOf(data: Rows | Columns): Rows {
  if (Array.isArray(data)) return data
  const names = Object.keys(data)
  return (data[names[0] ?? ''] ?? []).map((_, row) =>
    Object.fromEntries(names.map((name) => [name, data[name]![row] ?? null])),
  )
}

/**
 * Writes the data as a table that `readData` reads back.
 *
 * @param data Data.
 */
export function writeData(data: Rows | Columns): string {
  const names = columnsOf(data)
  const rows = rowsOf(data)
  const quote = (text: string) => `"${text.replaceAll('"', '""')}"`
  const isRisky = (text: string) => text === '' || text !== text.trim() || /[",;\t\r\n]/.test(text)
  const isText = names.map((name) => rows.some((row) => typeof row[name] === 'string'))
  const write = (value: unknown, column: number) => {
    if (value === null || value === undefined) return ''
    const text = String(value)
    return isRisky(text) || (isText[column] && NUMBER.test(text)) ? quote(text) : text
  }
  const lines = rows.map((row) => names.map((name, column) => write(row[name], column)).join(','))
  return [names.map((name) => (isRisky(name) ? quote(name) : name)).join(','), ...lines].join('\n')
}

/**
 * What a column is made of, from its first value that is not missing.
 *
 * @param data Data.
 * @param name Name of the column.
 */
export function typeOf(data: Rows | Columns, name: string): 'number' | 'date' | 'text' {
  const value: unknown = rowsOf(data).find((row) => (row[name] ?? null) !== null)?.[name]
  if (typeof value === 'number') return 'number'
  return /^\d{4}-\d\d/.test(String(value)) ? 'date' : 'text'
}
