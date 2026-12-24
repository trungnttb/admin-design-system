# Heatmap

Busy and quiet spots: the stronger the colour, the higher the number.

Item: `heatmap`

## Imports

- `@/components/heatmap`: `HeatmapProps`, `Heatmap`

## Rules

- For spotting a pattern, such as busy Monday mornings. To compare exact numbers use Data table.

## Example: Basic

```tsx
import { Heatmap } from "@/components/heatmap"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <Heatmap
      label="Số đơn tạo theo ngày và giờ"
      rows={["T2", "T3", "T4", "T5", "T6"]}
      columns={["8h", "10h", "12h", "14h", "16h", "18h"]}
      values={[
        [1, 6, 9, 4, 7, 5],
        [0, 5, 8, 3, 9, 6],
        [2, 7, 11, 5, 8, 4],
        [1, 4, 9, 4, 10, 7],
        [0, 8, 12, 2, 5, 1],
      ]}
      formatValue={(value) => `${value} đơn`}
      labels={uiLabels.vi.heatmap}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Where the busy spots are in a grid. One colour, five steps, and each cell's number on hover. */
<Heatmap> {
  label: string
  /** Names of the rows, such as weekdays. */
  rows: string[]
  /** Names of the columns, such as hours. */
  columns: string[]
  /** values[row][column]. One that is missing counts as 0. */
  values: number[][]
  formatValue: (value: number) => string
  labels: { less: string; more: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
