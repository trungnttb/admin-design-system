# Toast

A short message about what just happened, with undo if needed.

Item: `feedback`

## Imports

- `@/components/app-toaster`: `AppToaster`
- `@/lib/notify`: `notify`

## Rules

- Put `<AppToaster>` once at the root of the app, then call `notify` anywhere.
- Success leaves by itself. An error stays until it is closed.
- If a step can be undone, do it at once and offer “Undo” instead of asking first.

## Example: Basic

```tsx
import { Button } from "@/components/ui/button"
import { notify } from "@/lib/notify"

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button data-testid="toast-show-success" variant="outline" onClick={() => notify.success("Đã duyệt PO-1042", { label: "Hoàn tác", onClick: () => notify.info("Đã hoàn tác") })}>
        Duyệt đơn
      </Button>
      <Button data-testid="toast-show-error" variant="outline" onClick={() => notify.error("Không gửi được email", { description: "Kiểm tra địa chỉ rồi gửi lại." })}>
        Gửi email
      </Button>
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Render once, at the root. Top centre keeps it clear of the save bar and the top bar's buttons. */
<AppToaster> {
  labels: { region: string; close: string }
}

/** Something finished. Pass an action to offer undo. */
notify.success(message: string, action?: Action)

notify.info(message: string, action?: Action)

/** Stays until closed: an error that disappears by itself is easy to miss. */
notify.error(message: string, options: { description?: string; action?: Action } = {})

interface Action {
  label: string
  onClick: () => void
}
```
