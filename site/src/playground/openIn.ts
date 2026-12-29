/**
 * The services where a chart can go on as a project of its own. Each one receives a form, sent by
 * the browser at the click alone: nothing leaves the page before it.
 */
import type { Sheet } from './link.ts'
import { FROM_CDN, PLACE, writeScript } from './write.ts'

/**
 * A service, and the form that it reads.
 */
export interface Service {
  id: string
  name: string
  action: string

  /**
   * The fields of the form.
   *
   * @param sheet Chart.
   */
  fields(sheet: Sheet): Record<string, string>
}

const title = 'Chart'

/**
 * The services, in the alphabetical order of their names.
 */
export const SERVICES: Service[] = [
  {
    // https://blog.codepen.io/documentation/prefill/
    id: 'codepen',
    name: 'CodePen',
    action: 'https://codepen.io/pen/define',
    fields: (sheet) => ({
      data: JSON.stringify({
        title,
        html: PLACE,
        js: writeScript(sheet, FROM_CDN),
        editors: '101',
      }),
    }),
  },
  {
    // https://docs.jsfiddle.net/api/display-a-fiddle-from-post
    id: 'jsfiddle',
    name: 'JSFiddle',
    action: 'https://jsfiddle.net/api/post/library/pure/',
    fields: (sheet) => ({ title, wrap: 'b', html: PLACE, js: writeScript(sheet, FROM_CDN) }),
  },
  {
    // https://developer.stackblitz.com/docs/platform/post-api
    id: 'stackblitz',
    name: 'StackBlitz',
    action: 'https://stackblitz.com/run',
    fields: (sheet) => ({
      'project[title]': title,
      'project[description]': 'A chart drawn by Abscisse',
      'project[template]': 'javascript',
      'project[dependencies]': JSON.stringify({ abscisse: 'latest' }),
      'project[files][index.html]': PLACE,
      'project[files][index.js]': writeScript(sheet),
    }),
  },
]

/**
 * Opens a chart in a service, in a new tab.
 *
 * @param service Service.
 * @param sheet Chart.
 */
export function openIn({ action, fields }: Service, sheet: Sheet): void {
  const form = document.createElement('form')
  Object.assign(form, { method: 'post', action, target: '_blank', rel: 'noopener', hidden: true })
  for (const [name, value] of Object.entries(fields(sheet))) {
    // A field of one line would lose the ends of the lines.
    const field = document.createElement('textarea')
    Object.assign(field, { name, value })
    form.append(field)
  }
  document.body.append(form)
  form.submit()
  form.remove()
}
