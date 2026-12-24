A base for admin apps such as ERP, HR or reporting. Each project has its own colour; layout, states and behaviour stay the same. Someone who knows one app can use the next.

## What is in it

- **Colours and looks**: light, dark, 8 presets, one more for the project's brand colour, and two styles, Default and macOS. People adjust them with the [Theme Customizer](/components/appearance).
- **Components**: 47 groups, from the page frame, tables and forms to charts. See [the full list](/components).
- **Labels in Vietnamese, English and Japanese**, ready to pass to the components. See [Languages](/docs/languages).
- **32 sample screens** in the repository's `screens/` folder: pick one close to yours and copy it.
- **A complete app**: [ERP Admin](/examples/erp/) handles purchase orders, suppliers, stock and shifts on sample data. Its source is in `examples/erp/`.

## How it works

This is a shadcn registry, not an npm package. The install command copies the source into your project, so you can read all of it and nothing depends on a server at run time.

Do not edit the copied files: the next update replaces them. For a small difference pass `className`. For a bigger one write the project's own component around the installed one.

## Know before you choose it

- Made for apps drawn in the browser, such as with Vite. The components also render on a server, and a test proves it, but nobody has tried them in the Next.js App Router. There, use them from files that start with `"use client"`.
- Left-to-right languages only.
- The searchable lists hold all their choices in memory. With a few hundred they are quick; with 5,000 each keystroke takes most of a second. Lists that search on the server are not built yet. `DataTable` can page on the server.
- Checked in Chrome. Safari, Firefox and screen readers are not checked for each change.

## Which component to use

| To do | Use |
| --- | --- |
| A list to work through | [Filters](/components/filters) above a [Data table](/components/data-table) |
| A quick look at one row | [Detail panel](/components/detail-panel) |
| One record | [Page header](/components/page-header), [Steps](/components/steps), [Activity timeline](/components/activity-timeline) |
| Entering data | [Form](/components/form), or [Form dialog](/components/form-dialog) for up to about 10 fields |
| Figures | [Stat card](/components/stat-card), then [Charts](/components/charts) |
| Saying what was just done | [Toast](/components/feedback) |
| Asking before what cannot be undone | [Confirm dialog](/components/confirm-dialog) |
| Mail, conversations | [Split view](/components/split-view) and [Chat](/components/chat) |

The words in the examples are Vietnamese in every language of this site, because they are sample data.
