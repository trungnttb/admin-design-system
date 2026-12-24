import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { requiredText } from "@/lib/form-schema"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const schema = z.object({
  name: requiredText("Nhập tên công ty"),
  taxCode: z.string().regex(/^\d{10}$/, "Nhập đủ 10 chữ số, ví dụ 0101234567"),
})

let calls = 0
/** Stands in for the server. The first call fails. */
async function sendVendor() {
  await new Promise((resolve) => setTimeout(resolve, 500))
  if (calls++ === 0) throw new Error("sample failure")
}

export default function Example() {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const { control, handleSubmit, reset, formState } = useForm({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: { name: "", taxCode: "" } })
  const close = () => {
    setOpen(false)
    setError(undefined)
    reset()
  }
  const save = async ({ name }: { name: string }) => {
    setSaving(true)
    setError(undefined)
    try {
      await sendVendor()
      close()
      notify.success(`Đã thêm ${name}`)
    } catch {
      setError("Chưa lưu được. Thử lại.")
    } finally {
      setSaving(false)
    }
  }
  return (
    <>
      <Button data-testid="supplier-add" onClick={() => setOpen(true)}>Thêm nhà cung cấp</Button>
      <FormDialog
        open={open}
        title="Thêm nhà cung cấp"
        dirty={formState.isDirty}
        pending={saving}
        error={error}
        onSubmit={() => void handleSubmit(save)()}
        onClose={close}
        labels={{ ...uiLabels.vi.formDialog, submit: "Thêm nhà cung cấp" }}
      >
        <FormGrid>
          <FormField control={control} name="name" label="Tên công ty">
            {(props) => <Input {...props} />}
          </FormField>
          <FormField control={control} name="taxCode" label="Mã số thuế">
            {(props) => <Input {...props} inputMode="numeric" />}
          </FormField>
        </FormGrid>
      </FormDialog>
    </>
  )
}
