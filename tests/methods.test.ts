/**
 * The page "Methods and events" of the site: its examples are run and used as a reader would, and
 * its tables hold what the charts tell.
 */

import { readFileSync } from 'node:fs'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as Vue from 'vue'
import { compileScript, parse } from 'vue/compiler-sfc'

import '../src/element'
import { type Chart, type ChartInput, createChart, type Picked } from '../src'
import type { ChartSpec } from '../src/contracts/spec'
import { AbscisseChart } from '../src/vue'
import { settled } from './helpers'

const page = readFileSync('site/src/content/docs/methods.mdx', 'utf8')
const read = (file: string) => readFileSync(`site/src/examples/methods/${file}`, 'utf8')
const size = { width: 600, height: 300 }

/** Draws at a size that jsdom does not give. */
const draw = (element: HTMLElement, input: ChartInput) =>
  createChart(element, { ...input, options: { ...input.options, size } })

/** Waits for the drawing, whose reading of the figures takes some tasks. */
const drawn = async () => {
  await settled()
  await settled()
}
const byId = (id: string) => document.getElementById(id) as HTMLElement
const names = () => [...document.querySelectorAll('svg text')].map(({ textContent }) => textContent)

let chart: Chart | undefined

/**
 * Runs an example after the one that draws the chart, with the controls told in its comments.
 *
 * @param file File of the example.
 */
async function run(file: string): Promise<void> {
  const code = `${read('chart.js').replace(/^import .*$/m, '')}\n${read(file)}\nreturn chart`
  const controls = [...code.matchAll(/^\/\/ (<.*>)$/gm)].map(([, tag]) => tag)
  document.body.innerHTML = `<div id="chart"></div>${controls.join('')}`
  chart = new Function('createChart', code)(draw) as Chart
  await drawn()
}

/** Clicks everywhere on the chart. */
function clickAll(): void {
  const root = document.querySelector('.abscisse')!
  for (let clientX = 5; clientX < size.width; clientX += 15)
    for (let clientY = 5; clientY < size.height; clientY += 15)
      root.dispatchEvent(new MouseEvent('click', { clientX, clientY, bubbles: true }))
}

