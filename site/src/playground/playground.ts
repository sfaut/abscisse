/**
 * The playground: a chart, and three ways to change it that follow one another: its settings, its
 * data and its code. Nothing written there is run, and nothing leaves the page.
 */
import {
  type ChartInput,
  checkChart,
  completeOptions,
  createChart,
  dataSource,
  type Dimension,
  type Picked,
} from 'abscisse'

import { questionOf, withBins } from '../../../src/data/question.ts'
import { completeSpec } from '../../../src/settings/spec.ts'
import { write } from '../choices/choice.ts'
import { DRAWN, type Kind } from '../schema/kinds.ts'
import { columnsOf, readData, rowsOf, typeOf, writeData, type Written } from './data.ts'
import { DATASETS } from './datasets.ts'
import { controls, type Host, takesMeasures } from './form.ts'
import { LONGEST, readLink, type Sheet, writeLink } from './link.ts'
import { readScript } from './literal.ts'

type Tree = Record<string, unknown>

/**
 * Writes the description and the options of a chart, as the documentation does.
 *
 * @param sheet Chart.
 */
export function writeCode({ spec, options }: Pick<Sheet, 'spec' | 'options'>): string {
  const isPlain = Object.keys(options).length === 0
  return `const spec = ${write(spec, 60)}${isPlain ? '' : `\n\nconst options = ${write(options, 60)}`}\n`
}

/**
 * Writes the whole script of a chart, with its data.
 *
 * @param sheet Chart.
 * @param from Where the library comes from.
 */
export function writeScript(sheet: Sheet, from = 'abscisse'): string {
  const given = Object.keys(sheet.options).length === 0 ? 'data, spec' : 'data, spec, options'
  return `import { createChart } from '${from}'

const data = ${write(sheet.data, 100)}

${writeCode(sheet)}
createChart(document.getElementById('chart'), { ${given} })
`
}

/**
 * Writes a page that draws a chart, to open as it is.
 *
 * @param sheet Chart.
 */
export function writePage(sheet: Sheet): string {
  // A text of the data cannot close the script.
  const script = writeScript(sheet, 'https://unpkg.com/abscisse').replaceAll('</', '<\\/')
  return `<!doctype html>
<meta charset="utf-8" />
<title>Chart</title>

<div id="chart" style="height: 20rem"></div>

<script type="module">
${script.trimEnd().replace(/^(?=.)/gm, '  ')}
</script>
`
}

/**
 * Changes a place in an object, and takes away what becomes empty.
 *
 * @param tree Object, left as it is.
 * @param path Place.
 * @param value Value; `undefined` takes the place away.
 */
export function change(tree: unknown, path: (string | number)[], value: unknown): unknown {
  const [key, ...rest] = path
  if (key === undefined) return value
  if (Array.isArray(tree)) {
    return tree.with(Number(key), change(tree[Number(key)], rest, value) ?? {})
  }
  const own = (typeof tree === 'object' && tree !== null ? tree : {}) as Tree
  const next = change(own[key], rest, value)
  const isEmpty =
    next === undefined ||
    (rest.length > 0 && typeof next === 'object' && next !== null && Object.keys(next).length === 0)
  const others = Object.entries(own).filter(([one]) => one !== String(key))
  if (isEmpty) return Object.fromEntries(others)
  // A key that is there keeps its place.
  return { ...own, [key]: next }
}

/**
 * Changes a place in a chart, whose description and options stay, even empty.
 *
 * @param sheet Chart.
 * @param path Place.
 * @param value Value; `undefined` takes the place away.
 */
export const changeSheet = (sheet: Sheet, path: (string | number)[], value: unknown): Sheet => ({
  ...sheet,
  options: {},
  ...(change(sheet, path, value) as Partial<Sheet>),
})

/**
 * Gives a chart another kind: the columns stay, and what the kind does not take goes away.
 *
 * @param sheet Chart.
 * @param kind Kind.
 */
export function changeKind({ data, spec, options }: Sheet, kind: Kind): Sheet {
  const kept = Object.entries({ ...spec, kind }).filter(
    ([key]) => key === 'kind' || key in DRAWN[kind],
  )
  const next = Object.fromEntries(kept) as unknown as ChartInput['spec']
  if (!takesMeasures(kind)) next.y = next.y.slice(0, 1)
  const looks = Object.entries(options).filter(([key]) => key === kind || !(key in DRAWN))
  return { data, spec: next, options: Object.fromEntries(looks) }
}

/**
 * A first chart of data that nobody described: the first column of numbers, by the first other one.
 *
 * @param data Data.
 */
