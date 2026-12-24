import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo, useRef, useState } from "react"
import {
  useFieldArray,
  useForm,
  useWatch,
  type FieldErrors,
  type Resolver,
} from "react-hook-form"
import { useBlocker, useNavigate } from "react-router"

import { ComboboxInput } from "@/components/combobox-input"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { DateInput } from "@/components/date-input"
import { FileUpload } from "@/components/file-upload"
import { FormField } from "@/components/form-field"
import { FormBar, FormGrid, FormSection } from "@/components/form-layout"
import { LineItems } from "@/components/line-items"
import { NumberInput } from "@/components/number-input"
import { PageHeader } from "@/components/page-header"
import { SelectInput } from "@/components/select-input"
import { TextareaInput } from "@/components/textarea-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useUnloadWarning } from "@/hooks/use-unload-warning"
import { useI18n } from "@/i18n/use-i18n"
import { SAMPLE_USER } from "@/layout/sample-user"
import { useSuppliers } from "@/suppliers/use-suppliers"

import { lineTotal, SAMPLE_TODAY } from "./logic"
import {
  CURRENCIES,
  EMPTY_LINE,
  NOTE_LIMIT,
  orderSchema,
  type OrderFormInput,
  type OrderFormOutput,
} from "./order-form-schema"
import { sampleUpload } from "./sample-upload"
import { DEPARTMENTS, type Department } from "./types"
import { useOrders } from "./use-orders"

function countErrors(errors: FieldErrors<OrderFormInput>) {
  const { lines, ...rest } = errors
  const inLines = Array.isArray(lines)
    ? lines.reduce((sum, line) => sum + Object.keys(line ?? {}).length, 0)
    : 0
  return Object.keys(rest).length + inLines
}

