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
