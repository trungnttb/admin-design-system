import { useForm } from "react-hook-form"

import { ComboboxInput } from "@/components/combobox-input"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { MultiComboboxInput } from "@/components/multi-combobox-input"
import { SelectInput } from "@/components/select-input"
import { uiLabels } from "@/lib/labels"

const options = (...names: string[]) => names.map((name) => ({ value: name, label: name }))

export default function Example() {
  const { control } = useForm({ defaultValues: { unit: "Kg", vendor: "", groups: ["Thép"] as string[] } })
  return (
    <form className="w-full" onSubmit={(event) => event.preventDefault()}>
      <FormGrid>
        <FormField control={control} name="unit" label="Đơn vị tính">
          {(props) => <SelectInput {...props} options={options("Kg", "Cuộn", "Thùng")} />}
        </FormField>
        <FormField control={control} name="vendor" label="Nhà cung cấp" hint="Gõ không dấu cũng tìm được">
          {(props) => <ComboboxInput {...props} options={options("Thép Minh Khoa", "Bao bì Lộc Thịnh", "Hóa chất Đông Lâm")} labels={uiLabels.vi.combobox} />}
        </FormField>
        <FormField control={control} name="groups" label="Nhóm hàng">
          {(props) => <MultiComboboxInput {...props} options={options("Thép", "Bao bì", "Hóa chất")} labels={uiLabels.vi.combobox} />}
        </FormField>
      </FormGrid>
    </form>
  )
}
