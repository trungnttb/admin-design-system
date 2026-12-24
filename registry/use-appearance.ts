import { createContext, useContext } from "react"

import type { Appearance, AppearancePreset } from "@/lib/appearance"

export interface AppearanceContextValue {
  appearance: Appearance
  resolvedMode: "light" | "dark"
  presets: readonly AppearancePreset[]
  setOption: <K extends keyof Appearance>(key: K, value: Appearance[K]) => void
  reset: () => void
}

export const AppearanceContext = createContext<AppearanceContextValue | null>(null)

export function useAppearance() {
  const value = useContext(AppearanceContext)
  if (!value) throw new Error("useAppearance must be used within AppearanceProvider")
  return value
}
