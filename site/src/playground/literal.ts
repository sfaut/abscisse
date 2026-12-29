/**
 * Reads the values of a script without running it: objects, lists, texts, numbers, and the names
 * they are given to. What is pasted in the playground, or comes in a link, is never code.
 */

/**
 * A text that cannot be read, and the line where it stops.
 */
export class ReadError extends Error {}

/**
 * A value read.
 */
export interface Literal {
  value: unknown

  /**
   * Where each item of the list starts and ends in the text, when the value is a list.
   */
  items: [from: number, to: number][]
}

type Token = { type: 'name' | 'number' | 'text' | 'sign' | 'end'; text: string; at: number }

const TOKEN =
  /(?<blank>\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<name>[A-Za-z_$][\w$]*)|(?<number>[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)|(?<text>'(?:[^'\\\n]|\\[\s\S])*'|"(?:[^"\\\n]|\\[\s\S])*"|`(?:[^`\\]|\\[\s\S])*`)|(?<sign>[[\]{}:,;=])/y

const ESCAPES: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v' }
const WORDS: Record<string, unknown> = { true: true, false: false, null: null, undefined }

/**
 * The text between two quotes.
 *
 * @param quoted Text with its quotes.
 */
function unquote(quoted: string): string {
  return quoted
    .slice(1, -1)
    .replace(
      /\\(?:u([\da-fA-F]{4})|x([\da-fA-F]{2})|(\r?\n)|([\s\S]))/g,
      (_, long?: string, short?: string, line?: string, one?: string) => {
        const code = long ?? short
        if (code !== undefined) return String.fromCharCode(parseInt(code, 16))
        return line === undefined ? (ESCAPES[one!] ?? one!) : ''
      },
    )
}

/**
 * Cuts a script in tokens, its blanks and its comments left out.
 *
 * @param text Script.
 */
function tokensOf(text: string): Token[] {
  const tokens: Token[] = []
  TOKEN.lastIndex = 0
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex
    const { groups } = TOKEN.exec(text) ?? {}
    if (groups === undefined) throw errorAt(text, at, `"${text[at]}" is not expected`)
    for (const type of ['name', 'number', 'text', 'sign'] as const)
      if (groups[type] !== undefined) tokens.push({ type, text: groups[type], at })
  }
  return [...tokens, { type: 'end', text: 'the end', at: text.length }]
}

const errorAt = (text: string, at: number, what: string) =>
  new ReadError(`Line ${text.slice(0, at).split('\n').length}: ${what}`)

/**
 * Reads what a script gives to its names. The imports and the call that draws are left out: a
 * whole example of the documentation can be pasted. A value without a name has an empty one.
 *
 * @param text Script.
 */
export function readScript(text: string): Map<string, Literal> {
  // Blanks take the place of what is left out, so that the places in the text stay the same.
  const own = text
    .replace(/^[ \t]*import\b.*$/gm, (line) => ' '.repeat(line.length))
    .replace(/^[ \t]*(?:const\s+\w+\s*=\s*)?createChart\([\s\S]*$/m, '')
  const tokens = tokensOf(own)
  let next = 0
  const peek = () => tokens[next]!
  const isSign = (sign: string) => peek().type === 'sign' && peek().text === sign
  const refuse = (what: string) => errorAt(own, peek().at, `${what}, found ${peek().text}`)

  function take(sign: string): void {
    if (!isSign(sign)) throw refuse(`"${sign}" is expected`)
    next += 1
  }

  /**
   * Reads what stands between two signs, with a comma between two items.
   *
   * @param close Sign at the end.
   * @param item Reads an item.
   */
  function takeAll(close: string, item: () => void): void {
    next += 1
    while (!isSign(close)) {
      item()
      if (isSign(close)) break
      if (!isSign(',')) throw refuse(`"," or "${close}" is expected`)
      next += 1
    }
    take(close)
  }

  function value(items: Literal['items'] = []): unknown {
    const token = peek()
    if (isSign('[')) {
      const list: unknown[] = []
      takeAll(']', () => {
        const from = peek().at
        list.push(value())
        const last = tokens[next - 1]!
        items.push([from, last.at + last.text.length])
      })
      return list
    }
    if (isSign('{')) {
      const entries: [string, unknown][] = []
      takeAll('}', () => {
        const { type, text: key } = peek()
        if (type === 'sign' || type === 'end') throw refuse('a name is expected')
        next += 1
        take(':')
        entries.push([type === 'text' ? unquote(key) : key, value()])
      })
      return Object.fromEntries(entries)
    }
    if (token.type === 'text') {
      if (token.text.startsWith('`') && token.text.includes('${'))
        throw refuse('a text without computation is expected')
      next += 1
      return unquote(token.text)
    }
    if (token.type === 'number') {
      next += 1
      return Number(token.text)
    }
    if (token.type === 'name' && token.text in WORDS) {
      next += 1
      return WORDS[token.text]
    }
    throw refuse('a value is expected')
  }

  const found = new Map<string, Literal>()
  while (peek().type !== 'end') {
    let name = ''
    if (peek().text === 'export') next += 1
    if (['const', 'let', 'var'].includes(peek().text)) {
      next += 1
      if (peek().type !== 'name') throw refuse('a name is expected')
      name = peek().text
      next += 1
      take('=')
    }
    const items: Literal['items'] = []
    found.set(name, { value: value(items), items })
    if (isSign(';')) next += 1
  }
  return found
}
