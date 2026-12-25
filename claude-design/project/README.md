# Admin Design System

One base for every admin app: ERP, HR, reporting, back office. Each project brings its own colour; layout, states and
behaviour stay the same, so a person who knows one app can use the next.

## Use it for a project

1. Pick the project's colour: one of the eight presets, or its brand colour as `primary`. Change nothing else.
2. Build screens from the components here. Their classes are in `components/bundle.css`, and each preview is markup to copy.
3. Draw light and dark. Every colour token has both values.

The React version is a shadcn registry with the same names, so a design made here maps one to one onto code. The code is
the source: change a token there first, then update this copy.

## Which component

- A list to work through: FilterBar above DataTable. A quick look at one row: DetailPanel.
- Mail, conversations, tickets: SplitView. Events: MonthCalendar.
- Records known by their picture: MediaCard. Shifts and classes by week: WeekSchedule, with PeriodStepper above it.
- One record: PageHeader, then Steps for its process and ActivityTimeline for its past. PageTabs when it has several sections.
- Entering data: Form, with FileUpload for files, ImageUpload for one picture and LineItems for the goods of an order. One choice: SegmentedControl, or ChoiceCards when each needs a line of explanation. Up to about ten fields: FormDialog, over the list. One small value: InlineEdit. Settings that apply at once: SettingGroup.
- Figures: StatCard, then Charts. How full something is, or a short ranking: Meter. When the figures were taken: LiveStatus. Pay: SecretValue. A code people paste elsewhere: CopyButton. Patterns by day or hour: Heatmap.
- Tasks people come to a page for: ActionTile. Before signing in: AuthLayout. Prices: PlanCard.
- Stages people move work through: Kanban. Groups inside groups: TreeView.
- Telling people: Toast for what they just did, Callout for what stays true about the page, NotificationCenter for what waits, ConfirmDialog before what cannot be undone, ErrorPage when a whole page cannot be shown. While something loads: Skeletons.

## Layout

- Every screen sits in AppShell, except those in AuthLayout. The page title is a noun, with the page's one main action beside it.
- A dashboard starts with what needs attention (StatCard), then trends, then the list to act on.
- Panels are 16px apart with 16px padding. Page padding is 24px, or 16px under 768px.
- Edges are 1px `border`, those of fields 1px `field`. Shadows only on things that float: menus, dialogs, the floating top bar.

## Colour

- `primary` marks one main action, the selected option and the first chart series. Most of a screen is ground, text and borders.
- Status has four tones that never change with the preset: `neutral`, `success`, `warning`, `danger`. Text goes on its own `-soft` ground.
- `chart-1` is the thing measured, `chart-2` what it is compared with. Different kinds of things use `series-1` to `series-5`, in order.
- A brand colour needs 4.5:1 against white in light mode. For dark mode give a lighter version.

## Type

- Inter by default. Be Vietnam Pro and IBM Plex Sans are the alternatives; all three have every Vietnamese letter.
- Seven styles, 12 to 24px. Weight does more than size: 600 for titles and figures, 500 for names and buttons, 400 for the rest.
- Sentence case everywhere, never capitals. Numbers in columns use tabular figures.

## Words

- Say what happens, with the number: "Quá hạn duyệt 2 ngày", "Đơn này dùng 78% ngân sách còn lại".
- Buttons are verbs with their object: "Duyệt 3 đơn". After the action, say it was done and offer "Hoàn tác".
- An empty list says why it is empty and what to do next.
- Dates are 22/12/2026 and money is 186.400.000 VND in Vietnamese; use the reader's own format in other languages.

## Motion

- Motion shows where something came from or that it changed. It is short: about 0.1s for a switch, 0.15 to 0.25s for menus and panels, up to 0.4s for a toast.
- Nothing people do all day is animated: sorting, paging, typing, switching tabs. Numbers never count up and charts do not draw themselves in.
- Everything still works, and reads the same, with reduced motion.

## Page ground

By default the page and its cards are both white. A project can choose a light grey page (#f2f4f8 with the blue preset, dark
#0a0c11) with white cards (dark #1b1e24) and stronger lines, for screens that look pale. ERP Admin does, with the blue preset.

## Coffee and Midnight

Two presets are whole palettes: they change every ground, line and word, not only the main colour. Status colours stay.

| | Light: page, card, words, main | Dark: page, card, words, main |
| --- | --- | --- |
| Coffee ("Cà phê") | #f4ede4, #fffcf7, #2e211a, #6f4a32 | #150f0c, #1a110b, #e7e4e2, #e18845 |
| Midnight ("Xanh đêm", from One Dark Pro) | #f0f0f1, #fdfdfd, #383a42, #2f66d8 | #21252b, #282c34, #d7dae0, #61afef |

## macOS style

An alternative look that users can choose; draw the default one unless asked. It follows macOS 27: capsule buttons, segments
in a grey track, striped table rows 40px high. The neutral preset becomes system blue: #1e6ef4 for fills with white text,
#0091ff for focus rings in dark. Icons in the sidebar have the grey of its words. The current menu item and the highlighted item of an open menu are filled with it.

- Whatever the colour, page and cards keep the greys of the system: #ffffff in light, #1c1c1e and #242426 in dark. A filled control has a strong colour with white words in both.
- Glass is for what floats: sidebar, top bar, menus, dialogs, toasts. Cards, tables and forms are solid.
- Behind the sidebar is a soft wallpaper in the hue of the chosen colour, so the glass has something to let through.
- Shadows have layers: a hairline, a tight one and a wide one. Menus are 12px round, dialogs 16px. No blur over the page behind a dialog.
- Menus and dialogs open on a short spring, 0.34s and 0.42s, and leave in 0.14s. Each user can turn off glass and motion.

## Icons

Lucide, outline, 2px stroke: 14px in badges, 16px in buttons and menus, 20px in stat cards. No emoji and no filled icons.
There is no logo here. Each project puts its own mark in the sidebar's square.
