/**
 * The settings of a chart as controls, made from `schema.json`: a setting added to the library has
 * its control here with it. A control writes one place of the chart; what stands at its default is
 * not written.
 */
import { colorsOf, KNOWN_PALETTES } from '../../../src/palette.ts'
import { ASIDE, DRAWN, type Kind, SHARED } from '../schema/kinds.ts'
import { type Node, nodeAt, resolved } from '../schema/settings.ts'

/**
 * Settings of the pages shared by the charts, in the order of the documentation.
 */
export const SHARED_PATHS: Record<Exclude<keyof typeof SHARED, 'texts'>, string[]> = {
  titles: ['title', 'subtitle', 'legend'],
  axes: ['axes.x', 'axes.y', 'references'],
  values: ['valueLabels'],
  tooltip: ['tooltip', 'guides.x', 'guides.y'],
  colors: ['colors', 'colorsByName'],
  size: ['size', 'interactive', 'edges', 'crowdedAbove'],
}

const CUP = 'M3 5H18V8H19A3.5 3.5 0 0 1 19 15H17.6A7 7 0 0 1 13 19H8A5 5 0 0 1 3 14Z'
const LEAF =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22%3E%3Cpath fill=%22%232f7d4f%22 d=%22M21 3C9 3 3 9 3 16c0 2 1 4 1 4C7 13 12 10 16 9c-4 2-8 6-10 12 9 1 15-5 15-18Z%22/%3E%3C/svg%3E'

/**
 * What an object or an item starts with, by the names of the keys that it needs.
 */
const STARTS: Record<string, unknown> = {
  'width height': { width: 320, height: 240 },
  path: { path: CUP, viewBox: [0, 0, 24, 24] },
  image: { image: LEAF },
  'every unit': { every: 2, unit: 'month' },
  'axis at': { axis: 'y', at: 50, label: 'Goal' },
  'from to color': { from: 0, to: 50, color: '#7ab33f', label: 'Calm' },
  at: { at: 75, label: 'Limit' },
}

/** How the choice of an object is called beside plain values. */
const OBJECTS: Record<string, string> = {
  'width height': 'fixed',
  path: 'a path',
  image: 'an image',
  'every unit': 'every…',
}

const needs = ({ required = [] }: Node) => required.join(' ')

/** The computations of rows and columns. */
const COMPUTES = ['sum', 'avg', 'count', 'min', 'max']

type Path = (string | number)[]

/** Settings of a column that go with what it is made of. */
const GROUPINGS: Record<string, 'number' | 'date'> = {
  period: 'date',
  part: 'date',
  extent: 'date',
  bins: 'number',
}

/**
 * What the controls read and write.
 */
export interface Host {
  get(path: Path): unknown

  /**
   * Writes a value, or takes it away.
   *
   * @param path Place in the chart.
   * @param value Value; `undefined` leaves the setting at its default.
   * @param isOther Other controls are needed: they are made again.
   */
  set(path: Path, value: unknown, isOther?: boolean): void

  /** Names of the columns of the data. */
  columns: string[]

  /**
   * What a column is made of.
   *
   * @param column Name of the column.
   */
  typeOf(column: string): 'number' | 'date' | 'text'

  /** Names that have a color in the chart drawn. */
  names: string[]
}

type Children = (Element | string | false | undefined)[]

/**
 * Makes an element.
 *
 * @param tag Name.
 * @param attributes Attributes; an empty text for those that are only there.
 * @param children What it holds.
 */
function make<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  attributes: Record<string, string | false | undefined> = {},
  ...children: Children
): HTMLElementTagNameMap[Tag] {
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes))
    if (typeof value === 'string') element.setAttribute(name, value)
  element.append(...children.flatMap((child) => child || []))
  return element
}

const idOf = (path: Path, end = '') => `set-${path.join('-')}${end}`

const button = (id: string, text: string, label: string, click: () => void) => {
  const element = make('button', { type: 'button', id, 'aria-label': label }, text)
  element.addEventListener('click', click)
  return element
}

