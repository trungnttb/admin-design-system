import { createContext, useContext } from "react"

import type { Supplier, SupplierDraft } from "./types"

export interface SuppliersContextValue {
  suppliers: Supplier[]
  create: (draft: SupplierDraft) => void
  update: (code: string, draft: SupplierDraft) => void
  setActive: (code: string, active: boolean) => void
}

export const SuppliersContext = createContext<SuppliersContextValue | null>(
  null
)

export function useSuppliers() {
  const value = useContext(SuppliersContext)
  if (!value)
    throw new Error("useSuppliers must be used within SuppliersProvider")
  return value
}