export function guess(data: Sheet['data']): ChartInput['spec'] {
  const rows = rowsOf(data)
  const columns = columnsOf(data)
  const isNumber = (name: string) =>
    rows.some((row) => typeof row[name] === 'number') &&
    rows.every((row) => row[name] === null || typeof row[name] === 'number')
  const y = columns.find(isNumber)
  const x = columns.find((name) => !isNumber(name)) ?? columns.find((name) => name !== y)
  const isOnce = new Set(rows.map((row) => row[x!] as unknown)).size === rows.length
  const measure = y ?? columns[0] ?? ''
  const compute = y === undefined ? { compute: 'count' } : isOnce ? {} : { compute: 'sum' }
  return { kind: 'bar', ...(x ? { x: { field: x } } : {}), y: [{ field: measure, ...compute }] }
}

/**
 * The rows behind a mark: the library groups them again, one by one, as it did for the chart.
 *
 * @param sheet Chart.
 * @param picked What was clicked.
 */
export async function rowsBehind(
  { data, spec, options }: Sheet,
  picked: Picked,
): Promise<number[]> {
  const ROW = '\u0000row'
  const drawn = withBins(completeSpec(spec), completeOptions(options))
  const rows = rowsOf(data).map((row, index) => ({ ...row, [ROW]: index }))
  const own = { field: ROW }
  const { bins, ...x }: Dimension = drawn.x ?? own
  // The first group alone has a place for what has no row: the rows come first, where nothing is
  // missing, except before bins, which can only be the first ones.
  const { groups } = questionOf(drawn)
  const query = {
    groups:
      bins === undefined
        ? [own, ...groups]
        : [{ ...x, bins: { ...bins, empty: 'omit' as const } }, ...groups.slice(1), own],
    measures: [{ field: ROW, compute: 'count' }],
  }
  const { columns } = await dataSource(rows).read(query, new AbortController().signal)
  const [places, values] =
    bins === undefined
      ? [columns[0]!, columns.slice(1, -1)]
      : [columns.at(-2)!, columns.slice(0, -2)]
  const isSame = (group: number, at: number, asked: unknown) => {
    const value = values[group]!.values[at] ?? null
    return value === asked || (value !== null && String(value) === String(asked))
  }
  const levels = drawn.levels ?? []
  const asked = [
    ...(drawn.x === undefined ? [] : [picked.x]),
    ...levels.map((_, index) => picked.levels?.[index]),
    ...(drawn.series === undefined ? [] : [picked.series]),
  ]
  // A node of a Sankey is at either end of its flows.
  const isNode = drawn.kind === 'sankey' && picked.series === undefined
  const isAsked = (at: number) =>
    isNode
      ? isSame(0, at, picked.x) || isSame(1, at, picked.x)
      : asked.every((one, group) => one === undefined || isSame(group, at, one))
  const found = places.values.filter((_, at) => isAsked(at))
  return [...new Set(found.map(Number))].toSorted((a, b) => a - b)
}

const count = (number: number, name: string) =>
  `${number.toLocaleString('en')} ${name}${number === 1 ? '' : 's'}`

/**
 * Brings the playground to life.
 *
 * @param root Its element.
 */
