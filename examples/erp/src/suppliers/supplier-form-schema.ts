import { z } from "zod"

import type { I18n } from "@/i18n/use-i18n"
import { requiredText } from "@/lib/form-schema"

import { CATEGORIES, type Supplier, type SupplierDraft } from "./types"

const MAX_PAYMENT_DAYS = 365

export function supplierSchema({ t }: Pick<I18n, "t">) {
  const days = t("suppliers.paymentDaysInvalid", { max: MAX_PAYMENT_DAYS })
  return z.object({
    name: requiredText(t("suppliers.nameRequired")),
    categories: z
      .array(z.enum(CATEGORIES))
      .min(1, t("suppliers.categoriesRequired")),
    taxId: z
      .string()
      .trim()
      .regex(/^([A-Za-z0-9-]{8,15})?$/, t("suppliers.taxIdInvalid")),
    currency: z.enum(["VND", "USD"]),
    contact: requiredText(t("suppliers.contactRequired")),
    phone: requiredText(t("suppliers.phoneRequired")).refine(
      (text) => text === "" || /^\+?[\d\s.()-]{8,20}$/.test(text),
      t("suppliers.phoneInvalid")
    ),
    email: z
      .string()
      .trim()
      .refine(
        (text) => text === "" || z.email().safeParse(text).success,
        t("suppliers.emailInvalid")
      ),
    paymentDays: z
      .number({ error: days })
      .int(days)
      .min(0, days)
      .max(MAX_PAYMENT_DAYS, days)
      .nullable()
      .transform((value, context) => {
        if (value !== null) return value
        context.addIssue({
          code: "custom",
          message: t("suppliers.paymentDaysRequired"),
        })
        return z.NEVER
      }),
    note: z.string().trim(),
  })
}

type SupplierSchema = ReturnType<typeof supplierSchema>
export type SupplierFormInput = z.input<SupplierSchema>
export type SupplierFormOutput = z.output<SupplierSchema>

export const toFormInput = (supplier?: Supplier): SupplierFormInput => ({
  name: supplier?.name ?? "",
  categories: supplier?.categories ?? [],
  taxId: supplier?.taxId ?? "",
  currency: supplier?.currency ?? "VND",
  contact: supplier?.contact ?? "",
  phone: supplier?.phone ?? "",
  email: supplier?.email ?? "",
  paymentDays: supplier?.paymentDays ?? 30,
  note: supplier?.note ?? "",
})

export const toDraft = (values: SupplierFormOutput): SupplierDraft => ({
  ...values,
  taxId: values.taxId || undefined,
  email: values.email || undefined,
  note: values.note || undefined,
})
