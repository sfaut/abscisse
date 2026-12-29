/**
 * The chart in the address of the page: its data, its description and its options, compressed. It
 * is read as data, and never as code.
 */
import type { ChartInput, Columns, Rows } from 'abscisse'

/**
 * A chart of the playground: everything in it can be written.
 */
export interface Sheet {
  data: Rows | Columns
  spec: ChartInput['spec']
  options: NonNullable<ChartInput['options']>
}

/**
 * Longest address given to a chart, in characters: beyond it, the tools that send links cut them.
 */
export const LONGEST = 32_000

/**
 * Passes bytes through a stream.
 *
 * @param bytes Bytes.
 * @param through Stream that compresses, or the reverse.
 */
async function pass(
  bytes: Uint8Array<ArrayBuffer>,
  through: CompressionStream | DecompressionStream,
): Promise<ArrayBuffer> {
  const writer = through.writable.getWriter()
  // What fails is told by the reading.
  const sent = writer.write(bytes).then(() => writer.close())
  sent.catch(() => {})
  return new Response(through.readable).arrayBuffer()
}

/**
 * Writes a chart for an address.
 *
 * @param sheet Chart.
 */
export async function writeLink(sheet: Sheet): Promise<string> {
  const { data, spec, options } = sheet
  const text = new TextEncoder().encode(JSON.stringify({ data, spec, options }))
  const bytes = new Uint8Array(await pass(text, new CompressionStream('deflate-raw')))
  // In parts: a function does not take any number of arguments.
  let binary = ''
  for (let at = 0; at < bytes.length; at += 4096)
    binary += String.fromCharCode(...bytes.subarray(at, at + 4096))
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

/**
 * Reads the chart of an address, `null` when there is none that can be read.
 *
 * @param text What the address holds.
 */
export async function readLink(text: string): Promise<Sheet | null> {
  try {
    const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(binary, (one) => one.charCodeAt(0))
    const read = await pass(bytes, new DecompressionStream('deflate-raw'))
    const { data, spec, options = {} } = JSON.parse(new TextDecoder().decode(read)) as Sheet
    const isWhole = [data, spec, options].every((one) => typeof one === 'object' && one !== null)
    return isWhole ? { data, spec, options } : null
  } catch {
    return null
  }
}