export async function start(root: HTMLElement): Promise<void> {
  const find = <Type extends HTMLElement>(id: string) => root.querySelector<Type>(`#${id}`)!
  const form = find<HTMLFormElement>('settings')
  const dataText = find<HTMLTextAreaElement>('data')
  const codeText = find<HTMLTextAreaElement>('code')
  const lit = find('lit')
  const dataset = find<HTMLSelectElement>('dataset')
  const startList = find<HTMLSelectElement>('start')
  const opened = new Set(['What is drawn'])

  let sheet: Sheet = { data: [], spec: { kind: 'bar', y: [] }, options: {} }
  let written: Written = { data: [], format: '', places: [] }
  let names: string[] = []
  let behind: number[] = []
  let turn = 0
  let isCut = false

  const chart = createChart(find('drawing'), {
    ...sheet,
    data: [{ a: 1 }],
    spec: guess([{ a: 1 }]),
  })

  const host: Host = {
    get: (path) => path.reduce<unknown>((at, key) => (at as Tree | undefined)?.[key], sheet),
    set(path, value, isOther = false) {
      const isKind = path.join('.') === 'spec.kind'
      sheet = isKind ? changeKind(sheet, value as Kind) : changeSheet(sheet, path, value)
      codeText.value = writeCode(sheet)
      if (isOther) showSettings()
      isCut = false
      show()
    },
    get columns() {
      return columnsOf(sheet.data)
    },
    typeOf: (column) => typeOf(sheet.data, column),
    get names() {
      return names
    },
  }

  /** Makes the controls again; the one that was used stays under the hand. */
  function showSettings(): void {
    const { id = '' } = form.contains(document.activeElement) ? document.activeElement! : {}
    form.replaceChildren(...controls(host, opened))
    if (id !== '') form.querySelector<HTMLElement>(`#${CSS.escape(id)}`)?.focus()
  }

  /**
   * Says what is wrong, or nothing.
   *
   * @param lines What to say, and the setting at fault.
   */
  function say(lines: { path?: string; text: string }[]): void {
    find('problems').replaceChildren(
      ...lines.map(({ path, text }) => {
        const line = document.createElement('p')
        if (path !== undefined) {
          const place = document.createElement('code')
          place.textContent = path
          line.append(place, ' ')
        }
        line.append(text)
        return line
      }),
    )
  }

  /** Checks the chart, draws it, and writes its link. */
  function show(): void {
    turn += 1
    const own = turn
    light([])
    // The changes of a same gesture are drawn once.
    setTimeout(() => void (own === turn && draw(own)), 30)
  }

  async function draw(own: number): Promise<void> {
    const problems = await checkChart(sheet)
    if (own !== turn) return
    say(problems)
    find('drawing').classList.toggle('late', problems.length > 0)
    if (problems.length === 0) chart.update(sheet)
    // A browser refuses an address that changes too often: it waits for the end of the gesture.
    await new Promise((resolve) => setTimeout(resolve, 300))
    if (own !== turn) return
    const link = await writeLink(sheet)
    if (own !== turn) return
    const isLong = link.length > LONGEST
    find<HTMLButtonElement>('copy-link').disabled = isLong
    find('link').textContent = isLong
      ? 'These data are too large for a link.'
      : isCut
        ? 'The link could not be read: it may have been cut. This is the first chart of the playground.'
        : 'The address of this page follows your changes. It holds the data: who has the link has them.'
    // Without its chart, an address would open another one.
    history.replaceState(null, '', isLong ? location.pathname : `#${link}`)
  }

  /**
   * Shows a chart whole, in every tab.
   *
   * @param next Chart.
   * @param text Its data, as they are written; none, as a table.
   */
  function open(next: Sheet, text = writeData(next.data)): void {
    sheet = structuredClone(next)
    dataText.value = text
    codeText.value = writeCode(sheet)
    tell(readData(text))
    showSettings()
    show()
  }

  /** Says what the data were read as. */
  function tell(next: Written): void {
    written = next
    const rows = count(rowsOf(next.data).length, 'row')
    find('read').textContent =
      `${rows}, ${count(columnsOf(next.data).length, 'column')}, read as ${next.format}.`
  }

  /**
   * Shows the rows behind a mark.
   *
   * @param rows Their places in the data.
   */
  function light(rows: number[]): void {
    behind = rows
    find('behind').hidden = rows.length === 0
    find('behind-count').textContent = `${count(rows.length, 'row')} behind this mark`
    const text = dataText.value
    const parts: (string | Element)[] = []
    let at = 0
    for (const row of rows) {
      const place = written.places[row]
      if (place === undefined) continue
      const mark = document.createElement('mark')
      mark.textContent = text.slice(...place)
      parts.push(text.slice(at, place[0]), mark)
      at = place[1]
    }
    lit.replaceChildren(...(parts.length === 0 ? [] : [...parts, `${text.slice(at)}\n`]))
  }

  /** Fills the list of the charts of a dataset. */
  function chooseDataset(id: string): void {
    dataset.value = id
    dataset.options[DATASETS.length]!.text = 'Your own'
    const own = DATASETS.find((one) => one.id === id)
    startList.replaceChildren(...(own?.starts ?? []).map(({ name }) => new Option(name)))
    startList.parentElement!.hidden = own === undefined
  }

  function openStart(): void {
    const own = DATASETS.find(({ id }) => id === dataset.value)!
    const { spec, options = {} } = own.starts[Math.max(0, startList.selectedIndex)]!
    open({ data: own.rows, spec, options })
  }

  const tab = (place: number) =>
    root.querySelectorAll<HTMLElement>('starlight-tabs [role="tab"]')[place]!

  dataset.addEventListener('change', () => {
    chooseDataset(dataset.value)
    if (dataset.value !== '') return openStart()
    tab(1).click()
    dataText.focus()
    dataText.select()
  })
  startList.addEventListener('change', openStart)
  form.addEventListener('submit', (event) => event.preventDefault())

  dataText.addEventListener('input', () => {
    chooseDataset('')
    try {
      const next = readData(dataText.value)
      const columns = columnsOf(next.data)
      tell(next)
      sheet = { ...sheet, data: next.data }
      // Other data: nothing of the description is left in them.
      const { x, y, series, levels = [] } = sheet.spec
      const asked = [x, series, ...levels, ...y].flatMap((one) => (one ? [one.field] : []))
      if (!asked.some((name) => columns.includes(name))) {
        sheet = { data: next.data, spec: guess(next.data), options: {} }
        codeText.value = writeCode(sheet)
      }
      showSettings()
      show()
    } catch (error) {
      light([])
      find('read').textContent = (error as Error).message
    }
  })

  codeText.addEventListener('input', () => {
    try {
      const found = readScript(codeText.value)
      const spec = found.get('spec')?.value ?? found.get('')?.value
      const options = found.get('options')?.value ?? {}
      if (typeof spec !== 'object' || spec === null) throw new Error('"spec" is expected')
      find('unread').textContent = ''
      const data = found.get('data')
      sheet = { data: sheet.data, spec, options } as Sheet
      if (data !== undefined) {
        const next = readData(write(data.value, 100))
        sheet.data = next.data
        dataText.value = writeData(next.data)
        chooseDataset('')
        tell(readData(dataText.value))
      }
      // A kind that does not exist has no control: the message says so.
      if (((spec as Tree).kind as string) in DRAWN && Array.isArray((spec as Tree).y))
        showSettings()
      show()
    } catch (error) {
      find('unread').textContent = (error as Error).message
    }
  })

  dataText.addEventListener('scroll', () => (lit.scrollTop = dataText.scrollTop))

  chart.on('state', (told) => {
    if (told.state !== 'drawn') return
    const next = told.series.map(({ name }) => name)
    if (String(next) === String(names)) return
    names = next
    // Never under a hand that writes.
    if (!form.contains(document.activeElement)) showSettings()
    else form.addEventListener('focusout', showLater, { once: true })
  })
  const showLater = () => setTimeout(() => !form.contains(document.activeElement) && showSettings())

  chart.on('pick', (picked) => void rowsBehind(sheet, picked).then(light, () => light([])))
  find('show-rows').addEventListener('click', () => {
    tab(1).click()
    const [first = 0] = behind
    // The lines above the first one give its place, whatever their wraps.
    const mark = lit.querySelector('mark')
    if (mark) dataText.scrollTop = Math.max(0, mark.offsetTop - 48)
    const [from = 0] = written.places[first] ?? []
    dataText.focus({ preventScroll: true })
    dataText.setSelectionRange(from, from)
    if (mark) dataText.scrollTop = Math.max(0, mark.offsetTop - 48)
  })

  /**
   * Says on a button that it has done its work.
   *
   * @param id Button.
   * @param work Work.
   * @param done What it says after it.
   */
  function on(id: string, done: string, work: () => void | Promise<void>): void {
    const own = find<HTMLButtonElement>(id)
    const text = own.textContent
    own.addEventListener('click', () => {
      void Promise.resolve()
        .then(work)
        .then(
          () => done,
          () => 'Not allowed here',
        )
        .then((told) => {
          own.textContent = told
          setTimeout(() => (own.textContent = text), 1600)
        })
    })
  }
  const copy = (text: string) => navigator.clipboard.writeText(text)
  on('copy-script', 'Copied', () => copy(writeScript(sheet)))
  on('copy-page', 'Copied', () => copy(writePage(sheet)))
  on('copy-link', 'Copied', () => copy(location.href))

  /** Hands a file over. */
  function save(address: string, name: string): void {
    const link = document.createElement('a')
    link.href = address
    link.download = name
    link.click()
  }
  /** The drawing at the size where it is seen, as an address. */
  function image(): { address: string; width: number; height: number } {
    const { clientWidth: width, clientHeight: height } = find('drawing')
    const svg = chart.toSvg({ width, height })
    return { address: `data:image/svg+xml,${encodeURIComponent(svg)}`, width, height }
  }
  on('save-svg', 'Saved', () => save(image().address, 'chart.svg'))
  on('save-png', 'Saved', async () => {
    const { address, width, height } = image()
    const picture = new Image()
    picture.src = address
    await picture.decode()
    const canvas = document.createElement('canvas')
    Object.assign(canvas, { width: 2 * width, height: 2 * height })
    const pen = canvas.getContext('2d')!
    pen.fillStyle = getComputedStyle(document.body).backgroundColor
    pen.fillRect(0, 0, canvas.width, canvas.height)
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
    save(canvas.toDataURL('image/png'), 'chart.png')
  })

  /** Opens the chart of the address, else the first one. */
  async function openAddress(): Promise<void> {
    const found = location.hash.length > 1 ? await readLink(location.hash.slice(1)) : null
    if (found !== null && found.spec.kind in DRAWN) {
      const same = DATASETS.find(({ rows }) => JSON.stringify(rows) === JSON.stringify(found.data))
      chooseDataset(same?.id ?? '')
      if (same === undefined) dataset.selectedOptions[0]!.text = 'From the link'
      startList.selectedIndex =
        same?.starts.findIndex(({ spec }) => JSON.stringify(spec) === JSON.stringify(found.spec)) ??
        -1
      return open(found)
    }
    isCut = location.hash.length > 1
    chooseDataset(DATASETS[0]!.id)
    openStart()
  }
  addEventListener('hashchange', () => void openAddress())
  await openAddress()
}
