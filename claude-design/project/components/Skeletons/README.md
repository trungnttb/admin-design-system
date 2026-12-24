# Skeletons

Grey shapes in the place of a component while its data or its code loads.

- As high as the real component, in the final layout, so nothing jumps.
- Data on its way: keep the title and the buttons, grey only what is missing. A whole page on its way: title, figures and table, inside AppShell.
- When loading fails, show PageStates instead.
- Class: `ui-grey` on each bar; give it a width and a height. In code: `skeletons`, or `loading` on DataTable, StatCard and ChartCard.
