# Line items

Lines within a form that can be added and removed: the goods of an order, the shifts of a week.

Item: `line-items`

## Imports

- `@/components/line-items`: `LineItemsProps`, `LineItems`

## Rules

- The form holds the values, usually with `useFieldArray`. The component takes care of the frame, adding, removing and the focus.
- A new line gets the cursor in its first field. After removing one, the focus goes to the line next to it.
- Pass `shouldFocus: false` to react-hook-form's `append`, because the component moves the focus itself.

## Example: Basic

```tsx
import { useFieldArray, useForm, useWatch } from "react-hook-form"

import { FormField } from "@/components/form-field"
import { LineItems } from "@/components/line-items"
import { NumberInput } from "@/components/number-input"
import { Input } from "@/components/ui/input"
import { uiLabels } from "@/lib/labels"

interface Line {
  name: string
  quantity: number | null
  price: number | null
}
const money = (value: number) => `${new Intl.NumberFormat("vi-VN").format(value)} VND`
const amount = ({ quantity, price }: Line) => (quantity || 0) * (price || 0)

export default function Example() {
  const { control } = useForm<{ lines: Line[] }>({ defaultValues: { lines: [{ name: "Thép tấm SS400", quantity: 40, price: 1_250_000 }] } })
  const { fields, append, remove } = useFieldArray({ control, name: "lines" })
  const lines = useWatch({ control, name: "lines" })
  return (
    <form className="w-full">
      <LineItems
        label="Hàng hóa"
        ids={fields.map((field) => field.id)}
        lineClassName="sm:grid-cols-[minmax(0,1fr)_6rem_12rem]"
        renderLine={(index) => (
          <>
            <FormField control={control} name={`lines.${index}.name`} label="Tên hàng">
              {(props) => <Input {...props} />}
            </FormField>
            <FormField control={control} name={`lines.${index}.quantity`} label="Số lượng">
              {(props) => <NumberInput {...props} locale="vi-VN" />}
            </FormField>
            <FormField control={control} name={`lines.${index}.price`} label="Đơn giá">
              {(props) => <NumberInput {...props} locale="vi-VN" unit="VND" />}
            </FormField>
          </>
        )}
        lineTotal={(index) => money(lines[index] ? amount(lines[index]) : 0)}
        total={`Tổng cộng: ${money(lines.reduce((sum, line) => sum + amount(line), 0))}`}
        onAdd={() => append({ name: "", quantity: null, price: null }, { shouldFocus: false })}
        onRemove={remove}
        labels={uiLabels.vi.lineItems}
      />
    </form>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Lines that are filled in within a form: the goods of an order, the shifts of a week. The form holds the values. */
<LineItems> {
  label: string
  /** One id per line, in order: `fields.map((field) => field.id)` with useFieldArray. */
  ids: string[]
  /** The fields of a line. Each one has a label of its own. */
  renderLine: (index: number) => ReactNode
  /** The amount of a line, already formatted. */
  lineTotal?: (index: number) => string
  /** Under all lines: the sum. */
  total?: ReactNode
  onAdd: () => void
  onRemove: (index: number) => void
  /** Lines that must stay. */
  min?: number // default 1
  /** No more can be added from here on. */
  max?: number // default Infinity
  labels: { add: string; remove: (line: number) => string; line: (line: number) => string; lineTotal?: string }
  /** The columns of the fields: "sm:grid-cols-[minmax(0,1fr)_6rem_12rem]". */
  lineClassName?: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
