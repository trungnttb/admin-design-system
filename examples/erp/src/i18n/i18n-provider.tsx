import { useEffect, useMemo, useState, type ReactNode } from "react"
import { enGB, ja, vi } from "react-day-picker/locale"

import { languageFor, LANGUAGES } from "@/app/languages"
import { uiLabels } from "@/lib/labels"

import { messages, type Locale } from "./messages"
import { I18nContext, type I18n } from "./use-i18n"

const STORAGE_KEY = "erp.locale"
const INTL_TAG: Record<Locale, string> = {
  vi: "vi-VN",
  en: "en-GB",
  ja: "ja-JP",
}
const CALENDAR = { vi, en: enGB, ja }

function readLocale(): Locale {
  try {
    const locale = localStorage.getItem(STORAGE_KEY) ?? ""
    return Object.hasOwn(LANGUAGES, locale)
      ? (locale as Locale)
      : languageFor(navigator.languages)
  } catch {
    return languageFor(navigator.languages)
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(readLocale)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // Storage is blocked: the language lasts until reload.
    }
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo<I18n>(() => {
    const tag = INTL_TAG[locale]
    const number = new Intl.NumberFormat(tag)
    const percent = new Intl.NumberFormat(tag, {
      style: "percent",
      maximumFractionDigits: 0,
    })
    const date = new Intl.DateTimeFormat(tag, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    })
    const month = new Intl.DateTimeFormat(tag, {
      month: "numeric",
      year: "2-digit",
      timeZone: "UTC",
    })
    return {
      locale,
      intlTag: tag,
      calendarLocale: CALENDAR[locale],
      setLocale,
      ui: uiLabels[locale],
      t: (key, params) =>
        messages[locale][key].replace(/\{(\w+)\}/g, (whole, name: string) =>
          String(params?.[name] ?? whole)
        ),
      money: (amount, currency) => `${number.format(amount)} ${currency}`,
      number: (n) => number.format(n),
      percent: (ratio) => percent.format(ratio),
      date: (iso) => date.format(new Date(iso)),
      month: (iso) => month.format(new Date(iso)),
    }
  }, [locale])

  return <I18nContext value={value}>{children}</I18nContext>
}
