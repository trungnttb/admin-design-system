# ERP Admin

The example app of the [Admin Design System](../../README.md), [online here](https://trungnttb.github.io/admin-design-system/examples/erp/). It installs the components as any project does.

Admin dashboard for an ERP: React, Vite, Tailwind CSS v4 and shadcn/ui (Base UI). It covers dashboards,
payments, purchasing, mail, messages, tasks, users, a calendar and settings, on sample data held in memory.

```bash
npm ci
npm run dev
npm test && npm run typecheck && npm run lint && npm run check
```

| Part                                                                | Where                                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Design system (installed from `../../r`, do not edit here) | `src/design-system.css`, `src/lib/appearance.ts`, `src/components/*.tsx` |
| This app's default look and offered colours                         | `src/appearance-config.ts`                                               |
| Frame of every page: menu, top bar, search                          | `src/layout/app-layout.tsx`                                              |
| Routes                                                              | `src/App.tsx`                                                            |
| Purchasing text, Vietnamese, English and Japanese                   | `src/i18n/messages.ts`                                                   |
| What the whole app shares: language and branch, page names, menu    | `src/app/`                                                               |
| Every other screen, with its text and sample data                   | `src/screens/`, `src/screens/text/`, `src/screens/data/`                 |
| Order rules: late, over budget, filters                             | `src/orders/logic.ts`                                                    |
| Order state, to be replaced by API calls                            | `src/orders/orders-provider.tsx`                                         |
| Supplier rules and state                                            | `src/suppliers/logic.ts`, `src/suppliers/suppliers-provider.tsx`         |

GitHub runs all of these for every pull request (`.github/workflows/check.yml` of the repository). `npm run check` opens this app's pages in a
browser with `scripts/browser.mjs` of the design system, so run `npm ci` in the repository's root as well.

Every control has a `data-testid`, built from ids and never from words. `tests/test-ids.test.ts` finds one that is missing, and
`npm run check` runs axe on every page. The names are explained in `.claude/skills/admin-design-system/references/guide-testing.md`.

"Today" is fixed at 2026-12-22 (`SAMPLE_TODAY`) so that the sample orders keep their status.

Open `/suppliers/NCC-090` to see the page for a record the user may not view.

`src/screens/` started from the sample screens of `../../screens` and goes its own way: nothing is copied back or forth.
Text lives in two shapes: purchasing uses keys in `src/i18n/messages.ts`, the other screens use a table per screen in `src/screens/text/`.
Page names come from one place, `src/app/shell-text.ts`, which takes those of purchasing from the messages.
