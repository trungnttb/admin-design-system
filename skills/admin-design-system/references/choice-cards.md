# Choice cards

One choice out of a few, each with a line that explains it.

Item: `choice-cards`

## Imports

- `@/components/choice-cards`: `Choice`, `ChoiceCardsProps`, `ChoiceCards`

## Rules

- For a choice that needs its explanation. When the names say enough, use a Segmented control or a SelectInput.
- It goes in a FormField like any other. `label` has the same words as the field's label.
- Disable a choice that is not open, and say why in its explanation.

## Example: Basic

```tsx
import { Truck, Warehouse } from "lucide-react"
import { useForm } from "react-hook-form"

import { ChoiceCards } from "@/components/choice-cards"
import { FormField } from "@/components/form-field"

export default function Example() {
  const { control } = useForm<{ delivery: "" | "ship" | "pickup" }>({ defaultValues: { delivery: "ship" } })
  return (
    <form className="w-full">
      <FormField control={control} name="delivery" label="Cách nhận hàng">
        {(props) => (
          <ChoiceCards
            {...props}
            label="Cách nhận hàng"
            options={[
              { value: "ship", label: "Nhà cung cấp giao", description: "Giao tới kho Bình Dương trong 3 ngày", icon: Truck },
              { value: "pickup", label: "Tự đến lấy", description: "Lấy tại kho của nhà cung cấp, không tính phí", icon: Warehouse },
            ]}
          />
        )}
      </FormField>
    </form>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** One choice out of two to six that need a line of explanation each. Takes what FormField gives. */
<ChoiceCards> {
  /** The question, for screen readers. The same words as the field's label. */
  label: string
  options: Choice<Value>[]
  /** Empty while nothing is chosen. */
  value: Value | ""
  onChange: (value: Value) => void
  /** Side by side from 640px on. */
  columns?: 1 | 2 | 3 // default 2
  id?: string
  name?: string
  onBlur?: () => void
  ref?: Ref<HTMLInputElement>
  disabled?: boolean // default false
  aria-invalid?: boolean
  aria-required?: boolean
  aria-describedby?: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface Choice<Value extends string> {
  value: Value
  label: string
  /** What this choice means, in one line. */
  description?: ReactNode
  icon?: LucideIcon
  disabled?: boolean
}
```
