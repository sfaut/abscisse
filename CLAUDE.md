# Abscisse

Charts drawn in SVG from data and a short description: a library for a plain page, Vue, or an HTML element. It comes from [Prisme](https://github.com/sfaut/prisme), and knows nothing of it.

`README.md` is for the developer who uses it, `GUIDE.md` for a language model that writes charts, `CHANGELOG.md` for who follows its versions. The decisions taken so far, and the course of the work, are in Prisme: `docs/roadmaps/ABSCISSE.md`, `ABSCISSE-KINDS.md` and `ABSCISSE-OPENING.md`, `docs/ideas/ABSCISSE-NAMES.md`.

## Rules

1. **One name per notion, one notion per name**, public and internal.
2. **Never a wrong chart**: what cannot be drawn shows a message, which says what to give.
3. **D3 computes, Abscisse draws**, and the core knows no wrapper. ESLint checks both.
4. **Modern JavaScript only**: ES modules, ES2023.
5. A setting is added to the types, to `schema.json` and to `checkChart` together: a test compares them.
6. Every example shown (README, guide, site) is run by a test.
   In the pages of the site, the prose is abstract: it states the principle, and never speaks of the data of the example. The code shows, and a comment in the code makes clear what needs it.
7. A change that a user can see gets its line in `CHANGELOG.md`, under "Unreleased", in the same commit. The changelog and the releases have the format of those of Prisme: 🚀 Launch, a short paragraph written with the version, then, when they have something to say, ✨ New features, 💥 Breaking changes, 🗑️ Removed features, 🐞 Bug fixes, 🔒 Security, ⚙️ Internal improvements and 📝 Documentation. A line opens with its subject ("Legend: …").
8. In v0.x, a minor version may change the API: its notes say how to follow.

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
