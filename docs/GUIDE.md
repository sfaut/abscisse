# Write a chart with Abscisse

A short guide for who writes charts, a person or a language model. The charts are written here in JSON; in a page, they are JavaScript objects. A chart is an object of three parts: `spec`, what to draw; `data`, its figures; `options`, how to draw it, which can be left out.

The [manual](https://sfaut.github.io/abscisse/axes/) shows what each value of each setting draws, with a page per kind, and the [playground](https://sfaut.github.io/abscisse/playground/) tries a chart on ready-made data or on yours. A language model reads the same pages in Markdown, listed in [`llms.txt`](https://sfaut.github.io/abscisse/llms.txt).

```json
{
  "spec": {
    "kind": "bar",
    "x": { "field": "country" },
    "y": [{ "field": "amount", "compute": "sum" }],
    "sort": "value"
  },
  "data": [
    { "country": "France", "amount": 40 },
    { "country": "France", "amount": 35 },
    { "country": "Spain", "amount": 60 }
  ],
  "options": { "title": { "text": "Sales by country" } }
}
```

## Method

1. Choose the kind from the question (next section).
2. Name the columns: `x` groups, `y` measures, `series` gives the colors.
3. Several rows for one point? Add `compute` to each measure. One row per point? Leave it out.
4. Set in `options` only what was asked: every setting has a default that suits most charts.
5. Run `checkChart({ spec, data, options })`. It answers with the list of errors, each with its `path` and a `text` that says what to give. Correct them, and run it again until the list is empty.

`schema.json` holds every setting, its values, its limits and its default. A key that is not there is an error: never make one up.

## Which kind

| Question                                               | `kind`      | `x`                                                 | `y`                                                             | `series`                                    | With                                                                                |
| ------------------------------------------------------ | ----------- | --------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------- |
| How does a figure change over time?                    | `line`      | a date, by `period`                                 | an amount, `sum` or `avg`; the rows, `count`                    |                                             |                                                                                     |
| Do several change together?                            | `line`      | a date, by `period`                                 | an amount, `sum` or `avg`; the rows, `count`                    | a category, a few values                    |                                                                                     |
| Is this year like the others?                          | `line`      | a date, by `part`: month, week                      | an amount, `sum` or `avg`; the rows, `count`                    | the same date, by `period`: year            |                                                                                     |
| What is a total made of, over time?                    | `line`      | a date, by `period`                                 | an amount that adds up, `sum`; the rows, `count`                | the parts, a few                            | `"stack": "value"`                                                                  |
| How does a figure follow another one?                  | `line`      | a number: distance, price, temperature              | a measure, one for each number, or its `avg`                    |                                             |                                                                                     |
| Which is the greatest?                                 | `bar`       | a category: product, shop, country                  | an amount, `sum` or `avg`; the rows, `count`                    |                                             | `"sort": "value"`                                                                   |
| The same, with long names                              | `bar`       | a category with long names                          | an amount, `sum` or `avg`; the rows, `count`                    |                                             | `"sort": "value"`, `"direction": "horizontal"`                                      |
| How much in each period?                               | `bar`       | a date, by `period`                                 | an amount that adds up, `sum`; the rows, `count`                |                                             |                                                                                     |
| Which day of the week, which hour is the strongest?    | `bar`       | a date, by `part`                                   | an amount, `sum` or `avg`; the rows, `count`                    |                                             |                                                                                     |
| Who does best in each category?                        | `bar`       | a category: product, shop, country                  | an amount, `sum` or `avg`; the rows, `count`                    | who is compared, a few                      |                                                                                     |
| What is each total made of?                            | `bar`       | a category, or a date by `period`                   | an amount that adds up, `sum`; the rows, `count`                | the parts, a few                            | `"stack": "value"`                                                                  |
| How does the share of each part change?                | `bar`       | a date, by `period`                                 | an amount that adds up, `sum`; the rows, `count`                | the parts, a few                            | `"stack": "share"`                                                                  |
| What comes in, and what goes out?                      | `bar`       | a date, by `period`                                 | several amounts, `sum`, those that go out below 0               |                                             | `"stack": "value"`                                                                  |
| How are the values spread?                             | `histogram` | a number: price, duration, age                      | the rows, `count`                                               |                                             |                                                                                     |
| Are two groups spread alike?                           | `histogram` | a number: price, duration, age                      | the rows, `count`                                               | the groups, two or three                    |                                                                                     |
| What is the average for each range of a number?        | `histogram` | a number, in `bins`                                 | another number, `avg`                                           |                                             |                                                                                     |
| What are the parts of a whole?                         | `pie`       | the parts, two to six                               | an amount that adds up, `sum`, never below 0; the rows, `count` |                                             |                                                                                     |
| The same, with the total in the middle                 | `pie`       | the parts, two to six                               | an amount that adds up, `sum`, never below 0; the rows, `count` |                                             | options `{ "pie": { "hole": 0.6 } }`                                                |
| What are the parts of each part?                       | `pie`       | the parts                                           | an amount that adds up, `sum`, never below 0; the rows, `count` |                                             | `"levels": [{ "field": "product" }]`                                                |
| Who overtakes whom?                                    | `ranking`   | a date, by `period`                                 | an amount, `sum` or `avg`; the rows, `count`                    | who is ranked                               |                                                                                     |
| Who is on the podium?                                  | `ranking`   | none                                                | an amount, `sum` or `avg`; the rows, `count`                    | who is ranked, three or more                |                                                                                     |
| Who is the fastest, the cheapest?                      | `ranking`   | none                                                | a time, a price: `min` or `avg`                                 | who is ranked, three or more                | `"best": "lowest"`                                                                  |
| What goes from where to where?                         | `sankey`    | where it leaves from                                | an amount that adds up, `sum`; the rows, `count`                | where it arrives                            |                                                                                     |
| Which ways are taken, over several steps?              | `sankey`    | a step                                              | an amount that adds up, `sum`; the rows, `count`                | the step after, which other rows leave from |                                                                                     |
| What are the strengths and the weaknesses?             | `radar`     | the criteria, three to ten                          | a mark on one scale for all, one for each, or its `avg`         |                                             |                                                                                     |
| How do two profiles compare?                           | `radar`     | the criteria, three to ten                          | a mark on one scale for all, one for each, or its `avg`         | the profiles, two or three                  |                                                                                     |
| How many are left at each step?                        | `funnel`    | the steps, in their order                           | those who are left: a number, or the rows, `count`              |                                             |                                                                                     |
| Which step loses the most?                             | `funnel`    | the steps, in their order                           | those who are left: a number, or the rows, `count`              |                                             | options `{ "funnel": { "shares": "previous" } }`                                    |
| Where does a figure stand between two bounds?          | `gauge`     | none                                                | one figure: a load, a rate, `avg`                               |                                             | options `{ "gauge": { "min": 0, "max": 100 } }`                                     |
| Is the target reached?                                 | `gauge`     | none                                                | one figure                                                      |                                             | options `{ "gauge": { "max": 100, "targets": [{ "at": 75, "label": "Target" }] } }` |
| How far is each one?                                   | `gauge`     | who is followed, two to six                         | one figure on one scale for all                                 |                                             | options `{ "gauge": { "max": 100 } }`                                               |
| How many out of a hundred?                             | `unit`      | the parts, two to six                               | an amount that adds up, `sum`; the rows, `count`                |                                             | options `{ "unit": { "shape": "square", "by": "share" } }`                          |
| How many of each, one by one?                          | `unit`      | a category, a few values                            | people or things, `count` or `sum`                              |                                             | options `{ "unit": { "layout": "columns", "shape": "person" } }`                    |
| Who holds the seats?                                   | `unit`      | the groups, in the order of the seats               | their seats, a whole number                                     |                                             | options `{ "unit": { "layout": "half-circle" } }`                                   |
| How do the shares change from one drawing to the next? | `unit`      | a category, or a date by `period`: one drawing each | an amount that adds up, `sum`; the rows, `count`                | the parts, two to six                       | options `{ "unit": { "shape": "square", "by": "share" } }`                          |
| When is it busy?                                       | `heatmap`   | a date, by `part`: hour                             | an amount, `sum` or `avg`; the rows, `count`                    | the same date, by `part`: day-of-week       |                                                                                     |
| Which days of the year stand out?                      | `heatmap`   | a date, with `period`: day                          | an amount, `sum` or `avg`; the rows, `count`                    |                                             | options `{ "heatmap": { "layout": "calendar" } }`                                   |
| Which pairs go together?                               | `heatmap`   | a category                                          | an amount, `sum` or `avg`; the rows, `count`                    | another category                            |                                                                                     |
| What is above, and what is below the usual?            | `heatmap`   | a category, or a date by `period`                   | a gap, on both sides of 0                                       | a category                                  |                                                                                     |

A donut is a `pie` with `options.pie.hole` above 0. An area is a `line` with `options.line.area` at `true`.

`kind`, `x`, `y`, `series`, `levels`, `stack`, `sort` and `direction` belong to `spec`. Everything else is in `options`, under the name of the kind: `options.unit.layout`, `options.heatmap.layout`, `options.pie.hole`.

- Several measures in `y`, without `series`, give one line, or one bar, each.
- With `"direction": "horizontal"`, `x` stays the categories: `options.axes.x` is still their axis.
- `x` and `series` can read the same column: `part: "hour"` against `part: "day-of-week"`, for a heatmap of the week.
- `levels` adds rings around those of `x`: `[{ "field": "shelf" }]`.

## Data

- Rows, `[{ "month": "2026-01", "amount": 70 }]`, or columns of one length, `{ "month": ["2026-01"], "amount": [70] }`.
- A value is a number, a text or `null`. A number is written without quotes, `70`: a measure reads `"70"` too, but `x` and `series` take it as a text.
- A date is a text, written year first: `"2026"`, `"2026-01"`, `"2026-01-31"`, `"2026-01-31 14:05"`.
- `compute` is `sum`, `avg`, `count`, `min` or `max`. Every measure has one, or none has. An average is written with two decimals, or three digits below 1.
- Dates already grouped, one row per month, need no `period`: give `"type": "date"` to `x`, so that its axis is one of dates.
- `period` and `part` group dates, `bins` groups numbers: all three need a `compute`.
  - `"period": "month"`: each month of each year. Also `{ "every": 10, "unit": "minute" }`.
  - `"part": "day-of-week"`: every Monday together, whatever the week.

```json
{
  "spec": {
    "kind": "line",
    "x": { "field": "sold_at", "period": "month" },
    "y": [{ "field": "amount", "compute": "sum", "label": "Sales" }],
    "series": { "field": "country" }
  },
  "data": [
    { "sold_at": "2026-01-04", "country": "France", "amount": 40 },
    { "sold_at": "2026-01-19", "country": "Spain", "amount": 60 },
    { "sold_at": "2026-02-03", "country": "France", "amount": 30 },
    { "sold_at": "2026-02-11", "country": "Spain", "amount": 50 }
  ],
  "options": { "line": { "points": "all" }, "tooltip": { "total": true } }
}
```

## Frequent settings

| Wish                           | `options`                                                                                    |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| Title                          | `{ "title": { "text": "Sales" } }`                                                           |
| Name of an axis                | `{ "axes": { "y": { "title": "Euros" } } }`                                                  |
| Axis from 0, or between bounds | `{ "axes": { "y": { "fromZero": true } } }`, `{ "axes": { "y": { "min": 0, "max": 100 } } }` |
| Logarithmic axis               | `{ "axes": { "y": { "scale": "log" } } }`                                                    |
| Target, threshold              | `{ "references": [{ "axis": "y", "at": 50, "label": "Target" }] }`                           |
| Figures on the marks           | `{ "valueLabels": { "show": "all" } }`                                                       |
| Legend elsewhere, or none      | `{ "legend": { "place": "right" } }`, `{ "legend": { "place": "none" } }`                    |
| Color of one series            | `{ "colorsByName": { "France": "#2f6fde" } }`                                                |
| Smooth lines                   | `{ "line": { "curve": "smooth" } }`                                                          |
| Donut                          | `{ "pie": { "hole": 0.6 } }`                                                                 |
| Zones of a gauge               | `{ "gauge": { "max": 100, "zones": [{ "from": 0, "to": 50, "color": "#16a34a" }] } }`        |

Colors are hexadecimal (`#2f6fde`) or variables of the page (`var(--accent)`), never names. The settings of a kind stand under its name: `options.bar`, `options.pie`, `options.gauge`…

## Draw it

In a page, from a CDN, without anything to install:

```html
<abscisse-chart id="chart" style="height: 20rem"></abscisse-chart>

<script type="module">
  import 'https://unpkg.com/abscisse'

  Object.assign(document.getElementById('chart'), {
    spec: { kind: 'bar', x: { field: 'country' }, y: [{ field: 'amount' }] },
    data: [
      { country: 'France', amount: 75 },
      { country: 'Spain', amount: 60 },
    ],
  })
</script>
```

The other ways, with npm, in Vue or as an HTML element, are in the [quick start](https://sfaut.github.io/abscisse/quick-start/). A chart takes the size of its container, which needs a height.
