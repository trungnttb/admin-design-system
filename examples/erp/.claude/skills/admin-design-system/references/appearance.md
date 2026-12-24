# Theme Customizer

A panel where each person sets the style, colour, light or dark, font, text size and row height. Saved in the browser.

Item: `appearance`

## Imports

- `src/design-system.css`
- `@/lib/test-id`: `TestIdProps`, `testId`
- `@/lib/link`: `RenderLinkProps`, `RenderLink`
- `@/lib/appearance`: `APPEARANCE_OPTIONS`, `AppearanceOptions`, `Appearance`, `AppearancePreset`, `AppearanceConfig`, `defaultAppearance`, `offeredPresets`, `AppearanceChoices`, `parseChoices`, `loadChoices`, `saveChoices`, `loadAppearance`, `resolveMode`, `applyAppearance`, `onSystemModeChange`
- `@/lib/theme-customizer-labels`: `ThemeCustomizerLabels`, `themeCustomizerLabels`
- `@/hooks/use-appearance`: `AppearanceContextValue`, `AppearanceContext`, `useAppearance`
- `@/components/appearance-provider`: `AppearanceProvider`
- `@/components/theme-customizer`: `ThemeCustomizerProps`, `ThemeCustomizer`

## Rules

- Only what someone changed is saved. Everyone else follows the project's defaults, also when those change later.
- The project chooses the defaults and the colours on offer, in one configuration file.
- Status colours (done, warning, error) are the same in every preset.
- Leave out groups you do not need with `hide`, such as the sidebar ones in an app without a sidebar.

## Example: Basic

```tsx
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
```

## Props and functions

`?` marks an optional one.

```ts
/** `config` must be a constant defined outside the component. */
<AppearanceProvider> {
  config: AppearanceConfig
  children: ReactNode
}

<ThemeCustomizer> {
  labels: ThemeCustomizerLabels
  /** Groups to leave out, for example the sidebar ones in an app without a sidebar. */
  hide?: readonly (keyof Appearance)[] // default []
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** testId("orders", "row", "PO 1042") is "orders-row-PO-1042". Parts are ids, never labels: a label changes with the language. */
testId(root: string, parts: (string | number)[]): string

defaultAppearance(config: AppearanceConfig): Appearance

offeredPresets(config: AppearanceConfig)

/** Unknown or outdated stored values are dropped one option at a time. */
parseChoices(raw: string | null, config: AppearanceConfig): Partial<Appearance>

/** Reading or writing storage throws when the browser blocks it. The app then runs on its defaults. */
loadChoices(config: AppearanceConfig): Partial<Appearance>

saveChoices(config: AppearanceConfig, choices: AppearanceChoices): void

loadAppearance(config: AppearanceConfig): Appearance

resolveMode(mode: Appearance["mode"]): "light" | "dark"

/** Writes the attributes that design-system.css is keyed on. Call it before the first render to avoid a flash. */
applyAppearance(appearance: Appearance): void

onSystemModeChange(listener: () => void): () => void

AppearanceContext(props: P): import("react").ReactNode

useAppearance(): AppearanceContextValue

/** What a project decides for itself. Keep it in the project, not in this file: updates overwrite this file. */
interface AppearanceConfig {
  /** Must differ between apps that share an origin. */
  storageKey: string
  /** What a new visitor sees, and what "reset" goes back to. */
  defaults?: Partial<Appearance>
  /** Colours offered to users. Add "brand" once the project defines --brand and --brand-hue. */
  presets?: readonly AppearancePreset[]
}

type Appearance = { [K in keyof AppearanceOptions]: AppearanceOptions[K][number] }

interface ThemeCustomizerLabels {
  title: string
  description: string
  close: string
  reset: string
  /** The neutral colour is blue in the macOS style. */
  macosNeutral: string
  groups: Record<keyof AppearanceOptions, string>
  options: { [K in Exclude<keyof AppearanceOptions, "font">]: Record<AppearanceOptions[K][number], string> }
}

/** Only what the user chose. Everything else follows the project's defaults, also when those change later. */
type AppearanceChoices = Partial<Appearance>

interface AppearanceContextValue {
  appearance: Appearance
  resolvedMode: "light" | "dark"
  presets: readonly AppearancePreset[]
  setOption: <K extends keyof Appearance>(key: K, value: Appearance[K]) => void
  reset: () => void
}

type AppearancePreset = Appearance["preset"]

type AppearanceOptions = typeof APPEARANCE_OPTIONS
```
