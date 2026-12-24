import { zodResolver } from "@hookform/resolvers/zod"
import { vi } from "react-day-picker/locale"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { DateInput } from "@/components/date-input"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { NumberInput } from "@/components/number-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { positiveNumber, requiredDate, requiredText } from "@/lib/form-schema"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const schema = z.object({
  item: requiredText("Nhập tên mặt hàng"),
  price: positiveNumber({ required: "Nhập đơn giá", invalid: "Nhập số lớn hơn 0, ví dụ 25.000" }),
  due: requiredDate({ required: "Chọn ngày cần hàng", invalid: "Nhập ngày như 28/12/2026" }),
  note: z.string(),
})

export default function Example() {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { item: "", price: null, due: "", note: "" },
  })
  return (
    <form noValidate className="grid w-full gap-4" onSubmit={(event) => void handleSubmit(({ item }) => notify.success(`Đã lưu ${item}`))(event)}>
      <FormGrid>
        <FormField control={control} name="item" label="Mặt hàng">
          {(props) => <Input {...props} />}
        </FormField>
        <FormField control={control} name="price" label="Đơn giá">
          {(props) => <NumberInput {...props} locale="vi-VN" unit="VND" />}
        </FormField>
        <FormField control={control} name="due" label="Ngày cần hàng">
          {(props) => <DateInput {...props} locale="vi-VN" calendarLocale={vi} labels={uiLabels.vi.dateInput} />}
        </FormField>
        <FormField control={control} name="note" label="Ghi chú" note={uiLabels.vi.optional}>
          {(props) => <Input {...props} />}
        </FormField>
      </FormGrid>
      <div>
        <Button data-testid="item-save" type="submit">Lưu mặt hàng</Button>
      </div>
    </form>
  )
}
