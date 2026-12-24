import { z } from "zod"

import { isIsoDate } from "@/lib/form-values"

export const requiredText = (message: string) => z.string().trim().min(1, message)

/** For NumberInput: empty is null, unreadable text is NaN. */
export const positiveNumber = (messages: { required: string; invalid: string }) =>
  z
    .number({ error: messages.invalid })
    .nullable()
    .transform((value, context) => {
      if (value !== null && value > 0) return value
      context.addIssue({ code: "custom", message: value === null ? messages.required : messages.invalid })
      return z.NEVER
    })

/** For DateInput: empty is "", unreadable text is passed on as typed. */
export const requiredDate = (messages: { required: string; invalid: string }) =>
  z.string().superRefine((value, context) => {
    if (!value) context.addIssue({ code: "custom", message: messages.required })
    else if (!isIsoDate(value)) context.addIssue({ code: "custom", message: messages.invalid })
  })
