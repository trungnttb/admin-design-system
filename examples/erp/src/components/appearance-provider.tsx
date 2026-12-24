import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"

import { AppearanceContext, type AppearanceContextValue } from "@/hooks/use-appearance"
import {
  applyAppearance,
  defaultAppearance,
  loadChoices,
  offeredPresets,
  onSystemModeChange,
  resolveMode,
  saveChoices,
  type AppearanceChoices,
  type AppearanceConfig,
} from "@/lib/appearance"

/** `config` must be a constant defined outside the component. */
export function AppearanceProvider({ config, children }: { config: AppearanceConfig; children: ReactNode }) {
  const [choices, setChoices] = useState<AppearanceChoices>(() => loadChoices(config))
  const appearance = useMemo(() => ({ ...defaultAppearance(config), ...choices }), [choices, config])
  const resolvedMode = useSyncExternalStore(onSystemModeChange, () => resolveMode(appearance.mode), () => (appearance.mode === "dark" ? "dark" : "light"))

  useEffect(() => {
    applyAppearance(appearance)
  }, [appearance, resolvedMode])

  useEffect(() => saveChoices(config, choices), [choices, config])

  const value = useMemo<AppearanceContextValue>(
    () => ({
      appearance,
      resolvedMode,
      presets: offeredPresets(config),
      setOption: (key, option) => setChoices((current) => ({ ...current, [key]: option })),
      reset: () => setChoices({}),
    }),
    [appearance, resolvedMode, config]
  )

  return <AppearanceContext value={value}>{children}</AppearanceContext>
}
