import { useMemo, useState, type ReactNode } from "react"

import { useI18n } from "@/i18n/use-i18n"
import { notify } from "@/lib/notify"

import { nextSupplierCode } from "./logic"
import { SAMPLE_SUPPLIERS } from "./sample-suppliers"
import type { Supplier, SupplierDraft } from "./types"
import { SuppliersContext } from "./use-suppliers"

/** Holds the sample suppliers in memory. Replace with API calls; the server must check permissions itself. */
export function SuppliersProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [suppliers, setSuppliers] = useState<Supplier[]>(SAMPLE_SUPPLIERS)

  const value = useMemo(() => {
    const change = (code: string, changes: Partial<Supplier>) =>
      setSuppliers((current) =>
        current.map((supplier) =>
          supplier.code === code ? { ...supplier, ...changes } : supplier
        )
      )
    return {
      suppliers,
      create: (draft: SupplierDraft) => {
        const code = nextSupplierCode(suppliers)
        setSuppliers((current) => [
          ...current,
          { ...draft, code, status: "active" },
        ])
        notify.success(t("suppliers.created", { name: draft.name }))
      },
      update: (code: string, draft: SupplierDraft) => {
        change(code, draft)
        notify.success(t("suppliers.updated", { name: draft.name }))
      },
      setActive: (code: string, active: boolean) => {
        const name = suppliers.find((item) => item.code === code)?.name ?? code
        const status = (on: boolean) => (on ? "active" : "inactive")
        change(code, { status: status(active) })
        notify.success(
          t(active ? "suppliers.activated" : "suppliers.deactivated", { name }),
          {
            label: t("common.undo"),
            onClick: () => change(code, { status: status(!active) }),
          }
        )
      },
    }
  }, [suppliers, t])

  return <SuppliersContext value={value}>{children}</SuppliersContext>
}