beforeEach(() => (chart = undefined))
afterEach(() => {
  chart?.destroy()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('Methods and events', () => {
  it('changes one setting, and keeps the rest', async () => {
    await run('spec.js')
    const order = () => names().filter((text) => ['Port', 'Park', 'Market'].includes(text))
    expect(order()).toEqual(['Port', 'Park', 'Market'])
    byId('sort').click()
    await drawn()
    expect(order()).toEqual(['Park', 'Port', 'Market'])
  })

  it('draws a row added in place', async () => {
    await run('data.js')
    byId('add').click()
    byId('add').click()
    await drawn()
    expect(names()).toEqual(expect.arrayContaining(['Stand 1', 'Stand 2']))
  })

  it('tells what is clicked', async () => {
    await run('pick.js')
    const seen = new Set<string>()
    chart!.on('pick', () => seen.add((byId('picked') as HTMLOutputElement).value))
    clickAll()
    expect([...seen].toSorted()).toEqual(['Market', 'Park', 'Port'])
  })

  it('goes through every state, those of the table', async () => {
    await run('state.js')
    const seen: string[] = []
    for (const id of ['empty', 'error', 'waiting', 'drawn']) {
      byId(id).click()
      await drawn()
      seen.push((byId('state') as HTMLOutputElement).value)
    }
    expect(seen).toEqual(['empty', 'error', 'waiting', 'drawn'])
    const listed = [...page.matchAll(/^\| `'(\w+)'` /gm)].map(([, state]) => state)
    expect(listed.toSorted()).toEqual(seen.toSorted())
  })

  it('stops listening', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    await run('stop.js')
    clickAll()
    expect(log).not.toHaveBeenCalled()
  })

  it('saves a whole SVG file', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await run('svg.js')
    byId('svg').click()
    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toBe('chart.svg')
    const svg = decodeURIComponent(link.href.split(',').slice(1).join(','))
    const { documentElement } = new DOMParser().parseFromString(svg, 'image/svg+xml')
    expect(documentElement.tagName).toBe('svg')
    expect(documentElement.getAttribute('width')).toBe('800')
  })

  it('takes the chart away, and leaves its element', async () => {
    await run('destroy.js')
    byId('remove').click()
    expect(byId('chart').innerHTML).toBe('')
  })

  it('does the same in Vue', async () => {
    const { descriptor } = parse(read('Chart.vue'))
    const { content } = compileScript(descriptor, { id: 'x', inlineTemplate: true })
    const code = content
      .replace(/^import \{(.*)\} from (['"])(.*)\2.*$/gm, (_, list: string, __, from: string) => {
        const given = list.replaceAll(' as ', ': ')
        return `const {${given}} = ${from === 'vue' ? 'Vue' : 'Abscisse'}`
      })
      .replace('export default', 'return')
    const component = new Function('Vue', 'Abscisse', code)(Vue, { AbscisseChart }) as Vue.Component
    const host = document.body.appendChild(document.createElement('div'))
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(size.width)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(size.height)
    const app = Vue.createApp(component)
    app.mount(host)
    await drawn()
    ;(host.querySelector('button') as HTMLButtonElement).click()
    await drawn()
    await drawn()
    expect(names()).toContain('Station')
    app.unmount()
  })

  it('does the same as an element', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const [markup = '', script = ''] = read('element.html').split('<script type="module">')
    document.body.innerHTML = markup
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(size.width)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(size.height)
    new Function(script.replace('</script>', '').replace(/^\s*import .*$/m, ''))()
    await drawn()
    expect(log).toHaveBeenLastCalledWith('drawn')
    byId('add').click()
    await drawn()
    expect(names()).toContain('Station')
    clickAll()
    expect(log).toHaveBeenLastCalledWith(expect.stringMatching(/^(Port|Park|Market|Station)$/))
  })

  it('lists every method, event and key', () => {
    const contract = readFileSync('src/contracts/chart.ts', 'utf8')
    const keys = (name: string) => {
      const [, body = ''] =
        new RegExp(`export interface ${name} \\{\\n(.*?)\\n\\}`, 's').exec(contract) ?? []
      return [...body.matchAll(/^ {2}(\w+)[<?:(]/gm)].map(([, key]) => key!)
    }
    expect(keys('Chart')).toHaveLength(4)
    for (const method of keys('Chart')) expect(page).toContain(`| \`chart.${method}(`)
    for (const event of keys('ChartEvents')) expect(page).toContain(`\`@${event}\``)
    expect([...page.matchAll(/^\| `(\w+)` +\| T/gm)].map(([, key]) => key)).toEqual(keys('Picked'))
    for (const key of keys('ChartInput')) expect(page).toContain(key)
  })
})

describe('What a click tells', () => {
  const data = {
    at: ['2026-01', '2026-01', '2026-02', '2026-02', '2026-03', '2026-03'],
    of: ['p', 'q', 'p', 'q', 'p', 'q'],
    name: ['a', 'b', 'c', 'd', 'e', 'f'],
    n: [4, 9, 7, 5, 6, 8],
  }
  const x = { field: 'at' }
  const name = { field: 'name' }
  const y = [{ field: 'n' }]
  const sum = [{ field: 'n', compute: 'sum' }] satisfies ChartSpec['y']
  const count = [{ field: 'n', compute: 'count' }] satisfies ChartSpec['y']
  const series = { field: 'of' }
  const bins = { field: 'n', bins: { width: 3 } }
  const cases: [ChartSpec, Picked][] = [
    [
      { kind: 'line', x, y, series },
      { x: '2026-01', series: 'p' },
    ],
    [{ kind: 'line', x: name, y }, { x: 'a' }],
    [
      { kind: 'bar', x, y, series },
      { x: '2026-02', series: 'q' },
    ],
    [{ kind: 'bar', x: { ...x, period: 'year' }, y: sum }, { x: '2026' }],
    [{ kind: 'histogram', x: bins, y: count }, { x: 3 }],
    [
      { kind: 'histogram', x: bins, y: count, series },
      { x: 6, series: 'p' },
    ],
    [{ kind: 'pie', x: name, y }, { x: 'd' }],
    [
      { kind: 'pie', x, y, levels: [series] },
      { x: '2026-02', levels: ['q'] },
    ],
    [{ kind: 'pie', x, y, levels: [series] }, { x: '2026-02' }],
    [
      { kind: 'ranking', x, y, series },
      { x: '2026-01', series: 'q' },
    ],
    [
      { kind: 'ranking', y: sum, series },
      { x: null, series: 'p' },
    ],
    [
      { kind: 'sankey', x, y, series },
      { x: '2026-01', series: 'p' },
    ],
    [{ kind: 'sankey', x, y, series }, { x: '2026-01' }],
    [
      { kind: 'radar', x, y, series },
      { x: '2026-03', series: 'q' },
    ],
    [{ kind: 'funnel', x: name, y }, { x: 'a' }],
    [{ kind: 'gauge', x: name, y }, { x: 'a' }],
    [{ kind: 'gauge', y: sum }, { x: null }],
    [{ kind: 'unit', x: name, y }, { x: 'a' }],
    [
      { kind: 'unit', x, y, series },
      { x: '2026-01', series: 'p' },
    ],
    [
      { kind: 'heatmap', x, y, series },
      { x: '2026-01', series: 'p' },
    ],
  ]

  it.each(cases)('%j tells %j', async (spec, picked) => {
    const seen: Picked[] = []
    chart = draw(document.body.appendChild(document.createElement('div')), { data, spec })
    chart.on('pick', (one) => seen.push(one))
    await drawn()
    clickAll()
    expect(seen).toContainEqual(picked)
    const expected = spec.series !== undefined
    // A node of the flows has a name alone.
    if (spec.kind !== 'sankey') expect(seen.every((one) => 'series' in one === expected)).toBe(true)
  })

  it('is told to the key Enter, and never without interaction', async () => {
    const place = document.body.appendChild(document.createElement('div'))
    const pick = vi.fn<(picked: Picked) => void>()
    chart = draw(place, { data, spec: { kind: 'bar', x: name, y } })
    chart.on('pick', pick)
    await drawn()
    const svg = place.querySelector('svg')!
    for (const key of ['ArrowRight', 'Enter'])
      svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    expect(pick).toHaveBeenCalledTimes(1)
    chart.update({ options: { size, interactive: false } })
    await drawn()
    clickAll()
    expect(pick).toHaveBeenCalledTimes(1)
  })
})
