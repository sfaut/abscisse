# Abscisse

Charts drawn in SVG from your data and a short description, without a framework: lines, bars, pie and donut, histogram, ranking, radar, funnel, Sankey, gauge and radial bars, units and waffle, heatmap. The charts follow the size of their container, the light and dark modes of the page, and the format of numbers and dates that the page gives.

- **[Quick start](https://sfaut.github.io/abscisse/quick-start/)**: a first chart in a page, with npm, in Vue or as an HTML element.
- **[Manual](https://sfaut.github.io/abscisse/axes/)**: every setting, with the chart that each of its values draws.
- **[Playground](https://sfaut.github.io/abscisse/playground/)**: every kind and every setting, on ready-made data or on yours, without installing anything.

## Install

Nothing to install, from a CDN: one file, which also defines the element `<abscisse-chart>`.

```html
<!doctype html>
<meta charset="utf-8" />
<div id="sales" style="height: 20rem"></div>

<script type="module">
  import { createChart } from 'https://unpkg.com/abscisse'

  createChart(document.getElementById('sales'), {
    spec: { kind: 'bar', x: { field: 'country' }, y: [{ field: 'amount' }] },
    data: [
      { country: 'France', amount: 4155 },
      { country: 'Belgium', amount: 2914 },
    ],
  })
</script>
```

This address gives the latest version. Until v1.0.0, a minor version may change the API: a page that must not change names its version, `https://unpkg.com/abscisse@0.1.0`. For an application with a build:

```
npm install abscisse
```

Abscisse is made of ES modules alone. It runs in Chrome and Edge 111, Firefox 115, Safari 16.4 and later, and, to compute or to check without drawing, in Node 20 and later.

## First chart

A chart is made of **what** to draw (`spec`), its figures (`data`) and, if needed, **how** to draw it (`options`).

```html
<div id="sales" style="height: 20rem"></div>

<script type="module">
  import { createChart } from 'abscisse'

  const rows = [
    { month: '2026-01', country: 'France', amount: 4155 },
    { month: '2026-01', country: 'Belgium', amount: 2914 },
    { month: '2026-02', country: 'France', amount: 5073 },
    { month: '2026-02', country: 'Belgium', amount: 3120 },
  ]

  createChart(document.getElementById('sales'), {
    spec: {
      kind: 'line',
      x: { field: 'month' },
      y: [{ field: 'amount' }],
      series: { field: 'country' },
    },
    data: rows,
    options: { title: { text: 'Sales' }, tooltip: { total: true } },
  })
</script>
```

`createChart` returns the chart: `update` changes a part of its input, `on('pick', …)` tells the point clicked, `on('state', …)` its state, `toSvg` gives the drawing as a text, and `destroy` takes it away: [methods and events](https://sfaut.github.io/abscisse/methods/).

## Playground

In the [playground](https://sfaut.github.io/abscisse/playground/), a chart changes with its settings, its data or its code, whichever is at hand. It starts from ready-made data or from yours: CSV, cells of a spreadsheet, JSON, or the objects of a script. A click on a mark finds the rows behind it.

The chart then leaves as JavaScript, as a whole page, as an image (SVG, PNG) or as a link, or goes on in CodePen, JSFiddle or StackBlitz. The page has no server: the data stay in the browser, except in the link, which holds them, and in the service where the chart is opened.

## Kinds

| `kind`                                                     | Draws                                                 | Settings of its own |
| ---------------------------------------------------------- | ----------------------------------------------------- | ------------------- |
| [`line`](https://sfaut.github.io/abscisse/line/)           | Lines, areas, stacked by value or by share            | `options.line`      |
| [`bar`](https://sfaut.github.io/abscisse/bar/)             | Bars, vertical or horizontal, side by side or stacked | `options.bar`       |
| [`pie`](https://sfaut.github.io/abscisse/pie/)             | Pie and donut, on one or several levels               | `options.pie`       |
| [`histogram`](https://sfaut.github.io/abscisse/histogram/) | Number of rows per bin of a number                    | `options.histogram` |
| [`ranking`](https://sfaut.github.io/abscisse/ranking/)     | Ranks along X, or a podium                            | `options.ranking`   |
| [`radar`](https://sfaut.github.io/abscisse/radar/)         | One spoke per value of X, one outline per series      | `options.radar`     |
| [`funnel`](https://sfaut.github.io/abscisse/funnel/)       | What is left of a quantity, step after step           | `options.funnel`    |
| [`sankey`](https://sfaut.github.io/abscisse/sankey/)       | Flows from a source to a target                       | `options.sankey`    |
| [`gauge`](https://sfaut.github.io/abscisse/gauge/)         | A figure on a dial, or one ring per value             | `options.gauge`     |
| [`unit`](https://sfaut.github.io/abscisse/unit/)           | One mark per unit: waffle, assembly, pictograms       | `options.unit`      |
| [`heatmap`](https://sfaut.github.io/abscisse/heatmap/)     | Two dimensions and a color, or days in a calendar     | `options.heatmap`   |

Each kind has its page in the manual. Every setting has a default. They are described in the types, which an editor shows, and in `schema.json`. [`docs/GUIDE.md`](https://github.com/sfaut/abscisse/blob/master/docs/GUIDE.md) helps to choose a kind and shows the frequent settings; it is written for a language model as well.

## Data

`data` is one property, the same in a page, in Vue and in HTML. It takes rows (`[{ month: '2026-01', amount: 7069 }]`) or columns (`{ month: ['2026-01'], amount: [7069] }`). Their values are drawn as they are, or computed when the `spec` asks:

```js
const spec = {
  kind: 'bar',
  x: { field: 'day', period: 'month' },
  y: [{ field: 'amount', compute: 'sum' }],
}
```

It computes `sum`, `avg`, `count`, `min` and `max`. Values already computed need no `compute`: they are drawn as they come.

Rows changed in place are drawn again when they are given again: `chart.update({ data: rows })`.

What cannot be drawn shows a message in place of the chart, never a wrong chart: several values for one point without a computation, an unknown column, columns of different lengths.

### From a server

The rows a server answers with are given as they are. It has computed them:

```js
import { createChart } from 'abscisse'

const answer = await fetch('/sales-by-shop')
const data = await answer.json() // [{ shop: 'Port', cups: 9 }, { shop: 'Park', cups: 5 }]

createChart(host, {
  data,
  spec: { kind: 'bar', x: { field: 'shop' }, y: [{ field: 'cups' }] },
})
```

Or it gives them one by one, and Abscisse computes. Only `compute` changes:

```js
import { createChart } from 'abscisse'

const answer = await fetch('/orders')
const data = await answer.json() // [{ shop: 'Port', cups: 3 }, { shop: 'Park', cups: 2 }, …]

createChart(host, {
  data,
  spec: { kind: 'bar', x: { field: 'shop' }, y: [{ field: 'cups', compute: 'sum' }] },
})
```

### A source: the server computes what the chart asks

With too many rows to send, `data` is a source (type `DataSource`): what the server can compute, and a function of yours, which Abscisse calls with its question each time it needs figures.

```js
import { createChart, tableFromRows } from 'abscisse'

const orders = {
  capabilities: {
    computes: ['sum', 'avg', 'count'],
    periods: ['month', 'year'],
  },
  async read(query, signal) {
    const answer = await fetch('/figures', {
      method: 'POST',
      body: JSON.stringify(query),
      signal,
    })
    if (!answer.ok) throw new Error(await answer.text())
    return tableFromRows(await answer.json(), query)
  },
}

createChart(host, {
  data: orders,
  spec: {
    kind: 'bar',
    x: { field: 'sold_at', period: 'month' },
    y: [{ field: 'cups', compute: 'sum' }],
  },
})
```

The server receives the question, and answers with one row per group, under the names of the columns:

```json
{
  "groups": [{ "field": "sold_at", "period": "month" }],
  "measures": [{ "field": "cups", "compute": "sum" }]
}
```

```json
[
  { "sold_at": "2026-01", "cups": 5 },
  { "sold_at": "2026-02", "cups": 8 }
]
```

The names come from the page: the server checks each column and each computation before it writes them into a query.

`capabilities` tells what the server can do. A chart that asks for more shows a message, and the server is not called; `checkChart` gives the same one.

| Capability  | What it allows                                      | Without it                                               |
| ----------- | --------------------------------------------------- | -------------------------------------------------------- |
| `computes`  | `compute: 'sum'`                                    | `"max" is unknown: this source computes sum, avg, count` |
| `periods`   | `period: 'month'`                                   | `this source cannot group by period "week"`              |
| `intervals` | `period: { every: 10, unit: 'minute' }`, if `true`  | `this source cannot group by period of 10 minute`        |
| `parts`     | `part: 'day-of-week'`, if listed                    | `this source cannot group by part "day-of-week"`         |
| `bins`      | `bins: { width: 5 }`, and the histograms, if `true` | `this source cannot group by bins`                       |

`computes` and `periods` are required, even empty; the others are not. `computes` takes `sum`, `avg`, `count`, `min`, `max`, or any other name that the server knows; `periods`, those of the table below; `parts`, `quarter`, `month`, `week`, `day-of-month`, `day-of-week`, `hour`, `minute` and `second`, which are answered as numbers, from 1 for January and for Monday, from 0 for midnight.

A period is answered by its name, or by its first instant as `date_trunc` gives it (`2026-04-01` for `2026-Q2`):

| Period        | Name                         |
| ------------- | ---------------------------- |
| `century`     | `20XX`                       |
| `decade`      | `202X`                       |
| `year`        | `2026`                       |
| `half-year`   | `2026-H1`                    |
| `quarter`     | `2026-Q2`                    |
| `month`       | `2026-01`                    |
| `week`        | `2026-W05` (ISO 8601)        |
| `day`         | `2026-01-26`                 |
| `hour`        | `2026-01-26T10`              |
| `minute`      | `2026-01-26T10:20`           |
| `second`      | `2026-01-26T10:20:05`        |
| `millisecond` | `2026-01-26T10:20:05.123`    |
| `microsecond` | `2026-01-26T10:20:05.123456` |

`dataSource(rows)` makes a source from rows or columns, with every capability.

## Check without drawing

`checkChart` takes what `createChart` takes, and gives every error at once, with the setting at fault. It needs no page: a form, a test, a server or a model that writes charts can use it. No error means that the chart can be drawn.

```js
import { checkChart } from 'abscisse'

const problems = await checkChart({
  spec: { kind: 'bar', x: { field: 'country' }, y: [{ field: 'total' }] },
  data: rows,
})
// [{ path: 'spec.y[0].field', text: 'no column "total": the rows have month, country, amount', … }]
```

The settings come first: once they are right, the figures are read. Without `data`, the settings alone are checked.

`abscisse/schema.json` is the [JSON Schema](https://json-schema.org/) of a chart, with the description, the values, the limits and the default of every setting. What depends on the kind, a Sankey that needs `series` for example, is told by `checkChart` alone.

## In Vue

```vue
<script setup>
import { AbscisseChart } from 'abscisse/vue'
</script>

<template>
  <AbscisseChart :spec :data :options @pick="filterOn" />
</template>
```

A row added to reactive data, taken away from them or changed draws the chart again, once for all the changes of a task. Watching every value takes a time: above some 10,000 rows, `shallowRef(rows)` or `dataSource(rows)` spares it, and the chart is drawn again when they are replaced. Reactive columns cost far less than reactive rows.

## In plain HTML, or another framework

`abscisse/element` defines `<abscisse-chart>`. `spec`, `data` and `options` are properties, or attributes in JSON; `format` and `describe` are properties. Its events are `abscisse-pick` and `abscisse-state`.

```html
<script type="module">
  import 'abscisse/element'
</script>

<abscisse-chart
  style="height: 20rem"
  spec='{"kind": "bar", "x": {"field": "country"}, "y": [{"field": "amount"}]}'
  data='[{"country": "France", "amount": 4155}, {"country": "Belgium", "amount": 2914}]'
></abscisse-chart>
```

## Colors, languages

- The colors of the series are `options.colors`. `abscisse/palette` holds palettes, a generator of random ones, and the measures of their contrast and of their distance for a color-blind reader.
- The colors of the frame are CSS variables, set on the container or above it: `--abscisse-text`, `--abscisse-muted`, `--abscisse-axis`, `--abscisse-surface`, `--abscisse-warning`, `--abscisse-error`, `--abscisse-tooltip-surface`, `--abscisse-tooltip-text`.
- `format` writes the values and `describe` the messages, in the language of the reader. A value that stands for a part of a date comes with it, `format(1, 'sold_at', 'label', 'day-of-week')`. Without them, values are written as they are, averages with two decimals, and messages and days of the week are in English.

## Development

With Node 22.18 or later:

```
npm run examples            # page of examples
npm test -- --run           # tests
npm run type-check
npm run lint
npm run format
npm test -- --run --update  # writes schema.json again, after a change of the settings
npm run build               # dist/: the four entries and the single file
```

The manual and the playground are in `site/`. After `npm install` there:

```
npm run dev                 # http://localhost:4321/abscisse/
npm run type-check
npm run build               # site/dist/
```

[`docs/DEVELOPER.md`](https://github.com/sfaut/abscisse/blob/master/docs/DEVELOPER.md) tells how the documentation is made: where each thing comes from, and what to change.

Abscisse comes from [Prisme](https://github.com/sfaut/prisme), a SQL client, and knows nothing of it. Its changes are in the [changelog](https://github.com/sfaut/abscisse/blob/master/docs/CHANGELOG.md).

## License

[MIT](https://github.com/sfaut/abscisse/blob/master/LICENSE). The single file holds modules of D3, whose licenses are in `dist/abscisse.licenses.md`.