/**
 * A setting: its name, and what changes it.
 *
 * @param path Place in the chart.
 * @param widgets Controls.
 * @param name Name shown, that of the setting by default.
 */
function row(path: Path, widgets: Children, name = String(path.at(-1))): HTMLElement {
  const label = make('span', { class: 'name', id: idOf(path, '-name') }, name)
  const group = { class: 'widgets', role: 'group', 'aria-labelledby': label.id }
  return make(
    'div',
    { class: 'setting', 'data-path': path.join('.') },
    label,
    make('div', group, ...widgets),
  )
}

/**
 * A choice between a few values: side by side when they are short, else in a list.
 *
 * @param path Place in the chart.
 * @param options Texts of the values, by their key.
 * @param chosen Key of the value in place.
 * @param choose Receives the key chosen.
 */
function choice(
  path: Path,
  options: [key: string, text: string][],
  chosen: string,
  choose: (key: string) => void,
): HTMLElement {
  const id = idOf(path)
  const labelled = { 'aria-labelledby': `${id}-name` }
  if (options.length <= 4 && options.map(([, text]) => text).join('').length <= 24) {
    const radios = options.map(([key, text], index) => {
      const own = { type: 'radio', name: id, id: `${id}-${index}`, checked: key === chosen && '' }
      const radio = make('input', own)
      radio.addEventListener('change', () => choose(key))
      return make('label', {}, radio, make('span', {}, text))
    })
    return make('div', { class: 'pick' }, ...radios)
  }
  const list = make(
    'select',
    { id, ...labelled },
    ...options.map(([key, text]) =>
      make('option', { value: key, selected: key === chosen && '' }, text),
    ),
  )
  list.addEventListener('change', () => choose(list.value))
  return list
}

/**
 * A field to write in.
 *
 * @param path Place in the chart.
 * @param attributes Its attributes.
 * @param change Receives its text at each change.
 */
function input(
  path: Path,
  attributes: Record<string, string | false | undefined>,
  change: (text: string) => void,
): HTMLInputElement {
  const id = idOf(path)
  const element = make('input', { id, 'aria-labelledby': `${id}-name`, ...attributes })
  element.addEventListener('input', () => change(element.value))
  return element
}

/**
 * A number, with a slider when it has two bounds.
 */
function numberControl(path: Path, node: Node, placeholder: string, host: Host): Element[] {
  const { minimum: min, maximum: max, type } = node
  const value = host.get(path)
  const step = type !== 'integer' && max !== undefined && max <= 1 ? 0.05 : 1
  const bounds = { min: min?.toString(), max: max?.toString(), step: String(step) }
  const shown = typeof value === 'number' ? String(value) : ''
  const set = (text: string) => host.set(path, text === '' ? undefined : Number(text))
  const field = input(path, { type: 'number', ...bounds, placeholder, value: shown }, (text) => {
    set(text)
    if (slider) slider.value = text || placeholder
  })
  const isBounded = min !== undefined && max !== undefined && max <= 360
  const slider =
    isBounded &&
    input(
      path,
      { type: 'range', ...bounds, id: idOf(path, '-slider'), value: shown || placeholder },
      (text) => {
        field.value = text
        set(text)
      },
    )
  return slider ? [slider, field] : [field]
}

/**
 * A color: its text, that a variable of the page can be, and the palette of the system.
 */
function colorControl(path: Path, placeholder: string, host: Host): Element[] {
  const value = host.get(path)
  const text = typeof value === 'string' ? value : ''
  const isPlain = (own: string) => /^#[\da-f]{6}$/i.test(own)
  const field = input(path, { value: text, placeholder, spellcheck: 'false' }, (own) => {
    host.set(path, own || undefined)
    if (isPlain(own)) swatch.value = own
  })
  const swatch = input(
    path,
    { type: 'color', id: idOf(path, '-swatch'), value: isPlain(text) ? text : '#808080' },
    (own) => {
      field.value = own
      host.set(path, own)
    },
  )
  return [swatch, field]
}

