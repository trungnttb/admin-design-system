# Contributing

Thank you for helping. A bug report with the steps to repeat it is as welcome as code.

## Before you start

- For a new component open an issue first. It is added when two projects need it, or one uses it on several screens.
- Look in shadcn/ui before writing one: `npx shadcn@latest search @shadcn -q <name>`.

## Make a change

1. `npm ci`. Node 24 or newer, and Chrome or Edge for the checks.
2. Change the source in `registry/`, and the docs in `docs/content/` and `docs/examples/`. Never edit `r/`, `skills/` or `docs/ai/`: they are built.
3. For a bug, first write the check that fails because of it.
4. Run what the pull request will run:

```bash
npm run build && npm test && npm run lint && npm run typecheck && npm run check
```

`examples/erp` is an app of its own, with its own `npm ci`, `npm test` and `npm run check`. When a component changes, install it there again:
`cd examples/erp && npx shadcn@latest add ../../r/<item>.json --overwrite`.

`docs/content/guides/en/contributing.md` has every step for a component, and `AGENTS.md` the rules that all of them follow: no words inside a component,
colours only as variables, a `data-testid` on every control, WCAG 2.2 AA.

## Languages

Docs and labels exist in Vietnamese, English and Japanese. Write the ones you know. For the others put
the English text in their place, or the checks fail, and name them in the pull request.

## Pull requests

One change each. Say what someone using the component will notice, and whether projects have to edit their code.
