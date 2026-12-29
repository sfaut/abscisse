# Changelog

Versions follow [semantic versioning](https://semver.org/). Until v1.0.0, a minor version may change the API: its notes say how to follow.

## v0.2.0 (2026-12-29)

### 🚀 Launch

Abscisse v0.2.0 comes with [its site](https://sfaut.github.io/abscisse/): a manual that draws every value of every setting, and a playground to try a chart on your own data, without installing anything. The charts also take new colors by default, brighter and easier to tell apart: read the breaking changes before you upgrade. Six bugs are fixed, among them sums and averages written with needless decimals.

### 💥 Breaking changes

- Colors: the charts take new ones by default, ten in place of eight, light and dark in turn: blue, saffron, pine, vermilion, sky, plum, brown, leaf, indigo, raspberry. An application that wants the former ones gives them in `options.colors`. A heatmap on both sides of a middle goes from blue to vermilion.
- `abscisse/palette`: the palette `vive`, which held the former colors, leaves; `poster` holds the new ones, and comes first.

### 🐞 Bug fixes

- Averages: `71.17`, where the chart wrote `71.16666666666667`: two decimals, or three digits below 1. A `format` still receives the whole average.
- Legend: a name could be cut when the font of the page arrived after the drawing. The chart is now drawn again with it.
- Radar: `stack: 'share'` wrote percentages beside figures that were not shares. A radar draws its outlines from the center, whatever `stack` says.
- Sums: a sum of decimals no longer shows its rounding: `1485.2`, where the chart wrote `1485.2000000000005`.
- Sources: `tableFromRows` accepts a period written as its first instant, as `date_trunc` does: `2026-01-01` for the month `2026-01`. The axis showed days instead of months.
- TypeScript: rows typed by an `interface` are accepted, as those typed by a `type` already were.

### ⚙️ Internal improvements

- Package: `GUIDE.md` and `CHANGELOG.md` are in its folder `docs/`.

### 📝 Documentation

- Manual: a [site](https://sfaut.github.io/abscisse/) shows every setting, with the chart that each of its values draws, and a page per kind. Its first page draws a chart in a few lines.
- Playground: every kind and every setting [on ready-made data or on yours](https://sfaut.github.io/abscisse/playground/), without installing anything. The chart leaves as code, as an image or as a link, or goes on in CodePen, JSFiddle or StackBlitz.
- Language models: the manual can be read in Markdown, page by page, from [`llms.txt`](https://sfaut.github.io/abscisse/llms.txt).
- `GUIDE.md`: for each kind, the questions it answers, with what `x`, `y` and `series` hold for each one.
- README: how to draw the rows of a server, computed or not, and how to write a source, with its `capabilities` and the names of the periods.

## v0.1.0 (2026-12-27)

### 🚀 Launch

We are proud to announce Abscisse v0.1.0, the first public version of the charting library written for [Prisme](https://github.com/sfaut/prisme). Give it your rows and a short description: it does the sums, and draws the chart in SVG.

### ✨ New features

- Charts: eleven kinds, line, bar, pie, histogram, ranking, Sankey, radar, funnel, gauge, unit and heatmap.
- Data: rows, columns, or a source that reads them elsewhere, on a server for example.
- Computations: values are drawn as they are, or computed (sum, average, count, lowest, highest), by period, by part of a date or by bin.
- Integrations: in a plain page (`createChart`), in Vue (`abscisse/vue`), as an HTML element (`abscisse/element`), or in one file from a CDN.
- Check: `checkChart` gives every error of a chart at once, without drawing it.
- Palettes: ready to use, with measures of their legibility (`abscisse/palette`).

### 📝 Documentation

- `GUIDE.md` helps a person or a language model to go from a question to its chart.
- `schema.json` is the JSON Schema of the settings.
