# Changelog

The version is also in the first line of `design-system.css`, so a project can see which one it has.
A change that makes a project edit its own code raises the middle number until 1.0.

## Unreleased

Nobody has to edit anything.

- **New: `SelectionBar`**, installed with `data-table`. The actions for selected rows, in the table's toolbar. It keeps its place without a selection, so the table never moves.
- **New: `CopyButton`** (`copy-button`). The icon turns into a tick for two seconds.
- **`DataTable` takes `changed`**: the rows that were just added or changed light up once and fade. Off with reduced motion.
- New labels: `selectionBar` and `copyButton`.

## 0.1.0 (2026-12-24)

First release.

- **47 groups of components** for admin apps, as a shadcn registry: page frame, lists, records, forms, figures, feedback, sign-in and plans. A project installs the source and owns its copy.
- **Skeletons** as high as the real components, for lazy code and for data on its way.
- **Two styles**, Default and macOS, in light and dark, with 8 colour presets, a place for the project's brand colour, and a Theme Customizer.
- **Labels in Vietnamese, English and Japanese.** Components hold no words of their own, and numbers and dates follow the language.
- **Accessibility**: axe with the WCAG 2.2 AA rules, contrast in every preset, keyboard focus and Windows' contrast themes are checked on every pull request, in Chrome.
- **A `data-testid` on every control**, built from ids, so tests keep working in another language.
- **Documentation for AI**: a Claude Code skill that projects install, `llms.txt`, and every component as markdown, all built from the source.
- **A docs site** in three languages, the browser's first, with working examples, 32 sample screens, and ERP Admin, a complete app in `examples/erp/`.
- **A copy for Claude Design** in `claude-design/`.
- The MIT licence.
