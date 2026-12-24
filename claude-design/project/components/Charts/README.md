# Charts

A chart with its title, its numbers and a table view: trends, bars, shares and sparklines.

- Pick by question. Over time: line, or bars for up to about twelve periods. Parts of a whole: the share bar with its numbers, never a pie. One figure: StatCard, with a sparkline if the direction matters.
- One vertical axis. Two units need two charts.
- `chart-1` is measured, `chart-2` is what it is compared with. Different kinds of things use `series-1` to `series-5` in order, and keep their colour when a filter hides others.
- Two series or more have a legend. Values show on hover and on keyboard focus, and the table button gives every number.
- Nothing draws itself in.
- Classes: `ui-card`, `ui-chart`, `ui-legend`, `ui-share`. In code: `charts`.
