import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"

import { AppearanceContext, type AppearanceContextValue } from "@/hooks/use-appearance"
import { applyAppearance, loadAppearance, loadChoices, offeredPresets, onSystemModeChange, resolveMode, saveChoices, type AppearanceConfig } from "@/lib/appearance"

/**
 * One look for a page and the frames in it, wherever it is changed. AppearanceProvider reads the choice only once and would
 * bring that one back whenever the mode changes.
 */
export function SharedAppearance({ config, children }: { config: AppearanceConfig; children: ReactNode }) {
  const read = useCallback(() => {
    const appearance = loadAppearance(config)
    return { appearance, resolvedMode: resolveMode(appearance.mode) }
  }, [config])
  const [look, setLook] = useState(read)

  useEffect(() => applyAppearance(look.appearance), [look])
  useEffect(() => {
    const follow = () => setLook(read())
    addEventListener("storage", follow)
    const stop = onSystemModeChange(follow)
    return () => {
      removeEventListener("storage", follow)
      stop()
    }
  }, [read])

  const value = useMemo<AppearanceContextValue>(
    () => ({
      ...look,
      presets: offeredPresets(config),
      setOption: (key, option) => {
        saveChoices(config, { ...loadChoices(config), [key]: option })
        setLook(read())
      },
      reset: () => {
        saveChoices(config, {})
        setLook(read())
      },
    }),
    [look, config, read]
  )
  return <AppearanceContext value={value}>{children}</AppearanceContext>
}