const isColor = ({ pattern = '' }: Node) => pattern.includes('#')

/**
 * The control of a setting, from what the schema says of it.
 *
 * @param path Place in the chart.
 * @param given What the schema says.
 * @param host What it writes.
 */
export function control(path: Path, given: Node, host: Host): HTMLElement {
  const node = resolved(given)
  const name = String(path.at(-1))
  const value = host.get(path)
  const fallback = 'default' in node ? node.default : undefined

  if (name === 'field' || name === 'compute') {
    const known = name === 'field' ? host.columns : COMPUTES
    const own = typeof value === 'string' ? value : ''
    const all = [...new Set(known.includes(own) || own === '' ? known : [own, ...known])]
    const none: [string, string][] = name === 'compute' ? [['', 'as it is']] : []
    const options = [...none, ...all.map((one): [string, string] => [one, one])]
    return row(path, [
      choice(path, options, own, (key) => host.set(path, key || undefined, name === 'field')),
    ])
  }
  if (node.type === 'array') return listControl(path, node, host)
  if (node.additionalProperties) {
    const colors = host.names.map((one) => {
      const own = [...path, one]
      return row(own, colorControl(own, 'auto', host))
    })
    return nested(path, colors)
  }
  if (node.properties !== undefined) {
    const { field = '', type } = (value ?? {}) as Record<string, string | undefined>
    const own = type ?? host.typeOf(field)
    // What a column cannot take is left out, unless it is there to be taken away.
    const isShown = (key: string) =>
      !('field' in node.properties!) ||
      !(key in GROUPINGS) ||
      (GROUPINGS[key] === own && (key !== 'bins' || name === 'x')) ||
      host.get([...path, key]) !== undefined
    const keys = Object.entries(node.properties).filter(([key]) => isShown(key))
    return nested(
      path,
      keys.map(([key, one]) => control([...path, key], one, host)),
    )
  }

  const variants = (node.anyOf ?? [node]).map(resolved)
  const values = variants.flatMap((one): unknown[] =>
    one.type === 'boolean' ? [true, false] : (one.enum ?? []),
  )
  const objects = variants.filter((one) => one.type === 'object')
  const number = variants.find((one) => one.type === 'number' || one.type === 'integer')
  const text = variants.find((one) => one.type === 'string')
  const placeholder = fallback === undefined ? '' : String(fallback)

  if (number !== undefined && text === undefined) {
    // A word beside a number is what the field says when it is empty.
    return row(path, numberControl(path, number, placeholder, host))
  }
  if (text !== undefined && values.length === 0) {
    if (isColor(text)) return row(path, colorControl(path, placeholder, host))
    const write = (own: string) => {
      const isNumber = number !== undefined && own.trim() !== '' && Number.isFinite(Number(own))
      host.set(path, own === '' ? undefined : isNumber ? Number(own) : own)
    }
    return row(path, [input(path, { value: String(value ?? ''), placeholder }, write)])
  }

  const isObject = typeof value === 'object' && value !== null
  const current = objects.find(
    (one) => isObject && (one.required ?? []).every((key) => key in value),
  )
  const none: [string, string][] = fallback === undefined ? [['', '–']] : []
  const options: [string, string][] = [
    ...none,
    ...values.map((one): [string, string] => [JSON.stringify(one), String(one)]),
    ...objects.map((one): [string, string] => [needs(one), OBJECTS[needs(one)] ?? needs(one)]),
  ]
  const chosen = current
    ? needs(current)
    : value === undefined && fallback === undefined
      ? ''
      : JSON.stringify(value ?? fallback)
  const choose = (key: string) => {
    const object = objects.find((one) => needs(one) === key)
    const next: unknown = object ? structuredClone(STARTS[key]) : key && JSON.parse(key)
    const isDefault = key === '' || next === fallback
    host.set(
      path,
      isDefault ? undefined : next,
      object !== undefined || isObject || name === 'type',
    )
  }
  const line = row(path, [choice(path, options, chosen, choose)])
  if (current?.properties === undefined) return line
  const inner = Object.entries(current.properties).map(([key, one]) =>
    control([...path, key], one, host),
  )
  return make('div', { class: 'own' }, line, make('div', { class: 'inside' }, ...inner))
}

