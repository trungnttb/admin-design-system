import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { APPEARANCE_OPTIONS, parseChoices } from "../registry/appearance.ts"
import { themeCustomizerLabels } from "../registry/theme-customizer-labels.ts"

const config = { storageKey: "test", defaults: { preset: "teal" } } as const
const css = readFileSync(new URL("../registry/design-system.css", import.meta.url), "utf8")

test("a project's defaults apply until the user chooses", () => {
  assert.deepEqual(parseChoices(null, config), {})
  assert.deepEqual(parseChoices('{"preset":"blue"}', config), { preset: "blue" })
})

test("stored values that are not offered fall back one option at a time", () => {
  assert.deepEqual(parseChoices("{broken", config), {})
  assert.deepEqual(parseChoices('{"font":"ibm-plex-sans","radius":"huge"}', config), { font: "ibm-plex-sans" })
})

test("the brand preset is only accepted by a project that offers it", () => {
  assert.equal(parseChoices('{"preset":"brand"}', config).preset, undefined)
  assert.equal(parseChoices('{"preset":"brand"}', { ...config, presets: ["brand", "teal"] }).preset, "brand")
})

test("every preset, font, radius and density has a CSS rule", () => {
  for (const preset of APPEARANCE_OPTIONS.preset) {
    assert.ok(css.includes(`[data-swatch="${preset}"]`), preset)
    if (preset !== "neutral") assert.ok(css.includes(`:root[data-preset="${preset}"]`), preset)
  }
  for (const key of ["font", "radius", "density"] as const) {
    for (const value of APPEARANCE_OPTIONS[key]) assert.ok(css.includes(`[data-${key}="${value}"]`), `${key} ${value}`)
  }
})

test("every language labels every option", () => {
  for (const labels of Object.values(themeCustomizerLabels)) {
    for (const [group, options] of Object.entries(labels.options)) {
      assert.deepEqual(Object.keys(options).sort(), [...APPEARANCE_OPTIONS[group as keyof typeof APPEARANCE_OPTIONS]].sort())
    }
  }
})
