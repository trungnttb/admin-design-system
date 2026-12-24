// Writes the Claude Design tokens from registry/design-system.css, so the two never drift. --check only compares.
import { readFileSync, writeFileSync } from "node:fs"

const css = readFileSync(new URL("../registry/design-system.css", import.meta.url), "utf8").replaceAll("\r\n", "\n")
const target = new URL("../claude-design/project/tokens.json", import.meta.url)

const read = (selector) => {
  const start = css.indexOf(`\n${selector} {\n`)
  if (start < 0) throw new Error(`No rule for ${selector}`)
  const body = css.slice(start, css.indexOf("\n}", start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2]]))
}
// Claude Design reads plain colours and "{name}" aliases, not var() or a percentage alpha.
const value = (raw) =>
  raw.replace(/^var\(--([\w-]+)\)$/, "{$1}").replace(/^oklch\(1 0 0 \/ (\d+)%\)$/, (_, alpha) => `rgba(255,255,255,${alpha / 100})`)

/** Claude Design drops a color-mix(), so a mix of two greys is worked out here. */
const mixed = (raw, theme) => {
  const mix = /^color-mix\(in oklab, var\(--([\w-]+)\) (\d+)%, var\(--([\w-]+)\)\)$/.exec(raw)
  if (!mix) return raw
  const [first, second] = [mix[1], mix[3]].map((name) => {
    const grey = /^oklch\(([\d.]+) 0 0\)$/.exec(theme[name])
    if (!grey) throw new Error(`${name} is no plain grey: ${theme[name]}`)
    return Number(grey[1])
  })
  const share = Number(mix[2]) / 100
  return `oklch(${Number((first * share + second * (1 - share)).toFixed(3))} 0 0)`
}

const light = { ...read(":root"), ...read(":root[data-preset]") }
const dark = { ...read(".dark"), ...read(":root.dark[data-preset]") }

const readable = (name, theme) => {
  const result = value(mixed(theme[name], theme))
  if (/var\(|color-mix\(/.test(result)) throw new Error(`Claude Design cannot read ${name}: ${result}`)
  return result
}

const USAGE = {
  background: "Page ground.",
  foreground: "Text on background and card.",
  card: "Panels, tables, stat cards.",
  popover: "Menus and dialogs.",
  primary: "The one main action per screen, the selected segment, the first chart series. Swap it for the project's preset.",
  "primary-foreground": "Text and icons on primary.",
  secondary: "Quiet filled buttons.",
  muted: "Selected table rows, keyboard hints.",
  "muted-foreground": "Labels, hints, column heads. 4.5:1 on background and card.",
  accent: "Hover and the current menu item outside the sidebar.",
  destructive: "Invalid fields. For a status use danger.",
  border: "Panel edges and row rules.",
  input: "Edges of outline buttons and of groups of buttons. Fainter than 3:1 on background: for a field use field.",
  field: "Edges of fields: 3:1 on background and card.",
  ring: "Focus ring.",
  sidebar: "Sidebar ground.",
  "sidebar-accent": "The current sidebar item.",
  "chart-1": "The main series: always the primary colour.",
  "chart-2": "The series compared against, such as budget or last year.",
  "series-1": "First kind of thing in a chart. Each thing keeps its number, whatever is filtered out.",
  "series-2": "Second kind. The order is chosen so that neighbours stay apart for colour-blind readers.",
  "series-3": "Third kind.",
  "series-4": "Fourth kind. Print the number beside the mark: faint on white.",
  "series-5": "Fifth kind. More than five: group the rest.",
  success: "Text and icon of a finished or approved state, on success-soft.",
  warning: "Text and icon of something to check before acting, on warning-soft.",
  danger: "Text and icon of late, failed or expired, on danger-soft.",
  neutral: "Text and icon of a state that asks for nothing yet, on neutral-soft.",
}
const usage = (name) => {
  if (USAGE[name]) return USAGE[name]
  if (name.startsWith("preset-")) return `Primary colour of the ${name.slice(7)} preset.`
  if (name.endsWith("-soft")) return `Ground of the ${name.slice(0, -5)} badge.`
  if (name.endsWith("-foreground")) return `Text on ${name.slice(0, -11)}.`
  if (!name.startsWith("sidebar-")) throw new Error(`No usage for ${name}`)
  return `Same role as ${name.slice(8)}, in the sidebar.`
}

const style = (name, fontSize, lineHeight, fontWeight, sample, use) => ({ name, fontSize, lineHeight, fontWeight, sample, usage: use })
const list = (rows) => ({ tokens: rows.map(([name, tokenValue, use]) => ({ name, value: tokenValue, usage: use })) })
const tokens = {
  name: "Admin Design System",
  version: 1,
  color: {
    themes: [{ id: "light", name: "Light" }, { id: "dark", name: "Dark" }],
    tokens: Object.keys(light).map((name) => ({
      name,
      value: { light: readable(name, light), dark: readable(name, { ...light, ...dark }) },
      usage: usage(name),
    })),
  },
  type: {
    families: {
      sans: "Inter, system-ui, sans-serif",
      "be-vietnam-pro": "\"Be Vietnam Pro\", system-ui, sans-serif",
      "ibm-plex-sans": "\"IBM Plex Sans\", system-ui, sans-serif",
    },
    groups: [
      {
        name: "Text",
        family: "sans",
        styles: [
          style("page-title", "24px", "32px", 600, "Đơn mua hàng", "The page's h1. A noun, no greeting."),
          style("figure", "20px", "28px", 600, "1.210.670.000", "The number in a stat card. Tabular figures."),
          style("panel-title", "16px", "22px", 500, "Ngân sách còn lại", "Panel headings."),
          style("body", "14px", "20px", 400, "Thép Minh Khoa", "Cells, menus, running text."),
          style("label", "14px", "20px", 500, "Duyệt đơn", "Buttons, field labels, the cell that names the row."),
          style("badge", "13px", "20px", 500, "Quá hạn duyệt 2 ngày", "Status badges."),
          style("caption", "12px", "16px", 400, "Trưởng phòng mua hàng", "Second line in the sidebar only."),
        ],
      },
    ],
  },
  spacing: list([
    ["space-1", "4px", "Between an icon and its text in a badge."],
    ["space-2", "8px", "Between buttons."],
    ["space-3", "12px", "Side padding of a table cell."],
    ["space-4", "16px", "Padding of a panel; gap between panels."],
    ["space-6", "24px", "Page padding from 768px up."],
    ["control", "32px", "Height of buttons and fields."],
    ["row-comfortable", "52px", "Table row, default."],
    ["row-compact", "36px", "Table row for people who work in the table all day."],
  ]),
  radius: list([
    ["radius-sm", "6px", "Small marks."],
    ["radius-md", "8px", "Badges, menu items."],
    ["radius-lg", "10px", "Buttons and fields."],
    ["radius-xl", "14px", "Panels, tables, stat cards."],
  ]),
}

const text = JSON.stringify(tokens, null, 1) + "\n"
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== text) {
    console.error("claude-design tokens are out of date: run npm run build")
    process.exit(1)
  }
} else writeFileSync(target, text)
