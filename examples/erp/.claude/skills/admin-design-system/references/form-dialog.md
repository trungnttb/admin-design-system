# Form dialog

A short form in a dialog, over the list it belongs to.

Item: `form-dialog`

## Imports

- `@/components/form-dialog`: `FormDialogProps`, `FormDialog`

## Rules

- About ten fields at most. A longer form gets a page.
- The title and the save button name the same thing: “Add supplier”, not “OK”.
- Closing with something entered asks first. When saving fails the dialog stays open and keeps what was entered. In the example the first save fails on purpose.

## Example: Basic

```tsx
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
```

## Props and functions

`?` marks an optional one.

```ts
/** For up to about ten fields about one thing, opened from a list or a record. A longer form gets its own page. */
<FormDialog> {
  open: boolean
  title: string
  description?: string
  /** The fields, in a FormGrid. */
  children: ReactNode
  /** Something was entered: closing then asks first. */
  dirty?: boolean // default false
  /** While saving: keeps the dialog open and stops a second submit. */
  pending?: boolean // default false
  /** Why saving failed. The dialog stays open and keeps what was entered. */
  error?: string
  /** Checks and saves. The caller closes the dialog when the save has gone through. */
  onSubmit: () => void
  onClose: () => void
  labels: { submit: string; cancel: string; discardTitle: string; discardBody: string; discard: string; keep: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