/**
 * Settings under a name.
 */
const nested = (path: Path, inside: Element[], ...more: Children) =>
  make(
    'fieldset',
    { 'data-path': path.join('.') },
    // The two axes are named alike in the axes and in the guides.
    make(
      'legend',
      {},
      path[0] === 'options' && path.length === 3 ? path.slice(1).join('.') : String(path.at(-1)),
    ),
    ...inside,
    ...more,
  )

/**
 * The control of a list.
 *
 * @param path Place in the chart.
 * @param node What the schema says.
 * @param host What it writes.
 */
function listControl(path: Path, node: Node, host: Host): HTMLElement {
  const items = resolved(node.items ?? {})
  const fallback = (node.default ?? []) as unknown[]
  const list = (host.get(path) ?? fallback) as unknown[]
  const replace = (next: unknown[], isOther = true) =>
    host.set(path, JSON.stringify(next) === JSON.stringify(fallback) ? undefined : next, isOther)
  const without = (index: number) => list.filter((_, at) => at !== index)
  const name = String(path.at(-1))

  if (items.enum !== undefined) {
    // The values chosen last come last.
    const boxes = items.enum.map((one, index) => {
      const own = {
        type: 'checkbox',
        id: idOf(path, `-${index}`),
        checked: list.includes(one) && '',
      }
      const box = make('input', own)
      box.addEventListener('change', () =>
        replace(box.checked ? [...list, one] : without(list.indexOf(one))),
      )
      return make('label', {}, box, make('span', {}, String(one)))
    })
    return row(path, [make('div', { class: 'pick' }, ...boxes)])
  }
  if (items.type === 'number') {
    const write = (text: string) =>
      replace(
        text
          .split(/[\s,]+/)
          .filter(Boolean)
          .map(Number),
        false,
      )
    return row(path, [input(path, { value: list.join(', ') }, write)])
  }
  if (items.type === 'string' && isColor(items)) {
    const palettes: [string, string][] = [
      ['', 'Abscisse'],
      ...KNOWN_PALETTES.map(({ id, name: title }): [string, string] => [id, title]),
    ]
    const known = KNOWN_PALETTES.find(({ colors }) => String(colorsOf(colors)) === String(list))
    const isOwn = known === undefined && host.get(path) !== undefined
    const options = isOwn ? [...palettes, ['own', 'its own'] as [string, string]] : palettes
    const pick = choice([...path, 'palette'], options, isOwn ? 'own' : (known?.id ?? ''), (key) => {
      const palette = KNOWN_PALETTES.find(({ id }) => id === key)
      if (key !== 'own') replace(palette ? colorsOf(palette.colors) : fallback)
    })
    const swatches = list.map((color, index) => {
      const own = input(
        [...path, index],
        { type: 'color', value: String(color), 'aria-label': `Color ${index + 1}` },
        (next) => replace(((host.get(path) as unknown[]) ?? list).with(index, next), false),
      )
      own.removeAttribute('aria-labelledby')
      return own
    })
    const line = row([...path, 'palette'], [pick], 'palette')
    return nested(path, [line, make('div', { class: 'swatches' }, ...swatches)])
  }
  if (items.type === 'string') {
    // The names of the chart, each one brought before the one above it.
    const own = [...list.map(String), ...host.names.filter((one) => !list.includes(one))]
    const lines = own.map((one, index) =>
      make(
        'li',
        {},
        one,
        index > 0 &&
          button(idOf(path, `-${index}`), '↑', `${one} first`, () =>
            replace(own.with(index, own[index - 1]!).with(index - 1, one)),
          ),
      ),
    )
    return nested(path, [make('ol', {}, ...lines)])
  }
  const isColumn = items.properties?.field !== undefined
  const added = isColumn ? { field: host.columns[0] ?? '' } : structuredClone(STARTS[needs(items)])
  const blocks = list.map((_, index) =>
    make(
      'div',
      { class: 'item' },
      ...Object.entries(items.properties ?? {})
        .filter(([key]) => {
          const { field } = (host.get([...path, index]) ?? {}) as { field?: string }
          const isThere = host.get([...path, index, key]) !== undefined
          return (
            field === undefined ||
            !(key in GROUPINGS) ||
            isThere ||
            (key !== 'bins' && host.typeOf(field) === 'date')
          )
        })
        .map(([key, one]) => control([...path, index, key], one, host)),
      (name !== 'y' || list.length > 1) &&
        button(idOf(path, `-remove-${index}`), 'Remove', `Remove ${name} ${index + 1}`, () =>
          replace(without(index)),
        ),
    ),
  )
  const add = button(idOf(path, '-add'), 'Add', `Add to ${name}`, () => replace([...list, added]))
  // A chart of one measure has no second one.
  const isAlone =
    name === 'y' && list.length >= 1 && !takesMeasures(host.get(['spec', 'kind']) as Kind)
  return nested(path, blocks, !isAlone && add)
}

