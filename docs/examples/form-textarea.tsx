import { useForm } from "react-hook-form"

import { FormField } from "@/components/form-field"
import { TextareaInput } from "@/components/textarea-input"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const { control } = useForm({ defaultValues: { reason: "Máy cắt 2 hỏng lưỡi, cần thay trước ca chiều." } })
  return (
    <form className="w-full max-w-lg">
      <FormField control={control} name="reason" label="Lý do mua gấp">
        {(props) => <TextareaInput {...props} limit={200} labels={uiLabels.vi.textarea} />}
      </FormField>
    </form>
  )
}
