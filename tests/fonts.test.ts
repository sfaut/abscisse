/**
 * A font of the page that arrives after the drawing changes the widths of its texts: the chart is
 * drawn again.
 */

import { afterEach, expect, it } from 'vitest'

import { createChart } from '../src/index'
import { settled } from './helpers'

afterEach(() => {
  Reflect.deleteProperty(document, 'fonts')
  document.body.replaceChildren()
})

it('draws again once a font of the page is there, until it is destroyed', async () => {
  const fonts = new EventTarget()
  Object.defineProperty(document, 'fonts', { value: fonts, configurable: true })
  const host = document.createElement('div')
  document.body.append(host)
  const chart = createChart(host, {
    data: [{ shop: 'Port', cups: 9 }],
    spec: { kind: 'bar', x: { field: 'shop' }, y: [{ field: 'cups' }] },
    options: { size: { width: 400, height: 200 } },
  })
  let drawn = 0
  const watcher = new MutationObserver((changes) => (drawn += changes.length))
  await settled()
  expect(host.querySelector('svg')).not.toBeNull()

  watcher.observe(host, { childList: true, subtree: true })
  fonts.dispatchEvent(new Event('loadingdone'))
  await settled()
  expect(drawn).toBeGreaterThan(0)

  chart.destroy()
  await settled()
  drawn = 0
  fonts.dispatchEvent(new Event('loadingdone'))
  await settled()
  expect(drawn).toBe(0)
})
