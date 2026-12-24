import { createContext, useContext } from "react"
import type { DayPickerLocale } from "react-day-picker/locale"

import type { UiLabels } from "@/lib/labels"

import type { Locale, MessageKey } from "./messages"

export type Params = Record<string, string | number>

export interface I18n {
  locale: Locale
  /** The Intl tag that numbers and dates use. */
  intlTag: string
  /** For the calendar that a date field opens. */
  calendarLocale: DayPickerLocale
  setLocale: (locale: Locale) => void
  t: (key: MessageKey, params?: Params) => string
  /** The words the design system's components share between apps. */
  ui: UiLabels
  money: (amount: number, currency: string) => string
  number: (value: number) => string
  percent: (ratio: number) => string
  date: (iso: string) => string
  month: (iso: string) => string
}

export const I18nContext = createContext<I18n | null>(null)

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error("useI18n must be used within I18nProvider")
  return value
}
