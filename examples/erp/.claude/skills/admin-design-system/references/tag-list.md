# Tag list

Several short values in one cell. What does not fit is behind “+3”.

Item: `tag-list`

## Imports

- `@/components/tag-list`: `Tag`, `TagListProps`, `TagList`
- `@/components/status-badge`, types only: `StatusTone`

## Rules

- For groups, labels and skills. The status of a record is a Status badge.
- In a table show two at most, so that all rows have the same height.

## Example: Basic

```tsx
import { TagList } from "@/components/tag-list"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <TagList
      label="Nhóm hàng của Thép Minh Khoa"
      labels={uiLabels.vi.tagList}
      tags={["Thép tấm", "Thép hộp", "Inox", "Gia công cắt", "Vận chuyển"].map((label, index) => ({ id: `g${index + 1}`, label }))}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Several short values in one place, such as a cell of a table, without making the row taller. */
<TagList> {
  /** What the tags are, for screen readers: "Nhóm hàng của Thép Minh Khoa". */
  label: string
  tags: Tag[]
  /** How many to show. The rest open from a button that counts them. */
  max?: number // default 2
  labels: { more: (count: number) => string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface Tag {
  id: string
  label: string
  tone?: StatusTone
}

type StatusTone = "neutral" | "success" | "warning" | "danger"
```
