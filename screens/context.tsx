import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { enGB, ja, vi } from "react-day-picker/locale"

import { formatDate, formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

import { BRANCHES, shareOf } from "./data/branches"
import { LANGUAGES } from "./languages"

export type Language = keyof typeof LANGUAGES
const INTL: Record<Language, string> = { vi: "vi-VN", en: "en-GB", ja: "ja-JP" }
const CALENDAR = { vi, en: enGB, ja }

function stored(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage is blocked: the choice lasts until reload.
  }
}

function useStored(key: string, fallback: string) {
  const [value, setValue] = useState(() => stored(key) ?? fallback)
  // Another document, such as the page around a frame, may change the same choice.
  useEffect(() => {
    const follow = () => setValue(stored(key) ?? fallback)
    addEventListener("storage", follow)
    return () => removeEventListener("storage", follow)
  }, [key, fallback])
  return [
    value,
    (next: string) => {
      setValue(next)
      store(key, next)
    },
  ] as const
}

const AppContext = createContext<ReturnType<typeof useAppState> | null>(null)

function useAppState(languageKey: string, firstLanguage: Language) {
  const [language, setLanguage] = useStored(languageKey, firstLanguage)
  const [branch, setBranch] = useStored("screens.branch", "all")
  const [hidden, setHidden] = useStored("screens.hiddenPages", "")
  const code = Object.hasOwn(LANGUAGES, language) ? (language as Language) : "vi"
  useEffect(() => {
    document.documentElement.lang = code
  }, [code])

  const format = useMemo(() => {
    const intl = INTL[code]
    const compact = new Intl.NumberFormat(intl, { notation: "compact", maximumFractionDigits: 1 })
    const percent = new Intl.NumberFormat(intl, { style: "percent", maximumFractionDigits: 1 })
    const change = new Intl.NumberFormat(intl, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" })
    const day = new Intl.DateTimeFormat(intl, { day: "numeric", month: "numeric", timeZone: "UTC" })
    const month = new Intl.DateTimeFormat(intl, { month: "numeric", year: "2-digit", timeZone: "UTC" })
    return {
      intl,
      number: (value: number) => formatNumber(Math.round(value), intl),
      money: (value: number) => `${formatNumber(Math.round(value), intl)} VND`,
      compact: (value: number) => compact.format(value),
      percent: (value: number) => percent.format(value),
      change: (value: number) => change.format(value),
      date: (iso: string) => formatDate(iso, intl),
      day: (iso: string) => day.format(new Date(iso)),
      month: (iso: string) => month.format(new Date(iso)),
      calendarLocale: CALENDAR[code],
    }
  }, [code])

  const known = BRANCHES.some(({ id }) => id === branch) ? branch : "all"
  return {
    language: code,
    setLanguage: (next: Language) => setLanguage(next),
    ui: uiLabels[code],
    format,
    branch: known,
    setBranch,
    /** The part of the company's figures that belongs to the chosen branch. */
    share: shareOf(known),
    inBranch: (item: { branch: string }) => known === "all" || item.branch === known,
    hiddenPages: new Set(hidden.split(",").filter(Boolean)) as ReadonlySet<string>,
    setHiddenPages: (pages: ReadonlySet<string>) => setHidden([...pages].join(",")),
  }
}

/** `languageKey` is where the browser keeps the language. */
export function AppProvider({ languageKey = "screens.language", firstLanguage = "vi", children }: { languageKey?: string; /** Until somebody chooses one. */ firstLanguage?: Language; children: ReactNode }) {
  return <AppContext value={useAppState(languageKey, firstLanguage)}>{children}</AppContext>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error("useApp must be used within AppProvider")
  return value
}

/** The words of one part of the app, in the current language. */
export function useText<Words>(tables: Record<Language, Words>) {
  return tables[useApp().language]
}
