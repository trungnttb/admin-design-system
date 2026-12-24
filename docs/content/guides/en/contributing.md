## When to add one

When two projects need it, or one uses it on several screens. Until then it stays in the project.

## The steps

1. **Look in shadcn first**: `npx shadcn@latest search @shadcn -q <name>`. If it fits as it is, stop here.
2. **Write it in `registry/`**. Labels come in as props, colours are variables, and the caller holds the state. It takes a `data-testid`, and works with the keyboard and a screen reader ([how](/docs/testing)). Words of one line of business stay out.
3. **Declare it in `registry.json`** with the packages and components it needs. A test fails if one is missing.
4. **Put calculations in a `.ts` file** and test them in `tests/`.
5. **Add its docs page**: an example in `docs/examples/` and an entry in `docs/content/components.ts`, in all three languages. The props come from the source. For the list page, add a small SVG drawing in `docs/previews.tsx`. A test fails if a component has no page or no drawing.
6. **Add it to the gallery** (`gallery/app.tsx`), with a check of what it does in `scripts/check-gallery.mjs`.
7. **Try it on a real screen**, such as one of `examples/erp/`: light, dark, 400px wide, keyboard only, empty, loading and failed.
8. **Update the Claude Design copy** in `claude-design/`.

## Run the checks

```bash
npm run build && npm test && npm run lint && npm run typecheck && npm run check
```

`npm run check` runs headless Chrome and checks contrast in every preset, a 400px screen, the keyboard, the docs pages, and what goes wrong only at an odd moment (`gallery/edge-cases.tsx`). It does not cover Safari, Firefox or a real screen reader. It opens two browsers at once at most.

## Release

Write the change at the top of `CHANGELOG.md`, then run `npm run set-version 0.2.0` with the new version. It writes the version wherever it is needed. Then run `npm run build` and the checks above again. A file that projects no longer need goes under “Removed files” in the changelog, because an update does not delete it.

After the tag `v0.2.0`, run `npm run set-version 0.3.0-dev` and `npm run build`. Without it, a copy taken between two releases looks like a release.

GitHub publishes this site from `main`, but only while the version has no `-dev`. So the address people install from always has a release.

## Let Claude Code do it

Open the `admin-design-system` folder in Claude Code and say what you need, such as “add a purple preset” or “fix Data table and release it”. The skill `update-design-system` in this repository takes it through every step: source, documentation, checks, changelog and the projects.
