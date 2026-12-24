# Colours, presets and a brand colour

Every colour in the components is a CSS variable. A preset, or light and dark, changes the values of those variables; the components stay as they are.

## The starting look, and what people can choose

Set it in `src/appearance-config.ts`:

```ts
export const appearanceConfig: AppearanceConfig = {
  storageKey: "erp.appearance",
  defaults: { style: "macos", preset: "blue" },
  presets: ["neutral", "blue", "coffee", "midnight"],
}
```

| Option | Values |
| --- | --- |
| `style` | `default`, `macos` |
| `preset` | `brand`, `neutral`, `teal`, `blue`, `plum`, `forest`, `amber`, `coffee`, `midnight` |
| `mode` | `light`, `dark`, `system` |
| `ground` | `plain`: the page has the colour of the cards. `tinted`: a grey page with white cards. Only the Default style uses it |
| `glass`, `motion` | `on`, `off`. Only the macOS style uses them |
| `font` | `inter`, `be-vietnam-pro`, `ibm-plex-sans` |
| `scale` | `sm`, `md`, `lg` |
| `radius` | `none`, `sm`, `md`, `lg` |
| `density` | `comfortable`, `compact` |
| `layout` | `centered`, `full` |
| `navbar` | `sticky`, `floating`, `static` |
| `sidebarVariant` | `sidebar`, `inset`, `floating` |
| `sidebarMode` | `expanded`, `icon`, `hidden` |

`coffee` and `midnight` also change grounds, lines and words. The others mostly change the main colour.

## Use a brand colour

Set three variables in the project's `index.css`, then add `"brand"` to `presets`:

```css
:root {
  --brand: oklch(0.5 0.14 35);
  --brand-dark: oklch(0.78 0.12 40);
  --brand-hue: 35;
}
```

`--brand` needs 4.5:1 against white, so that the words on a button can be read. `--brand-dark` is a lighter version for dark mode. `--brand-hue` is the hue mixed faintly into the grounds.

To start with it, also set `defaults.preset` to `"brand"`.

All three are needed. Without `--brand-hue` the grounds are slightly blue, and without `--brand` the main colour is black.

There is one place for a project's own colour, and the list of presets is fixed: a new one is added in the design system, not in a project.

## Change one variable

Write it in the project's `index.css` with `!important`, for light and for dark:

```css
:root {
  --success: oklch(0.45 0.13 150) !important;
  --border: oklch(0.88 0.01 250) !important;
}
.dark {
  --success: oklch(0.84 0.14 150) !important;
  --border: oklch(1 0 0 / 14%) !important;
}
```

Without `!important` nothing happens: the design system sets its variables with a stronger selector, so that shadcn's own `:root` block in the same file cannot undo them. A changed `--radius` or `--row-height` also overrules what people choose in the Theme Customizer, so leave those options out with `hide`.

Text needs 4.5:1 against its ground, and the edge of a field, `--field`, 3:1. No check does that for a colour of the project.

A font of the project's own goes in the same way, after its import:

```css
:root { --app-font: "Source Sans 3 Variable" !important; }
```

## Colours in the project's own code

Use the classes named after the variables, never a colour code:

```tsx
<p className="text-muted-foreground">Updated 5 minutes ago</p>
<div className="rounded-xl border bg-card p-4">…</div>
```

- `primary` is for the main button and the selected item. Most of a screen is ground, words and lines.
- `success`, `warning`, `danger` and `neutral` are for states, and are the same in every preset.
- `chart-1` is what was measured, `chart-2` what it is compared with. Different groups use `series-1` to `series-5`.

## The macOS style

Capsule buttons, see-through menus, layered shadows and short springs. Only what lies above other content is see-through: sidebar, top bar, menus, dialogs and messages. People can turn off both glass and motion.
