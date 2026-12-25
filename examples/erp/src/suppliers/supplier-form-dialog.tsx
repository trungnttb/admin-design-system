import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm, type Resolver } from "react-hook-form"

import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { MultiComboboxInput } from "@/components/multi-combobox-input"
import { NumberInput } from "@/components/number-input"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useI18n } from "@/i18n/use-i18n"

import { sameTaxId } from "./logic"
import {
  supplierSchema,
  toDraft,
  toFormInput,
  type SupplierFormInput,
  type SupplierFormOutput,
} from "./supplier-form-schema"
import { CATEGORIES, type Supplier } from "./types"
import { useSuppliers } from "./use-suppliers"

interface Props {
  open: boolean
  /** The one to edit. Without it the form adds a new one. */
  supplier?: Supplier
  onClose: () => void
}

export function SupplierFormDialog({ open, supplier, onClose }: Props) {
  const i18n = useI18n()
  const { t, ui, intlTag } = i18n
  const { suppliers, create, update } = useSuppliers()
  const resolver = useMemo(
    () =>
      zodResolver(supplierSchema(i18n)) as unknown as Resolver<
        SupplierFormInput,
        unknown,
        SupplierFormOutput
      >,
    [i18n]
  )
  const values = useMemo(() => toFormInput(supplier), [supplier])
  const { control, handleSubmit, formState, reset, setError } = useForm<
    SupplierFormInput,
    unknown,
    SupplierFormOutput
  >({ resolver, mode: "onTouched", values })

  function close() {
    reset(values)
    onClose()
  }

  function save(output: SupplierFormOutput) {
    const draft = toDraft(output)
    const taken =
      draft.taxId && sameTaxId(suppliers, draft.taxId, supplier?.code)
    if (taken) {
      setError(
        "taxId",
        { message: t("suppliers.taxIdTaken", { name: taken.name }) },
        { shouldFocus: true }
      )
      return
    }
    if (supplier) update(supplier.code, draft)
    else create(draft)
    close()
  }

  const optional = ui.optional
  return (
    <FormDialog
      data-testid="supplier-form"
      open={open}
      title={supplier ? t("suppliers.edit") : t("suppliers.add")}
      description={supplier?.code}
      dirty={formState.isDirty}
      onSubmit={() => void handleSubmit(save)()}
      onClose={close}
      labels={{
        ...ui.formDialog,
        submit: supplier ? t("suppliers.save") : t("suppliers.add"),
      }}
    >
      <FormGrid>
        <FormField
          control={control}
          name="name"
          label={t("suppliers.name")}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} autoComplete="off" />}
        </FormField>
        <FormField
          control={control}
          name="categories"
          label={t("suppliers.categories")}
          className="sm:col-span-2"
        >
          {(props) => (
            <MultiComboboxInput
              {...props}
              options={CATEGORIES.map((name) => ({
                value: name,
                label: t(`category.${name}`),
              }))}
              labels={{
                ...ui.combobox,
                placeholder: t("suppliers.categoriesPlaceholder"),
              }}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="taxId"
          label={t("suppliers.taxId")}
          note={optional}
        >
          {(props) => <Input {...props} autoComplete="off" />}
        </FormField>
        <FormField
          control={control}
          name="contact"
          label={t("suppliers.contact")}
        >
          {(props) => <Input {...props} autoComplete="off" />}
        </FormField>
        <FormField control={control} name="phone" label={t("suppliers.phone")}>
          {(props) => <Input {...props} type="tel" autoComplete="off" />}
        </FormField>
        <FormField
          control={control}
          name="email"
          label={t("suppliers.email")}
          note={optional}
        >
          {(props) => <Input {...props} type="email" autoComplete="off" />}
        </FormField>
        <FormField
          control={control}
          name="currency"
          label={t("suppliers.currency")}
        >
          {({ onChange, onBlur, value, name, ref, disabled, ...props }) => (
            <Select
              items={{ VND: "VND", USD: "USD" }}
              name={name}
              value={value}
              onValueChange={onChange}
              disabled={disabled}
            >
              <SelectTrigger
                {...props}
                ref={ref}
                onBlur={onBlur}
                className="w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem data-testid="field-currency-option-VND" value="VND">
                  VND
                </SelectItem>
                <SelectItem data-testid="field-currency-option-USD" value="USD">
                  USD
                </SelectItem>
              </SelectContent>
            </Select>
          )}
        </FormField>
        <FormField
          control={control}
          name="paymentDays"
          label={t("suppliers.paymentDays")}
          hint={t("suppliers.paymentDaysHint")}
        >
          {(props) => (
            <NumberInput
              {...props}
              locale={intlTag}
              unit={t("suppliers.days")}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="note"
          label={t("suppliers.note")}
          note={optional}
          className="sm:col-span-2"
        >
          {(props) => <Textarea {...props} />}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}
