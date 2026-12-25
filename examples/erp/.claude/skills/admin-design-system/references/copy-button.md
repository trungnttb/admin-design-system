# Copy button

Copies a code, a link or an answer. The icon turns into a tick for two seconds.

Item: `copy-button`

## Imports

- `@/components/copy-button`: `CopyButtonProps`, `CopyButton`

## Rules

- Goes right after the value it copies, such as an order code or a tax number.
- No `notify` when it worked: the icon has changed, and a screen reader reads out `copied`.
- The browser may refuse, for example on a page without https. The button then calls `onError`: say so with `notify.error`, and how to copy by hand.

## Example: Basic

```tsx
import { CopyButton } from "@/components/copy-button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

export default function Example() {
  return (
    <p className="flex items-center gap-1 font-medium">
      PO-1042
      <CopyButton label="Mã đơn PO-1042" value="PO-1042" onError={() => notify.error("Trình duyệt không cho sao chép. Hãy bôi đen mã đơn để sao chép.")} labels={uiLabels.vi.copyButton} />
    </p>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Copies a code, a link or an answer. The icon turns into a tick for two seconds, so no message is needed. */
<CopyButton> {
  /** What is copied, in words: "Mã đơn PO-1042". It names the button. */
  label: string
  /** The text that goes to the clipboard. */
  value: string
  /** The browser refused, for example on a page without https. Say so with notify.error. */
  onError: () => void
  labels: { copy: string; copied: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
