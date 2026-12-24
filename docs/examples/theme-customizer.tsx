import { ThemeCustomizer } from "@/components/theme-customizer"
import { useAppearance } from "@/hooks/use-appearance"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"

export default function Example() {
  const { appearance, resolvedMode } = useAppearance()
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <ThemeCustomizer labels={themeCustomizerLabels.vi} hide={["layout", "navbar", "sidebarVariant", "sidebarMode"]} />
      <p className="text-muted-foreground">
        style: {appearance.style}, preset: {appearance.preset}, mode: {resolvedMode}
      </p>
    </div>
  )
}
