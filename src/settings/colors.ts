/**
 * Colors of the library, for an application that gives none: ten distinct ones, their lighter
 * tones, then their darker ones. They are light and dark in turn, so that a color-blind reader
 * tells the first four, and each color from the one before it; the light ones are pale on a white
 * page (Prisme, `docs/roadmaps/ABSCISSE.md`, decision 17).
 */
export const DEFAULT_COLORS: readonly string[] = [
  '#2f6fde',
  '#f2b705',
  '#17938c',
  '#e4572e',
  '#5fb8ea',
  '#9b4bb0',
  '#a8683f',
  '#7ab33f',
  '#6a6fc4',
  '#d1306b',
  '#7fa3ea',
  '#ffdd97',
  '#88c1bc',
  '#fea68e',
  '#b4e2fb',
  '#c191ce',
  '#cda48b',
  '#badf9d',
  '#b9a9ec',
  '#ec8ca4',
  '#003c9d',
  '#b18501',
  '#005d58',
  '#9f2b00',
  '#2b83af',
  '#651878',
  '#71390f',
  '#4c7d02',
  '#3d3e8a',
  '#8a003f',
]

/**
 * Grays, read on a light background as on a dark one, for what stands back: the slices gathered.
 * They are never given to a series (decision 18).
 */
export const GRAYS = ['#93939b', '#7c7c85', '#65656e'] as const
