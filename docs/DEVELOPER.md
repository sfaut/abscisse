# Developer guide: the documentation

How the documentation of Abscisse is made, and what to change to make it say something else. The rules of writing (skeleton of a page, prose, code, charts) are in [`CLAUDE.md`](../CLAUDE.md), section "Pages of the site".

## What there is

| Document            | For whom                                                                  | Where it is read          |
| ------------------- | ------------------------------------------------------------------------- | ------------------------- |
| `README.md`         | who discovers the library, then installs it                               | GitHub, npm               |
| `docs/GUIDE.md`     | who writes a chart, a language model first: from a question to its `spec` | GitHub, the package       |
| `docs/CHANGELOG.md` | who follows the versions; the notes of a release are taken from it        | GitHub, the package       |
| `docs/DEVELOPER.md` | who changes the documentation                                             | GitHub                    |
| `schema.json`       | an editor, a form or a model that checks a chart                          | the package               |
| `site/`             | everyone: quick start, manual, playground                                 | the site, a static folder |

One principle holds them together: **what the library knows is written once, in its sources, and the documents read it**. What is written by hand, a sentence or an example, is checked by a test.

## Where each thing comes from

```
src/contracts/  types and descriptions ─┐
                                        ├─ tools/settingsSchema.ts ─ schema.json ─┬─ tables of the settings
src/settings/   limits and defaults ────┘                                         └─ controls of the playground

tools/uses.ts   typical uses ─┬─ table "Which kind" of docs/GUIDE.md
                              └─ typical uses on the page of each kind

src/messages.ts texts of the messages ─── page "Texts and languages"
src/            the library ───────────── every chart of the site
```

- `schema.json` is written by `npm test -- --run --update`. Without `--update`, the test fails when the file is late.
- The table of the guide is written by `npm test -- --run`: the test fails the first time, corrects the file, and passes the second time.
- The site draws its charts with `src/`, and not with the package on npm: it shows the next version, and comes out with it.

## The site

