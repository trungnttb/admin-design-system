# Page states

When there is nothing to show: empty, failed, loading, or a whole page in error.

Item: `page-states`

## Imports

- `@/components/page-states`: `EmptyState`, `ErrorStateProps`, `ErrorState`, `LoadingState`
- `@/components/error-page`: `ErrorPageKind`, `ErrorPageProps`, `ErrorPage`

## Rules

- Empty: say why and what to do next. No orders yet offers to create one, no match offers to clear the filters.
- Failed: say what did not load and offer to try again. No technical message.
- When only one panel fails, keep the rest of the page.

## Example: In a panel

```tsx
import { EmptyState, ErrorState, LoadingState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

export default function Example() {
  return (
    <div className="grid w-full gap-4 [&>*]:rounded-xl [&>*]:border [&>*]:bg-card">
      <div>
        <EmptyState title="Chưa có đơn nào" description="Tạo đơn đầu tiên để gửi duyệt.">
          <Button data-testid="order-add">Tạo đơn</Button>
        </EmptyState>
      </div>
      <div>
        <ErrorState title="Không tải được danh sách đơn" description="Kiểm tra kết nối mạng rồi thử lại." retry={{ label: uiLabels.vi.retry, onClick: () => notify.info("Đang tải lại") }} />
      </div>
      <div className="p-4">
        <LoadingState label={uiLabels.vi.loading} />
      </div>
    </div>
  )
}
```

## Example: A whole page

```tsx
import { ErrorPage } from "@/components/error-page"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <ErrorPage kind="notFound" {...uiLabels.vi.notFound}>
      <Button data-testid="back-to-orders" variant="outline">Về danh sách đơn</Button>
    </ErrorPage>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Say why there is nothing here. The children are the way out: create the first one, or clear the filters. */
<EmptyState> {
  icon?: LucideIcon // default Inbox
  title: string
  description?: string
  children?: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** For content that could not be loaded. For an action that failed, use notify.error. */
<ErrorState> {
  title: string
  /** What the user can do, not the technical message. */
  description?: string
  retry: { label: string; onClick: () => void }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Grey lines in place of a panel's text. Tables have their own loading rows. */
<LoadingState> {
  label: string
  lines?: number // default 3
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Takes the place of a whole page: no such record, no permission, signed out, under maintenance, or the page broke. Inside a page use ErrorState. */
<ErrorPage> {
  kind: ErrorPageKind
  title: string
  /** What the user can do about it. */
  description?: string
  /** The ways out: back to the list, ask for access, reload. */
  children?: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

type ErrorPageKind = "notFound" | "forbidden" | "failed" | "signedOut" | "maintenance"
```
