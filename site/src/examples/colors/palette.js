import { colorsOf, KNOWN_PALETTES, randomPalette } from 'abscisse/palette'

// A palette by its name
const known = KNOWN_PALETTES.find(({ id }) => id === 'metabase')
const options = { colors: colorsOf(known.colors) }

// Or one made at random: the same number gives the same colors
const random = { colors: colorsOf(randomPalette(7)) }
