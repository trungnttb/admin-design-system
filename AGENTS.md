# Admin Design System: working on this repository

A shadcn registry of admin components, with a docs site, a gallery, sample screens, an example app and a Claude Design copy. Projects
install the files and own their copy, as `examples/erp` does. To *use* the components, read `skills/admin-design-system/SKILL.md`. To *change* them, follow
`.claude/skills/update-design-system/SKILL.md`: source, words, build, checks, projects.

## Where things are

| Folder | What | Edit by hand |
| --- | --- | --- |
| `registry/`, `registry.json` | The components, tokens and hooks: the source of everything else | yes |
| `docs/content/`, `docs/examples/` | Docs text in Vietnamese, English and Japanese, and the examples | yes |
| `gallery/` | Every part on one page, for the checks | yes |
| `screens/` | 32 sample screens | yes |
| `examples/erp/` | A complete app that installs the components like any project. It has its own `AGENTS.md`, packages and checks | yes, except what it installed |
| `claude-design/project/` | The copy shown in Claude Design | yes, except `tokens.json` |
| `r/`, `skills/`, `docs/ai/` | Built by `npm run build` | no |

## Commands

- `npm run docs`: the docs site. `npm run dev`: the gallery. `npm run screens`: the sample app.
- `npm run erp`: the example app. The docs site started beside it links to it.
- `npm run site`: the docs and the ERP as GitHub Pages gets them, in `dist/`; `-- --serve` opens it, `npm run site:check` checks it. The site lies under a path there, so an address outside the router starts with `BASE` from `docs/base.ts`.
- `npm run picture stat-card`: pictures of a component's examples in both styles, light and dark. Run `npm run check docs` first: it uses the built site.
- `npm run build`: rebuilds `r/`, the Claude Design tokens and the documentation for AI. Run it after every change in `registry/` or `docs/`.
- `gallery/edge-cases.tsx` is a page for odd moments and odd data, opened by `scripts/check-edges.mjs`. A bug of that kind gets its check there.
- `npm test && npm run lint && npm run typecheck && npm run check`: all must pass before a commit. `npm run check docs` checks one app: docs about 1 minute, all of them 2 to 3. `check` needs Chrome or Edge, and opens two browsers at once at most. Keep it that way: 18 at once filled the disk. `BROWSERS=1` makes it one.
- GitHub runs all of it for each pull request: `.github/workflows/check.yml`. A server has no mouse and may prefer dark, so `scripts/browser.mjs` fixes both. Keep it that way: a check must not depend on the computer.

## Rules

- Components hold no display text. Labels come in as props; the common ones are in `registry/labels.ts`, in Vietnamese, English and Japanese.
- Colours are the variables in `registry/design-system.css`. A new colour works in light, dark, both styles and every preset at 4.5:1, the edge of a field at 3:1.
- Every component takes `data-testid`, and names its parts with `testId()` from `registry/test-id.ts`: ids only, never labels. A test fails for a control without one, in `registry/` and in `docs/examples/`.
- WCAG 2.2 AA and the WAI-ARIA Authoring Practices. `npm run check` runs axe on the gallery, the screens and the docs. A new dialog or menu gets an `openPart` line in `scripts/check-gallery.mjs`.
- The caller holds the state. Words of one line of business stay out of components.
- Every exported prop that is not obvious has a `/** note */`: it becomes the docs table and what an AI reads.
- Code, comments and commit messages are in English. A comment says what the code cannot, never its history.
- Vietnamese text says what happens, in the words a developer would use. No word-for-word translation.
- No numbers that count up and no charts that draw themselves. Motion is short and off with reduced motion.
- Nothing that has the focus becomes `disabled` by being pressed: use `aria-disabled` and ignore the press. A callback that runs after an `await` is read from a ref.
- `components/ui` is shadcn on Base UI. What differs from Radix is in `docs/content/guides/en/base-ui.md`. In short: `render`, never `asChild`; a link is `<Link className={cn(buttonVariants())}>`, never inside `Button`; a menu item has `onClick`; `DropdownMenuLabel` stands in a `DropdownMenuGroup`; `Select` gets `items`.
- `registry/design-system.css` knows shadcn's buttons by their classes, because they have no attribute for the variant. A test fails when shadcn renames one.
- Between two releases the version ends in `-dev`: `npm run set-version 0.2.0-dev` right after the tag `v0.1.0`. `.github/workflows/pages.yml` publishes only a version without `-dev`, because projects install from the site.
- A new component follows the steps in `docs/content/guides/en/contributing.md`. A release follows its section “Release”.

## Claude Design copy

`claude-design/project/` is a complete Claude Design system. A live copy belongs to one Claude account, so its address is not written here:
ask for it. Somebody may edit the live copy. Then compare its files with the folder, and bring a change of colour or size into
`registry/design-system.css` first, because `tokens.json` is built from it.

## Decisions that are settled

- It serves many projects, not one. `examples/erp` is an example and a proof, never the place where shared code lives.
- Base UI under shadcn, since 0.2.0. It is shadcn's default for new projects. No second version for Radix: 0.1.0 stays there for that.
- Default style first. The macOS style is an option of the same components, chosen in the Theme Customizer.
- The sidebar's icons have the grey of its words. Every table has a paginator.
- `coffee` and `midnight` are whole palettes. The other presets mostly change the main colour.
