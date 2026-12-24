import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { useI18n } from "@/i18n/use-i18n"
import type { Locale } from "@/i18n/messages"
import { formatDate, formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

import { BRANCHES, shareOf } from "@/app/branches"

export type Language = Locale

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
  return [
    value,
    (next: string) => {
      setValue(next)
      store(key, next)
    },
  ] as const
}

const AppContext = createContext<ReturnType<typeof useAppState> | null>(null)

function useAppState() {
  const { locale: code, intlTag: intl, calendarLocale, setLocale } = useI18n()
  const [branch, setBranch] = useStored("erp.branch", "all")
  const [hidden, setHidden] = useStored("erp.hiddenPages", "")

  const format = useMemo(() => {
    const compact = new Intl.NumberFormat(intl, {
      notation: "compact",
      maximumFractionDigits: 1,
    })
    const percent = new Intl.NumberFormat(intl, {
      style: "percent",
      maximumFractionDigits: 1,
    })
    const change = new Intl.NumberFormat(intl, {
      style: "percent",
      maximumFractionDigits: 1,
      signDisplay: "exceptZero",
    })
    const day = new Intl.DateTimeFormat(intl, {
      day: "numeric",
      month: "numeric",
      timeZone: "UTC",
    })
    const month = new Intl.DateTimeFormat(intl, {
      month: "numeric",
      year: "2-digit",
      timeZone: "UTC",
    })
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
      calendarLocale,
    }
  }, [intl, calendarLocale])

  const known = BRANCHES.some(({ id }) => id === branch) ? branch : "all"
  return {
    language: code,
    setLanguage: setLocale,
    ui: uiLabels[code],
    format,
    branch: known,
    setBranch,
    /** The part of the company's figures that belongs to the chosen branch. */
    share: shareOf(known),
    inBranch: (item: { branch: string }) =>
      known === "all" || item.branch === known,
    hiddenPages: new Set(
      hidden.split(",").filter(Boolean)
    ) as ReadonlySet<string>,
    setHiddenPages: (pages: ReadonlySet<string>) =>
      setHidden([...pages].join(",")),
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  return <AppContext value={useAppState()}>{children}</AppContext>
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