/** Whether a kind draws several measures. */
export const takesMeasures = (kind: Kind) => DRAWN[kind].y![0].startsWith('a list of columns')

/**
 * A group of settings that opens and closes, and stays as the reader left it.
 */
function group(title: string, inside: Element[], opened: Set<string>): HTMLElement {
  const details = make(
    'details',
    { open: opened.has(title) && '' },
    make('summary', {}, title),
    make('div', { class: 'settings' }, ...inside),
  )
  details.addEventListener('toggle', () => {
    if (details.open) opened.add(title)
    else opened.delete(title)
  })
  return details
}

/**
 * The control of a column: the one that is left out can be asked, and the reverse.
 */
function column(name: 'x' | 'series', isNeeded: boolean, host: Host): HTMLElement {
  const path = ['spec', name]
  const node = nodeAt(path.join('.'))
  const isThere = host.get(path) !== undefined
  if (!isThere) {
    const add = () => host.set(path, { field: host.columns[0] ?? '' }, true)
    return nested(path, [], button(idOf(path, '-add'), 'Add', `Add ${name}`, add))
  }
  const own = control(path, node, host)
  const remove = () => host.set(path, undefined, true)
  if (!isNeeded) own.append(button(idOf(path, '-remove'), 'Remove', `Remove ${name}`, remove))
  return own
}

/**
 * Every control of a chart: what it draws, its own look, then what all the charts share, without
 * what has no effect on it.
 *
 * @param host What they write.
 * @param opened Titles of the groups that are open.
 */
export function controls(host: Host, opened: Set<string>): HTMLElement[] {
  const kind = host.get(['spec', 'kind']) as Kind
  const taken = DRAWN[kind] as Record<string, [string, string]>
  const drawn = Object.keys(taken).map((key) => {
    if (key === 'x' || key === 'series') return column(key, taken[key]![1] === 'required', host)
    return control(['spec', key], nodeAt(`spec.${key}`), host)
  })
  const kinds = Object.keys(DRAWN).map((one): [string, string] => [one, one])
  const first = row(
    ['spec', 'kind'],
    [choice(['spec', 'kind'], kinds, kind, (key) => host.set(['spec', 'kind'], key, true))],
  )
  const options = (path: string) =>
    control(['options', ...path.split('.')], nodeAt(`options.${path}`), host)
  const look = Object.keys(nodeAt(`options.${kind}`).properties!).map((key) =>
    options(`${kind}.${key}`),
  )
  const shared = Object.entries(SHARED_PATHS)
    .filter(([page]) => !ASIDE[kind].includes(page as keyof typeof SHARED))
    .map(([page, paths]) => {
      const title = SHARED[page as keyof typeof SHARED]
      return group(title[0]!.toUpperCase() + title.slice(1), paths.map(options), opened)
    })
  return [
    first,
    group('What is drawn', drawn, opened),
    group(`Look of the ${kind}`, look, opened),
    ...shared,
  ]
}
