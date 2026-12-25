<img src="docs/public/favicon.svg" width="64" height="64" alt="">

# Admin Design System

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/dashboard-dark.png">
  <img src="docs/media/dashboard-light.png" alt="A sample dashboard: sidebar, figures and charts">
</picture>

**[Documentation](https://trungnttb.github.io/admin-design-system/)** · **[Example: ERP Admin](https://trungnttb.github.io/admin-design-system/examples/erp/)** · **[For AI](https://trungnttb.github.io/admin-design-system/llms.txt)**

React components for a whole dashboard: page frame, tables, charts, forms, calendars, chat, and a sample app of 32 screens made of
them. It is a shadcn registry: a project installs the files and owns its copy.

- **Documentation written for AI.** Each component has a markdown page with its rules, a working example and every prop, built from the
  source. `r/ai.json` installs it as a skill for Claude Code; other tools read `llms.txt`.
- **Checked on every pull request**, in Chrome: axe with the WCAG 2.2 AA rules, the contrast of text and of the edge of fields in every preset, Windows' contrast themes, keyboard focus, and a `data-testid` on every control.
- **Light and dark, 8 colour presets, two styles**, labels in Vietnamese, English and Japanese.
- **MIT licence.** See `LICENSE`.

| For | Items |
| --- | --- |
| Every app | `starter`: all of this row except `command-palette`, plus tables, filters, form, form dialog, badge and stat card. Or one by one: `appearance`, `app-shell`, `page-header`, `page-states`, `skeletons`, `feedback` (toasts), `confirm-dialog`, `labels`, `top-bar` (language, branch), `command-palette` |
| Lists | `data-table` (with a column picker and a bar for selected rows), `filters` (filter bar, date range), `status-badge`, `detail-panel`, `kanban`, `tree-view`, `item-list`, `person`, `tag-list`, `media-card` |
| One record | `page-tabs`, `steps`, `activity-timeline`, `inline-edit`, `secret-value`, `copy-button` |
| Working through | `split-view`, `chat`, `month-calendar`, `week-schedule`, `period-stepper` |
| Other pages | `auth` (sign in, sign up, reset), `settings`, `plans`, `action-tile` |
| Entering data | `form`, `form-dialog`, `file-upload`, `image-upload`, `line-items`, `choice-cards`, `segmented-control` |
| Figures | `stat-card`, `charts`, `heatmap`, `meter`, `live-status` |
| Telling people | `notification-center`, `callout` |

Needs React 19, Tailwind CSS v4 and shadcn/ui on Base UI (`npx shadcn@latest init -t vite -b base`).

**Not supported yet:** right-to-left languages, searchable lists of thousands (they hold every choice in memory), and the Next.js App Router, where nobody
has tried it. The components do render on a server.

## Start a project

From the project's folder:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

Without `--overwrite` shadcn stops to ask about files it already put in the project. Add other parts the same way, for
example `r/charts.json`. Each brings what it needs. With Claude Code add `r/ai.json` too.

The address has the newest release. For another one clone this repository beside the project, `git checkout v0.2.0`, and give the relative path
`../admin-design-system/r/starter.json` instead (shadcn does not read `C:/...`).

Decide the project's look in one file, for example `src/appearance-config.ts`:

```ts
import type { AppearanceConfig } from "@/lib/appearance"

export const appearanceConfig: AppearanceConfig = {
  storageKey: "hr.appearance",
  defaults: { preset: "brand", font: "be-vietnam-pro" },
  presets: ["brand", "neutral", "blue"],
}
```

Apply it in `main.tsx`, before the first render:

```tsx
applyAppearance(loadAppearance(appearanceConfig))
// then wrap the app: <AppearanceProvider config={appearanceConfig}><TooltipProvider>…
```

A brand colour goes in the project's `index.css`. It needs 4.5:1 against white; `--brand-dark` is a lighter version for
dark mode, and `--brand-hue` tints the surfaces:

```css
:root { --brand: oklch(0.5 0.14 35); --brand-dark: oklch(0.78 0.12 40); --brand-hue: 35; }
```

`examples/erp/` is a complete app, installed and set up as above. `screens/` has 32 screens to copy: `screens/app.tsx` for the shell,
`screens/payments.tsx` for a table with its filters.

To change another variable write it with `!important`: `:root { --success: … !important }`. The design system's own selectors are stronger than
a plain `:root`. `docs/content/guides/en/theming.md` has more.

Do not edit the installed files: an update replaces them. For a small difference pass `className`. For a bigger one write
the project's own component around the installed one.

Styles start when `applyAppearance()` runs. For pages drawn without it, such as server rendering, put its attributes on
`<html>` by hand: `data-style="default" data-preset="neutral" data-ground="plain" data-glass="on" data-motion="on" data-font="inter" data-radius="md" data-scale="md" data-density="comfortable"`.

## Work on this repository

| Command | What it opens |
| --- | --- |
| `npm ci && npm run docs` | The documentation: guides, and a page for each component |
| `npm run screens` | The 32 sample screens |
| `npm run dev` | The gallery, with every part on one page |
| `npm --prefix examples/erp ci`, then `npm run erp` | ERP Admin, at `localhost:5175/examples/erp/`, and through the menu of the documentation |
| `npm run site -- --serve` | Everything as it is published |

GitHub Actions publishes the site from `main` whenever the version is a release, one without `-dev`.

To add or change a component, `docs/content/guides/en/contributing.md` has the steps, also in the docs site under "Adding a component". With Claude Code, say
what you need in this folder: the skill `update-design-system` goes through source, documentation, checks, version and projects.

To bring a new version into a project, see `docs/content/guides/en/updating.md`.

The components hold no display text. Every label comes in as a prop. `labels` has the common ones ready in Vietnamese, English and Japanese:
`<DataTable labels={uiLabels[locale].dataTable} />`; spread it to change one.

## Contributing, security, licence

`CONTRIBUTING.md` says how to propose a change and `SECURITY.md` how to report a weakness. MIT licence, see `LICENSE`; what comes from others is in
`THIRD_PARTY_NOTICES.md`.