It is made with [Astro](https://astro.build/) and [Starlight](https://starlight.astro.build/), in a package of its own, `site/`. Nothing runs on a server: `npm run build` writes files.

```
site/
  astro.config.ts       address, sidebar, aliases
  src/
    content/docs/       one page per file (.mdx)
    components/         what the pages show: Example, Choices, Settings…
    examples/           examples shown, whole files
    choices/            values of the settings, one chart each
    schema/             reads schema.json; what each kind takes
    pages/              the home page
    home/               its data and its charts
    playground/         the playground
    markdown/           the pages in Markdown, and llms.txt
    styles/             theme.css: colors and fonts; manual.css: what Starlight draws; home.css
```

### A page

A page is a text in Markdown that calls components:

| Component  | Shows                                                                 | Reads                 |
| ---------- | --------------------------------------------------------------------- | --------------------- |
| `Example`  | a file of code, then, with `chart`, the chart that it draws           | `src/examples/`       |
| `Choices`  | each value of a setting: what to write, then its chart                | `src/choices/`        |
| `Settings` | the table of the settings under a path: values, default               | `schema.json`         |
| `Drawn`    | the table of what a kind takes in `spec`                              | `src/schema/kinds.ts` |
| `Takes`    | the shared settings that a kind takes, and those without effect on it | `src/schema/kinds.ts` |
| `Uses`     | the questions that a kind answers, with the columns to give it        | `tools/uses.ts`       |
| `Messages` | every message, with its code                                          | `src/messages.ts`     |
| `Themed`   | a rule of CSS, and a chart that follows it                            | `src/examples/`       |

### An example

An example is a file that a reader can copy: `src/examples/kinds/bar.js`. `Example` shows it as it is, then runs it in the page as the reader would. Its `import` is taken away, and `document.getElementById('chart')` finds the place under the code.

An example with buttons tells them in comments at its top. `Example` draws them under the chart:

```js
// <button id="sort">Sort</button>
```

### A value of a setting

A value is an object of `src/choices/<page>.ts`: the data, the `spec`, and the options that it writes. `Choices` draws it, and writes above it the options alone, under their path.

```ts
corners: [
  { ...bars, options: { bar: { cornerRadius: 1 } }, initial: true },
  { ...bars, options: { bar: { cornerRadius: 12 } } },
]
```

`initial: true` adds the comment "By default" above the code. A value that belongs to `spec` is given in `written`, in place of `options`.

### The home page

`src/pages/index.astro` puts together the parts of `src/components/home/`, without Starlight. Their data and their charts are in `src/home/`: `rows.ts` (the made-up orders), `sums.ts` (what the choices of the reader give), `questions.ts`, `exchange.ts` (the exchange with an AI, whose errors are asked of the library by the build), `draw.ts` (words of the charts). The charts have the colors that the library gives by default.

### The playground

| File            | Does                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------- |
| `datasets.ts`   | the ready-made data, and the charts to start from on each one                            |
| `form.ts`       | a control for each setting, made from `schema.json`                                      |
| `data.ts`       | reads the data pasted: CSV, cells of a spreadsheet, JSON, objects of a script            |
| `literal.ts`    | reads the values of a script, and never runs it                                          |
| `write.ts`      | writes the chart as a script or as a page                                                |
| `link.ts`       | puts the chart, compressed, in the address of the page, after `#`: no server receives it |
| `openIn.ts`     | sends it to CodePen, JSFiddle or StackBlitz, by a form, at the click                     |
| `tryIt.ts`      | the link "Try it" of each chart of the manual                                            |
| `playground.ts` | holds the chart, and keeps the settings, the data and the code in step                   |

A setting added to the library has its control by itself, unless it takes a list or an object of a new form: what it starts with is then added to `STARTS`, in `form.ts`.

### For a language model

At the end of the build, `src/markdown/integration.ts` writes in `site/dist/`:

- each page of the manual in Markdown, `bar.md` for `bar/`, made from the page built: its tables and its codes are those of the components, and a page has nothing of its own to write;
- `guide.md` and `schema.json`, copies of `docs/GUIDE.md` and of `schema.json`;
- `llms.txt`, which lists them in the order of the menu, each with its `description`.

The build fails when a page is out of the menu, when a code of a page is lost on the way, or when a link leads to no page. The playground stays out: it is used, not read.

## What to do when…

| Change                    | To do                                                                                                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A setting is added        | Its type, with its description, and its rule; `npm test -- --run --update`. Then a section and its values on its page: `tests/choices.test.ts` fails until each value is shown.                                                      |
| A default changes         | Its rule; `npm test -- --run --update`. The tables follow. `initial` moves in `src/choices/`.                                                                                                                                        |
| A kind is added           | Its uses in `tools/uses.ts`, what it takes in `schema/kinds.ts`, its values in `choices/`, its example in `examples/kinds/`, its page and its place in the sidebar, a chart of the playground that draws it, its line in the README. |
| A message changes         | `src/messages.ts`. Then the README and the pages that quote it, found by a search: the tests check only some of these quotes.                                                                                                        |
| A page is added           | Its `.mdx` file, its place in the sidebar of `astro.config.ts`, and its name in `tests/site.test.ts` and `tests/choices.test.ts` when it is about settings.                                                                          |
| A user can see the change | A line in `docs/CHANGELOG.md`, under "Unreleased".                                                                                                                                                                                   |

## What the tests check

| File                       | Refuses                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `tests/documents.test.ts`  | a chart of the README or of the guide that cannot be drawn, a setting that does not exist                          |
| `tests/schema.test.ts`     | a `schema.json` that differs from the types and the rules                                                          |
| `tests/uses.test.ts`       | a typical use that cannot be drawn, a guide that differs from `tools/uses.ts`                                      |
| `tests/site.test.ts`       | an example that does not run, a page that does not say where its settings are, a link of the README without a page |
| `tests/choices.test.ts`    | a value that is not shown, or that changes nothing in the drawing; what a kind takes, when it is wrong             |
| `tests/methods.test.ts`    | a button of the page on methods that does not do what it says                                                      |
| `tests/home.test.ts`       | a choice or a question of the home page that cannot be drawn, orders that do not add up                            |
| `tests/playground.test.ts` | a setting without a control, a kind without data, a chart to start from that fails                                 |

They read the code and the drawing, and see neither a color that clashes nor a text beyond its place: a page is also looked at, by day, by night and on a phone.

## See it, then build it

After `npm install` at the root, then in `site/`:

```
npm run dev           # http://localhost:4321/abscisse/, follows each change
npm run type-check    # types of the components
npm run build         # site/dist/
```

The search is made by the build, and answers in `npm run preview` alone. "Open in" is tried there too, never in a page shown inside a protected frame (`sandbox`): the tab that it opens keeps the restrictions of the frame, and JSFiddle refuses it. The CI runs the tests, the types and the build of the site at each push.

### Online

`.github/workflows/site.yaml` puts the site online when the release of a version is made public: the manual then tells what npm gives. Run by hand (**Actions > Site > Run workflow**), it corrects a page between two versions; the whole of the branch goes online, new settings included.

Two settings of the repository are needed, once: **Settings > Pages > Source** on "GitHub Actions", and, in **Settings > Environments > github-pages**, the tags `v*` among those that can deploy.
