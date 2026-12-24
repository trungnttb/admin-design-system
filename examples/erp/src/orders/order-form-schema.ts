import { z } from "zod"

import type { I18n } from "@/i18n/use-i18n"
import { positiveNumber, requiredDate, requiredText } from "@/lib/form-schema"

import { SAMPLE_TODAY } from "./logic"
import { DEPARTMENTS } from "./types"

export const CURRENCIES = ["VND", "USD"] as const
/** Characters in the note for the approver. */
export const NOTE_LIMIT = 500

export function orderSchema({
  t,
  date,
  number,
}: Pick<I18n, "t" | "date" | "number">) {
  return z.object({
    vendor: requiredText(t("new.vendorRequired")),
    department: z.enum(DEPARTMENTS, { error: t("new.departmentRequired") }),
    currency: z.enum(CURRENCIES),
    dueAt: requiredDate({
      required: t("new.dueRequired"),
      invalid: t("new.dueInvalid", { example: date("2026-12-31") }),
    }).refine(
      (value) => !/^\d{4}-/.test(value) || value >= SAMPLE_TODAY,
      t("new.duePast", { today: date(SAMPLE_TODAY) })
    ),
    note: z
      .string()
      .trim()
      .max(NOTE_LIMIT, t("new.noteTooLong", { count: NOTE_LIMIT })),
    lines: z
      .array(
        z.object({
          name: requiredText(t("new.nameRequired")),
          quantity: positiveNumber({
            required: t("new.quantityRequired"),
            invalid: t("new.quantityInvalid"),
          }),
          unit: requiredText(t("new.unitRequired")),
          unitPrice: positiveNumber({
            required: t("new.priceRequired"),
            invalid: t("new.priceInvalid", { example: number(1500000) }),
          }),
        })
      )
      .min(1),
  })
}

type OrderSchema = ReturnType<typeof orderSchema>
export type OrderFormOutput = z.output<OrderSchema>
/** The department starts unchosen, which the finished order does not allow. */
export type OrderFormInput = Omit<z.input<OrderSchema>, "department"> & {
  department: string
}

export const EMPTY_LINE: OrderFormInput["lines"][number] = {
  name: "",
  quantity: null,
  unit: "",
  unitPrice: null,
}
