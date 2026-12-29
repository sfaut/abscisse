# Abscisse

Charts drawn in SVG from data and a short description: a library for a plain page, Vue, or an HTML element. It comes from [Prisme](https://github.com/sfaut/prisme), and knows nothing of it.

`README.md` is for the developer who uses it, `docs/GUIDE.md` for a language model that writes charts, `docs/CHANGELOG.md` for who follows its versions, `docs/DEVELOPER.md` for who changes this documentation, and the site (`site/`) for all of them: quick start, manual, playground. The documents are in `docs/`, but for `README.md`, `LICENSE` and this file, which GitHub, npm and Claude Code look for at the root. The decisions taken so far, and the course of the work, are in Prisme: `docs/roadmaps/ABSCISSE.md`, `ABSCISSE-KINDS.md` and `ABSCISSE-OPENING.md`, `docs/ideas/ABSCISSE-NAMES.md`.

## Rules

1. **One name per notion, one notion per name**, public and internal.
2. **Never a wrong chart**: what cannot be drawn shows a message, which says what to give.
3. **D3 computes, Abscisse draws**, and the core knows no wrapper. ESLint checks both.
4. **Modern JavaScript only**: ES modules, ES2023.
5. A setting is added to the types, to `schema.json` and to `checkChart` together: a test compares them.
6. Every example shown (README, guide, site) is run by a test.
7. **A change goes with every document that speaks of it**, in the same commit: `README.md`, `docs/GUIDE.md`, the pages of the site, the comments of the types, this file. Two documents never say two things of one behaviour.
8. A change that a user can see gets its line in `docs/CHANGELOG.md`, under "Unreleased", in the same commit. The changelog and the releases have the format of those of Prisme: 🚀 Launch, a short paragraph written with the version, then, when they have something to say, ✨ New features, 💥 Breaking changes, 🗑️ Removed features, 🐞 Bug fixes, 🔒 Security, ⚙️ Internal improvements and 📝 Documentation. A line opens with its subject ("Legend: …").
9. In v0.x, a minor version may change the API: its notes say how to follow.

## Pages of the site

The page "Axes and fixed lines" (`site/src/content/docs/axes.mdx`) is the model of every page on settings. All have its skeleton, in this order:

1. **What it is, and where it is written**: a sentence or two, with the whole path of every setting in the object (`options.axes.x`, `options.references`, `spec.x.label`).
2. **Which charts take it**, and which leave it aside. A test measures it, never the memory of who writes.
3. **A whole example**, `site/src/examples/options/<page>.js`, or `kinds/<page>.js` for a kind: data, `spec`, `options` and the call, with the settings in their place in the object and lit in the code, then its chart.
4. **A section per setting**: its text names the setting and says what it does, then `Choices` shows every value.
5. **"All the settings"**, last: before each table, the whole path again ("Of an axis, in `options.axes.x` or `options.axes.y`:"), then `Settings`.

`tests/site.test.ts` checks the paths, the example and the end of each page listed in `SHARED` and `KINDS`: a new page is added there.

The page of a kind has the same skeleton, on the model of `bar.mdx`, with an introduction in four parts:

1. What the chart is good at, then the places: what is drawn (`spec.x`, `spec.stack`…) and the look (`options.bar`).
2. **Its typical uses** (`Uses`): the questions it answers and, for each one, what `x`, `y` and `series` hold, with the settings it needs.
3. The shared settings that it takes, with a link to each page (`Takes`), and those without effect.
4. Its whole example.

Its sections go from the data to the look: what gives the marks, the dates, the series, the ways to arrange them, then the settings under its name. A choice of `spec` is `written`, under a block titled `spec`. The last tables are two: "Of what is drawn, in `spec`:" (`Drawn`) and "Of the look, in `options.bar`:" (`Settings`).

The uses have one source, `tools/uses.ts`, which also writes the table of `docs/GUIDE.md` for an AI that picks a chart: `tests/uses.test.ts` draws each one and refuses a guide that differs. What a kind takes is in `site/src/schema/kinds.ts`, measured by `tests/choices.test.ts`: a key without a visible effect on a kind is not on its page.

The pages "Quick start", "Your data" and "Sources" tell a course instead: they keep the rules below, not the skeleton.

### Prose

- It is abstract: it states the principle, and never speaks of the data of the example. The code shows, and a comment in the code makes clear what needs it.
- Short sentences, one idea each, that say what a thing is or does before what it is not.
- A section on a setting names it between backquotes, with what each value does; the title of the section says the need in plain words ("Labels without room").
- A setting that only some charts take says which ones in its section.
- Nothing of the inside of the library (D3, the layers), and no format imposed where several are taken: data are not "JSON".
- The path is written whole wherever a table or an introduction places a setting. The sentence is always the same: "Of a title, in `options.title` or `options.subtitle`:".

### Code

- A simple, whole example comes before the general code, and can be copied as it is.
- The same small data from page to page: months, cups, shops. A second measure or a series only when the setting needs it.
- What the page is about is lit (`mark`), and nothing else.
- An example that is used, with a button or a text beside the chart, tells them in comments at its top (`// <button id="sort">…</button>`): `Example` draws them under the chart, and each `id` is alone in its page. `tests/methods.test.ts` presses them.
- The block of a value holds what to write there and no more, titled with its path (`options.axes.y`). "By default" is on it only when every line of it is the default.
- Modern JavaScript, real languages of the site (JavaScript, SQL, HTTP, CSS), each with its own colors. Nothing scrolls sideways.

### Charts

- One per row, never two, under the block of code that gives it.
- Every value of a setting has its own, even if that makes many. Two charts of a group must differ at the width of the site: the data are chosen for it, and a test checks it. On the page of a kind, every value but the default one changes the drawing.
- A setting that takes a list is shown with one item, then with several.
- What is read under the pointer is shown at rest (`point`), and the live chart answers over it.
- A fixed size stays under 340 pixels wide, that of a phone.
- A chart stands in an element `not-content`, or Starlight spaces what is inside.

### Tables and look

- Tables are plain, one row per item: setting, every possible value, default. They come from `schema.json` (`Settings`) when it knows them.
- No shadow, no frame around a chart, nothing huge. The colors come from `theme.css`, and what Starlight draws is redrawn in `manual.css`.
- A change of look goes through the skill `frontend-design`.

### Home page

- It has its own look (`site/src/pages/index.astro`, `site/src/styles/home.css`), drawn from the colors of the manual: a part of the page is a component of `site/src/components/home/`, and what it draws is in `site/src/home/`.
- What it shows is true: the errors of the exchange with an AI are those that `checkChart` gives when the page is built, and the orders add up to the figures of the months. `tests/home.test.ts` draws every chart that a reader can ask for.
- Nothing internal, and no editor: the editor is the playground, the code is in the manual.

### Playground

- Every setting of `schema.json` has its control, made from the schema (`site/src/playground/form.ts`); every kind starts from a dataset (`datasets.ts`). The tests refuse a setting or a kind that is forgotten.
- What is written there is read, never run. The link holds the data, and the page says so.
- What is done with the chart stands under it, in three lines: copy, save, open in. A service (`openIn.ts`) receives a form at the click alone, and is tried for real before it is offered.
- A chart of the manual opens in it by "Try it", beside the name of its code (`tryIt.ts`), unless it needs a function or a source.

### Before a page is shown

- All the checks pass, and `tests/choices.test.ts` and `tests/site.test.ts` know the page: its values, the charts it names, its places.
- It is in the sidebar of `site/astro.config.ts`, so that "Previous" and "Next" lead to it.
- It is looked at whole, by day, by night and on a phone 390 pixels wide, without anything beyond the window.
- It is compared with the page on axes, part by part. The maintainer approves the first page of a new kind before the others are written.

## Languages

The repository is in English: code, comments, documents, commit messages, tickets. Conversations with the maintainer are in French. Documents and comments state the decisions directly, without saying who took them.

## Commands

```
npm test -- --run        # Vitest
npm run type-check       # tsc
npm run lint             # ESLint, which fixes the files
npm run format           # Prettier
npm run build            # dist/, with the single file and the declarations
npm run examples         # page of examples, served from the sources
```

All of them pass before a commit, except the last one.

In `site/`, a package of its own, never part of the one on npm:

```
npm run dev              # site on http://localhost:4321/abscisse/, drawn by the sources of the library
npm run type-check       # astro check, types of the components
npm run build            # site/dist, which GitHub Pages serves
```

An example of the site is a file of `site/src/examples/`, shown by the component `Example` and run by `tests/site.test.ts`. The values of a setting are in `site/src/choices/`, shown by `Choices` one chart each, and `tests/choices.test.ts` refuses a page that forgets one; the tables of the settings are read from `schema.json`.

## Git

Exception to the general "read-only" directive: in this repository, Claude Code makes the commits, and creates, merges and deletes local branches.

- One commit = one reason for change. Messages in English, in the imperative mood, starting with a capital letter, without a trailing period.
- Each change on a local branch, with an English name, merged into `master` with `--no-ff`, then deleted. A branch that is not merged is only deleted with the agreement of the maintainer.
- **No push, no tag and no release without the agreement of the maintainer**, given for that one. No history rewriting.

A version is published from its tag `vX.Y.Z`, that of `package.json`: `.github/workflows/publish.yaml` hands the package over to npm, where it waits for the approval of the maintainer, and drafts the release on GitHub, made public after it.