export function OrderFormPage() {
  const i18n = useI18n()
  const { t, ui, money, percent, calendarLocale, intlTag } = i18n
  const { left, create } = useOrders()
  const { suppliers } = useSuppliers()
  const navigate = useNavigate()
  const sent = useRef(false)
  const [attachments, setAttachments] = useState<string[]>([])

  const resolver = useMemo(
    () =>
      zodResolver(orderSchema(i18n)) as unknown as Resolver<
        OrderFormInput,
        unknown,
        OrderFormOutput
      >,
    [i18n]
  )
  const { control, handleSubmit, formState } = useForm<
    OrderFormInput,
    unknown,
    OrderFormOutput
  >({
    resolver,
    mode: "onTouched",
    defaultValues: {
      vendor: "",
      department: "",
      currency: "VND",
      dueAt: "",
      note: "",
      lines: [EMPTY_LINE],
    },
  })
  const dirty = formState.isDirty || attachments.length > 0
  const { fields, append, remove } = useFieldArray({ control, name: "lines" })
  const [lines, currency, department] = useWatch({
    control,
    name: ["lines", "currency", "department"],
  })

  const totals = lines.map((line) =>
    lineTotal(line.quantity || 0, line.unitPrice || 0, currency)
  )
  const total = totals.reduce((sum, value) => sum + value, 0)
  const available = department ? left[department as Department] : 0
  const over = Boolean(department) && currency === "VND" && total > available
  const decimals = currency === "USD" ? 2 : 0

  const vendors = useMemo(
    () =>
      suppliers
        .filter((supplier) => supplier.status === "active")
        .sort((a, b) => a.name.localeCompare(b.name, "vi"))
        .map(({ code, name }) => ({ value: code, label: name })),
    [suppliers]
  )

  useUnloadWarning(dirty)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !sent.current &&
      currentLocation.pathname !== nextLocation.pathname
  )

  function send(values: OrderFormOutput) {
    sent.current = true
    const { note, vendor, ...order } = values
    const amount = values.lines.reduce(
      (sum, line) =>
        sum + lineTotal(line.quantity, line.unitPrice, values.currency),
      0
    )
    const code = create({
      ...order,
      supplierCode: vendor,
      // The name as it is today: an order keeps it when the supplier is renamed.
      vendor: suppliers.find((item) => item.code === vendor)?.name ?? vendor,
      note: note || undefined,
      attachments,
      amount,
      requester: SAMPLE_USER.name,
    })
    void navigate(`/purchase-orders/${code}`, { replace: true })
  }
  const errorCount = countErrors(formState.errors)

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(send)(event)}
      className="flex flex-col"
    >
      <div className="mb-6">
        <PageHeader title={t("new.title")} />
      </div>

      <FormSection
        data-testid="section-info"
        title={t("new.info")}
        description={t("new.infoHint")}
      >
        <FormGrid>
          <FormField control={control} name="vendor" label={t("orders.vendor")}>
            {(props) => (
              <ComboboxInput
                {...props}
                options={vendors}
                labels={{
                  placeholder: t("new.vendorPlaceholder"),
                  search: t("new.vendorSearch"),
                  empty: t("new.vendorEmpty"),
                }}
              />
            )}
          </FormField>
          <FormField control={control} name="dueAt" label={t("orders.due")}>
            {(props) => (
              <DateInput
                {...props}
                locale={intlTag}
                calendarLocale={calendarLocale}
                min={SAMPLE_TODAY}
                labels={ui.dateInput}
              />
            )}
          </FormField>
          <FormField
            control={control}
            name="department"
            label={t("orders.department")}
            hint={t("new.departmentHint")}
          >
            {(props) => (
              <SelectInput
                {...props}
                placeholder={t("new.departmentPlaceholder")}
                options={DEPARTMENTS.map((option) => ({
                  value: option,
                  label: t(`dept.${option}`),
                }))}
              />
            )}
          </FormField>
          <FormField
            control={control}
            name="currency"
            label={t("new.currency")}
          >
            {(props) => (
              <SelectInput
                {...props}
                options={CURRENCIES.map((option) => ({
                  value: option,
                  label: option,
                }))}
              />
            )}
          </FormField>
          <FormField
            control={control}
            name="note"
            label={t("new.note")}
            note={ui.optional}
            className="sm:col-span-2"
          >
            {(props) => (
              <TextareaInput
                {...props}
                limit={NOTE_LIMIT}
                labels={ui.textarea}
              />
            )}
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection
        data-testid="section-items"
        title={t("detail.items")}
        description={t("new.itemsHint")}
      >
        <LineItems
          data-testid="order-lines"
          label={t("detail.items")}
          ids={fields.map((line) => line.id)}
          lineClassName="grid-cols-2 lg:grid-cols-[minmax(0,1fr)_6rem_6rem_12rem]"
          renderLine={(index) => (
            <>
              <FormField
                control={control}
                name={`lines.${index}.name`}
                label={t("detail.item")}
                className="col-span-2 lg:col-span-1"
              >
                {(props) => <Input {...props} />}
              </FormField>
              <FormField
                control={control}
                name={`lines.${index}.quantity`}
                label={t("detail.quantity")}
              >
                {(props) => (
                  <NumberInput {...props} locale={intlTag} decimals={2} />
                )}
              </FormField>
              <FormField
                control={control}
                name={`lines.${index}.unit`}
                label={t("new.unit")}
              >
                {(props) => <Input {...props} />}
              </FormField>
              <FormField
                control={control}
                name={`lines.${index}.unitPrice`}
                label={t("detail.unitPrice")}
                className="col-span-2 lg:col-span-1"
              >
                {(props) => (
                  <NumberInput
                    {...props}
                    locale={intlTag}
                    decimals={decimals}
                    unit={currency}
                  />
                )}
              </FormField>
            </>
          )}
          lineTotal={(index) => money(totals[index] ?? 0, currency)}
          total={`${t("detail.total")}: ${money(total, currency)}`}
          onAdd={() => append(EMPTY_LINE, { shouldFocus: false })}
          onRemove={remove}
          labels={ui.lineItems}
        />
        <p role="status" className="mt-2 text-right text-sm text-warning">
          {over &&
            available > 0 &&
            t("new.overBudget", {
              department: t(`dept.${department as Department}`),
              percent: percent(total / available - 1),
            })}
        </p>
      </FormSection>

      <FormSection
        data-testid="section-title"
        title={t("files.title")}
        description={t("files.sectionHint")}
      >
        <FileUpload
          upload={sampleUpload}
          onChange={setAttachments}
          accept={[
            ".pdf",
            ".doc",
            ".docx",
            ".xls",
            ".xlsx",
            ".jpg",
            ".jpeg",
            ".png",
          ]}
          maxMegabytes={10}
          labels={{
            ...ui.fileUpload,
            hint: t("files.hint"),
            tooLarge: t("files.tooLarge"),
          }}
        />
      </FormSection>

      <FormBar
        invalid={errorCount > 0}
        status={
          errorCount > 0
            ? t("new.invalidCount", { count: errorCount })
            : dirty && t("new.unsaved")
        }
      >
        <Button
          data-testid="order-form-cancel"
          variant="outline"
          type="button"
          onClick={() => void navigate("/purchase-orders")}
        >
          {t("common.cancel")}
        </Button>
        <Button data-testid="order-form-submit" type="submit">
          {t("new.submit")}
        </Button>
      </FormBar>

      <ConfirmDialog
        data-testid="confirm-leave-title"
        open={blocker.state === "blocked"}
        title={t("new.leaveTitle")}
        description={t("new.leaveBody")}
        labels={{ confirm: t("new.leave"), cancel: t("new.stay") }}
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </form>
  )
}
