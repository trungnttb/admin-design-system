import { zodResolver } from "@hookform/resolvers/zod"
import { Ellipsis, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable } from "@/components/data-table"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { EmptyState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { requiredText } from "@/lib/form-schema"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

interface Supplier {
  id: string
  name: string
}

const schema = z.object({ name: requiredText("Nhập tên công ty") })

/** Stands in for the server. */
const send = () => new Promise((resolve) => setTimeout(resolve, 500))

function EditDialog({ supplier, open, onSave, onClose }: { supplier: Supplier; open: boolean; onSave: (name: string) => Promise<void>; onClose: () => void }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const { control, handleSubmit, formState } = useForm({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: { name: supplier.name } })
  const save = async ({ name }: { name: string }) => {
    setSaving(true)
    setError(undefined)
    try {
      await onSave(name)
    } catch {
      setError("Chưa lưu được. Thử lại.")
    } finally {
      setSaving(false)
    }
  }
  return (
    <FormDialog open={open} title={`Sửa ${supplier.name}`} dirty={formState.isDirty} pending={saving} error={error} onSubmit={() => void handleSubmit(save)()} onClose={onClose} labels={{ ...uiLabels.vi.formDialog, submit: "Lưu thay đổi" }}>
      <FormField control={control} name="name" label="Tên công ty">
        {(props) => <Input {...props} />}
      </FormField>
    </FormDialog>
  )
}

export default function Example() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    { id: "NCC-01", name: "Thép Minh Khoa" },
    { id: "NCC-02", name: "Bao bì Lộc Thịnh" },
    { id: "NCC-03", name: "Hóa chất Đông Lâm" },
  ])
  // The supplier stays while a dialog closes, so its name does not vanish first. `opened` starts each edit with a new form.
  const [asked, setAsked] = useState<{ open: "edit" | "delete" | null; supplier?: Supplier; opened: number }>({ open: null, opened: 0 })
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string>()
  const { supplier } = asked
  const ask = (open: "edit" | "delete", chosen: Supplier) => setAsked({ open, supplier: chosen, opened: asked.opened + 1 })
  const close = () => {
    setAsked((current) => ({ ...current, open: null }))
    setError(undefined)
  }

  const remove = async (chosen: Supplier) => {
    setDeleting(true)
    setError(undefined)
    try {
      await send()
      setSuppliers((current) => current.filter(({ id }) => id !== chosen.id))
      close()
      notify.success(`Đã xóa ${chosen.name}`)
    } catch {
      setError("Chưa xóa được. Thử lại.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DataTable
        data-testid="suppliers"
        label="Nhà cung cấp"
        rows={suppliers}
        rowId={(row) => row.id}
        columns={[
          { id: "id", label: "Mã", cell: (row) => row.id },
          { id: "name", label: "Tên công ty", rowHeader: true, cell: (row) => row.name },
          {
            id: "actions",
            label: "Thao tác",
            hideLabel: true,
            align: "right",
            cell: (row) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button data-testid={`suppliers-actions-${row.id}`} variant="ghost" size="icon" aria-label={`Thao tác với ${row.name}`}>
                    <Ellipsis aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem data-testid={`suppliers-edit-${row.id}`} onSelect={() => ask("edit", row)}>
                    <Pencil aria-hidden />
                    Sửa
                  </DropdownMenuItem>
                  <DropdownMenuItem data-testid={`suppliers-delete-${row.id}`} variant="destructive" onSelect={() => ask("delete", row)}>
                    <Trash2 aria-hidden />
                    Xóa
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]}
        sort={null}
        onSortChange={() => {}}
        page={0}
        onPageChange={() => {}}
        empty={<EmptyState title="Chưa có nhà cung cấp nào" />}
        labels={uiLabels.vi.dataTable}
      />
      {supplier && (
        <>
          <EditDialog
            key={asked.opened}
            supplier={supplier}
            open={asked.open === "edit"}
            onClose={close}
            onSave={async (name) => {
              await send()
              setSuppliers((current) => current.map((item) => (item.id === supplier.id ? { ...item, name } : item)))
              close()
              notify.success(`Đã lưu ${name}`)
            }}
          />
          <ConfirmDialog
            open={asked.open === "delete"}
            tone="danger"
            title={`Xóa ${supplier.name}?`}
            description="Thông tin liên hệ và điều khoản đã lưu sẽ mất, không lấy lại được."
            labels={{ confirm: "Xóa nhà cung cấp", cancel: "Giữ lại" }}
            pending={deleting}
            error={error}
            onCancel={close}
            onConfirm={() => void remove(supplier)}
          />
        </>
      )}
    </>
  )
}
