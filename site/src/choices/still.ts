/**
 * A chart at rest that shows what the pointer reads at a place, with the tooltip and the guides
 * that the library draws there. The pointer over it finds the chart itself.
 */
import type { Chart } from 'abscisse'

const ARROW =
  '<svg viewBox="0 0 16 22" aria-hidden="true"><path d="M1 1v16l4-3.6 2.7 6.3 2.9-1.3-2.7-6.1H14z" fill="#fff" stroke="#17162e" stroke-width="1.4" stroke-linejoin="round"/></svg>'

/**
 * Shows a reading over a chart, as long as the pointer is not there.
 *
 * @param place Element that holds the chart.
 * @param chart Chart, read once it is drawn.
 * @param point Place read, as shares of the width and of the height.
 */
export function showReading(
  place: HTMLElement,
  chart: Chart,
  [across, down]: [number, number],
): void {
  let still: HTMLElement | null = null

  /** Takes a picture of the chart as the library draws it under a pointer. */
  function take(): void {
    const root = place.querySelector<HTMLElement>('.abscisse')
    if (!root || place.matches(':hover')) return
    const box = root.getBoundingClientRect()
    const [clientX, clientY] = [box.left + box.width * across, box.top + box.height * down]
    root.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY, pointerType: 'mouse' }))
    const copy = root.cloneNode(true) as HTMLElement
    const tooltip = root.querySelector<HTMLElement>('.abscisse-tooltip')
    const copied = copy.querySelector<HTMLElement>('.abscisse-tooltip')
    if (tooltip && copied) {
      const own = tooltip.getBoundingClientRect()
      copied.removeAttribute('popover')
      Object.assign(copied.style, {
        position: 'absolute',
        left: `${own.left - box.left}px`,
        top: `${own.top - box.top}px`,
      })
    }
    root.dispatchEvent(new PointerEvent('pointerleave'))
    const arrow = document.createElement('div')
    arrow.className = 'arrow'
    arrow.innerHTML = ARROW
    Object.assign(arrow.style, { left: `${across * 100}%`, top: `${down * 100}%` })
    copy.append(arrow)
    // The chart itself is the one that is read and focused.
    copy.setAttribute('aria-hidden', 'true')
    copy.inert = true
    copy.classList.add('still')
    still?.remove()
    still = copy
    place.append(copy)
  }

  // The library keeps a tooltip in the window: the chart is read once it is there, whole.
  const seen = new IntersectionObserver(
    (entries) => {
      if (entries.at(-1)!.isIntersecting) take()
    },
    { threshold: 0.99 },
  )
  const stop = chart.on('state', () => {
    stop()
    seen.observe(place)
  })
  let width = place.clientWidth
  new ResizeObserver(() => {
    if (place.clientWidth === width) return
    width = place.clientWidth
    still?.remove()
    seen.unobserve(place)
    seen.observe(place)
  }).observe(place)
}
