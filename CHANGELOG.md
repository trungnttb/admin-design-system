# Changelog

The version is also in the first line of `design-system.css`, so a project can see which one it has.
A change that makes a project edit its own code raises the middle number until 1.0.

## Unreleased

Nothing yet.

## 0.2.0 (2026-12-25)

**Projects have to edit code.** The components are now built on [Base UI](https://base-ui.com) instead of Radix, as new shadcn projects are. Looks, props, labels and `data-testid`s of the components are as before, apart from what is listed here. A project that wants to stay on Radix stays on 0.1.0.

### How to update

1. Start a branch from a clean working tree.
2. Run `npm install @base-ui/react`: shadcn does not add it to a project that exists. In `components.json` set `"style": "base-nova"`.
3. Install the starter and the other items the project has, with `--overwrite`.
4. Replace the rest of shadcn's files too. They cannot be mixed: `npx shadcn@latest add $(ls src/components/ui | sed 's/\.tsx$//') --overwrite`. If the project edited any of them, make those edits again.
5. Change the project's own code by the table below.
6. `npm uninstall radix-ui`, unless the project's own code uses it. `cmdk` still brings a few Radix packages of its own.
7. Run the type check and the tests. Then **open every menu once**: the lines marked with * compile and fail only when used.

| Before | Now |
| --- | --- |
| `<Button asChild><Link …>` | `<Link className={cn(buttonVariants({ variant }))} …>`. A link inside `Button` would be announced as a button |
| `<Button>` in a form sent the form * | `<Button type="submit">`. Without `type` it is now a plain button and pressing it does nothing |
| `<DialogTrigger asChild><Button>Open</Button>` | `<DialogTrigger render={<Button />}>Open` |
| `<DropdownMenuItem onSelect>` * | `onClick` |
| `DropdownMenuLabel` anywhere * | inside a `DropdownMenuGroup`, or the page goes blank when the menu opens |
| `DropdownMenuCheckboxItem`, `RadioItem` closed the menu * | they leave it open; `closeOnClick` closes it |
| `<Select>` found the label by itself * | `<Select items={…}>`, or it shows the value. `onValueChange` can give `null` |
| `<ToggleGroup type="single" value="a">` | `<ToggleGroup value={["a"]}>`, and `onValueChange` gives an array |
| `onOpenAutoFocus`, `onCloseAutoFocus` | `initialFocus`, `finalFocus` |
| `onEscapeKeyDown`, `onInteractOutside` | `onOpenChange(open, details)` with `details.reason` and `details.cancel()`; `disablePointerDismissal` |
| `data-[state=open]:`, `data-[state=checked]:`, `data-[state=active]:` * | `data-open:`, `data-checked:`, `data-active:` |
| `<Calendar>` moved between days with the arrow keys * | add `components={{ DayButton: CalendarDay }}`. `DateInput` and `DateRangePicker` do it themselves |
| `--radix-popover-trigger-width` * | `--anchor-width` |
| `renderLink={({ href, children }) => …}` * | pass the rest on, `({ href, ...rest }) => <Link to={href} {...rest} />`: the back link of `PageHeader` gets its look through `className` |
| `onBlur={(event) => …}` on `ComboboxInput`, `MultiComboboxInput` | `onBlur={() => …}`: the focus may leave from the list |

### What tests may notice

- Every `data-testid` is still there.
- `SegmentedControl` is a group of buttons: read `aria-pressed`, not `aria-checked` or `role="radio"`. A screen reader says which button is pressed, and no longer “1 of 4”.
- The `id` of a `Checkbox` or `Switch` is on a hidden input beside it. Find the control by its `data-testid` or its role: `#id` finds the hidden one.
- `data-state` is gone from shadcn's parts, such as switches and tabs. Read the ARIA attributes, or `data-open`, `data-checked`, `data-active`.
- A closed select keeps its list on the page, hidden: expect it not to be visible, not to be gone.
- `Button` has no `data-variant` or `data-size` any more.

### New

- **`SelectionBar`**, installed with `data-table`. The actions for selected rows, in the table's toolbar. It keeps its place without a selection, so the table never moves.
- **`CopyButton`** (`copy-button`). The icon turns into a tick for two seconds.
- **`DataTable` takes `changed`**: the rows that were just added or changed light up once and fade. Off with reduced motion.
- **The menu of `AppShell` marks one item**: the page that is open. The item above it is only bold, and gets the mark when the sidebar is folded to icons. Before, both had a background, and `aria-current`.
- **An open submenu of `AppShell` no longer makes the menu scroll sideways** where scrollbars are always visible.
- **A guide on Base UI**, also in the skill for AI, which otherwise writes Radix from memory.
- New labels: `selectionBar` and `copyButton`.
- **`page-agent`**, on trial. Lets an AI use the pages of the running app: it reads the controls by their `data-testid`, does several steps in one call, and asks a person before a button marked with `data-agent-confirm`. The guide “Let an AI use the app” says how, and what was measured.
- **`ConfirmDialog` marks its confirm button** with `data-agent-confirm`, and `SecretValue` its value with `data-agent-secret`. Nothing changes without `page-agent`.
- **A prompt that lets an AI install the design system**, on the home page and in the installation guide. The skill for AI says what to check and report when the work is done.
- Most examples say what to press and what happens then.

### Removed files

None.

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
