const DARK_QUERY = "(prefers-color-scheme: dark)"

/** Every option the Theme Customizer offers, in display order. */
export const APPEARANCE_OPTIONS = {
  style: ["default", "macos"],
  preset: ["brand", "neutral", "teal", "blue", "plum", "forest", "amber", "coffee", "midnight"],
  mode: ["light", "dark", "system"],
  ground: ["plain", "tinted"],
  glass: ["on", "off"],
  motion: ["on", "off"],
  font: ["inter", "be-vietnam-pro", "ibm-plex-sans"],
  scale: ["sm", "md", "lg"],
  radius: ["none", "sm", "md", "lg"],
  density: ["comfortable", "compact"],
  layout: ["centered", "full"],
  navbar: ["sticky", "floating", "static"],
  sidebarVariant: ["sidebar", "inset", "floating"],
  sidebarMode: ["expanded", "icon", "hidden"],
} as const

export type AppearanceOptions = typeof APPEARANCE_OPTIONS
export type Appearance = { [K in keyof AppearanceOptions]: AppearanceOptions[K][number] }
export type AppearancePreset = Appearance["preset"]

/** What a project decides for itself. Keep it in the project, not in this file: updates overwrite this file. */
export interface AppearanceConfig {
  /** Must differ between apps that share an origin. */
  storageKey: string
  /** What a new visitor sees, and what "reset" goes back to. */
  defaults?: Partial<Appearance>
  /** Colours offered to users. Add "brand" once the project defines --brand and --brand-hue. */
  presets?: readonly AppearancePreset[]
}

const BASE: Appearance = {
  style: "default",
  preset: "neutral",
  mode: "system",
  ground: "plain",
  glass: "on",
  motion: "on",
  font: "inter",
  scale: "md",
  radius: "md",
  density: "comfortable",
  layout: "full",
  navbar: "sticky",
  sidebarVariant: "sidebar",
  sidebarMode: "expanded",
}

const KEYS = Object.keys(APPEARANCE_OPTIONS) as (keyof AppearanceOptions)[]

export const defaultAppearance = (config: AppearanceConfig): Appearance => ({ ...BASE, ...config.defaults })

export const offeredPresets = (config: AppearanceConfig): readonly AppearancePreset[] =>
  config.presets ?? APPEARANCE_OPTIONS.preset.filter((preset) => preset !== "brand")

/** Only what the user chose. Everything else follows the project's defaults, also when those change later. */
export type AppearanceChoices = Partial<Appearance>

/** Unknown or outdated stored values are dropped one option at a time. */
export function parseChoices(raw: string | null, config: AppearanceConfig): AppearanceChoices {
  let stored: Record<string, unknown> = {}
  try {
    const parsed: unknown = JSON.parse(raw ?? "{}")
    if (parsed && typeof parsed === "object") stored = parsed as Record<string, unknown>
  } catch {
    return {}
  }
  const allowed = (key: keyof AppearanceOptions): readonly unknown[] => (key === "preset" ? offeredPresets(config) : APPEARANCE_OPTIONS[key])
  return Object.fromEntries(KEYS.filter((key) => allowed(key).includes(stored[key])).map((key) => [key, stored[key]]))
}

/** Reading or writing storage throws when the browser blocks it. The app then runs on its defaults. */
export function loadChoices(config: AppearanceConfig): AppearanceChoices {
  try {
    return parseChoices(localStorage.getItem(config.storageKey), config)
  } catch {
    return {}
  }
}

export function saveChoices(config: AppearanceConfig, choices: AppearanceChoices) {
  try {
    if (Object.keys(choices).length === 0) localStorage.removeItem(config.storageKey)
    else localStorage.setItem(config.storageKey, JSON.stringify(choices))
  } catch {
    // The choice then lasts until the page is reloaded.
  }
}

export const loadAppearance = (config: AppearanceConfig): Appearance => ({ ...defaultAppearance(config), ...loadChoices(config) })

export function resolveMode(mode: Appearance["mode"]): "light" | "dark" {
  if (mode !== "system") return mode
  return matchMedia(DARK_QUERY).matches ? "dark" : "light"
}

/** Writes the attributes that design-system.css is keyed on. Call it before the first render to avoid a flash. */
export function applyAppearance(appearance: Appearance) {
  const root = document.documentElement
  root.classList.toggle("dark", resolveMode(appearance.mode) === "dark")
  root.dataset.style = appearance.style
  root.dataset.preset = appearance.preset
  root.dataset.ground = appearance.ground
  root.dataset.glass = appearance.glass
  root.dataset.motion = appearance.motion
  root.dataset.font = appearance.font
  root.dataset.radius = appearance.radius
  root.dataset.scale = appearance.scale
  root.dataset.density = appearance.density
}

export function onSystemModeChange(listener: () => void) {
  const query = matchMedia(DARK_QUERY)
  query.addEventListener("change", listener)
  return () => query.removeEventListener("change", listener)
}
