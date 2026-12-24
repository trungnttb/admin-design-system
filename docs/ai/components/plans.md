# Plans

Price cards and a table that compares the plans.

Item: `plans`

## Imports

- `@/components/plans`: `PlanCardProps`, `PlanCard`, `FeatureList`, `PlanTableProps`, `PlanTable`

## Rules

- Four plans at most, one of them recommended.
- A price has its currency and period. Say whether VAT is included.

## Example: Basic

```tsx
import { PlanCard } from "@/components/plans"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <PlanCard name="Cơ bản" description="Cho nhóm nhỏ" price="490.000 VND" period="mỗi tháng" features={["5 người dùng", "1 chi nhánh"]} action={<Button data-testid="plan-choose-basic" variant="outline">Chọn gói Cơ bản</Button>} />
      <PlanCard
        name="Doanh nghiệp"
        description="Cho công ty nhiều chi nhánh"
        price="1.900.000 VND"
        period="mỗi tháng"
        badge="Phù hợp nhất"
        features={["50 người dùng", "Không giới hạn chi nhánh", "Duyệt nhiều cấp"]}
        action={<Button data-testid="plan-choose-business">Chọn gói Doanh nghiệp</Button>}
      />
    </div>
  )
}
```

## Example: Comparison table

```tsx
import { PlanTable } from "@/components/plans"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <PlanTable
      label="So sánh các gói"
      plans={[
        { id: "basic", name: "Cơ bản", price: "490.000 VND", period: "mỗi tháng", action: <Button data-testid="plan-choose-basic" variant="outline">Chọn gói Cơ bản</Button> },
        { id: "business", name: "Doanh nghiệp", price: "1.900.000 VND", period: "mỗi tháng", badge: "Phù hợp nhất", action: <Button data-testid="plan-choose-business">Chọn gói Doanh nghiệp</Button> },
      ]}
      rows={[
        { label: "Người dùng", values: ["5", "50"] },
        { label: "Duyệt nhiều cấp", values: [false, true] },
      ]}
      labels={{ feature: "Tính năng", price: "Giá", included: "Có", notIncluded: "Không có", choose: "Chọn gói" }}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
<PlanCard> {
  name: string
  description?: string
  /** Formatted, with its currency. */
  price: string
  /** "mỗi tháng" */
  period?: string
  features: string[]
  /** Marks the one plan to recommend: "Phù hợp nhất". */
  badge?: string
  /** One button. The recommended plan has the primary one. */
  action: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<FeatureList> {
  features: string[]
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** For comparing plans feature by feature. */
<PlanTable> {
  label: string
  plans: { id: string; name: string; price: string; period?: string; badge?: string; action: ReactNode }[]
  /** One value per plan, in the same order. True and false become a tick and a dash. */
  rows: { label: string; values: (string | boolean)[] }[]
  labels: { feature: string; price: string; included: string; notIncluded: string; choose: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
