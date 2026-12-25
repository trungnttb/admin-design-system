import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"

import { checkFile } from "../registry/file-rules.ts"
import { isoToLocalDate, localDateToIso } from "../registry/form-values.ts"
import { treeKey, treeLetter, visibleNodes } from "../registry/tree-model.ts"

const nodes = [{ id: "a", label: "A", children: [{ id: "a1", label: "A1" }, { id: "a2", label: "A2" }] }, { id: "b", label: "B" }]

test("a closed branch hides its children", () => {
  assert.deepEqual(visibleNodes(nodes, new Set()).map((row) => row.node.id), ["a", "b"])
  assert.deepEqual(visibleNodes(nodes, new Set(["a"])).map((row) => [row.node.id, row.level]), [["a", 1], ["a1", 2], ["a2", 2], ["b", 1]])
})

test("tree keys open, enter, leave and close a branch", () => {
  const shut = visibleNodes(nodes, new Set())
  const open = new Set(["a"])
  const rows = visibleNodes(nodes, open)
  assert.deepEqual(treeKey("ArrowRight", "a", shut, new Set()), { open: "a" })
  assert.deepEqual(treeKey("ArrowRight", "a", rows, open), { focus: "a1" })
  assert.deepEqual(treeKey("ArrowLeft", "a2", rows, open), { focus: "a" })
  assert.deepEqual(treeKey("ArrowLeft", "a", rows, open), { close: "a" })
  assert.deepEqual(treeKey("End", "a", rows, open), { focus: "b" })
  assert.equal(treeKey("ArrowDown", "b", rows, open), null)
})

test("a letter goes to the next name that starts with it, without tone marks", () => {
  const rows = visibleNodes([{ id: "1", label: "Điện" }, { id: "2", label: "Bao bì" }, { id: "3", label: "Dầu" }], new Set())
  assert.deepEqual(treeLetter("d", "1", rows), { focus: "3" })
  assert.deepEqual(treeLetter("d", "3", rows), { focus: "1" })
  assert.equal(treeLetter("x", "1", rows), null)
})

test("files are checked by extension and size", () => {
  assert.equal(checkFile({ name: "Báo giá.PDF", size: 10 }, [".pdf"], 1), "ok")
  assert.equal(checkFile({ name: "run.pdf.exe", size: 10 }, [".pdf"], 1), "type")
  assert.equal(checkFile({ name: "a.pdf", size: 1024 * 1024 + 1 }, [".pdf"], 1), "size")
})

test("calendar days survive the round trip in the local time zone", () => {
  for (const day of ["2026-01-01", "2026-12-31", "2028-02-29"]) assert.equal(localDateToIso(isoToLocalDate(day)), day)
})

/** What compiles, or nearly, and then does nothing: Base UI has other names for it. */
const RADIX: [RegExp, string][] = [
  [/\basChild\b/, "asChild: use render"],
  [/<DropdownMenu\w*Item\b(?:(?!<|=>)[\s\S])*?\bonSelect=/, "onSelect on a menu item never runs: use onClick"],
  [/data-\[state=(?:open|closed|checked|unchecked|active|on|off)\]|\[data-state="?(?:open|closed|checked|active|on)\b/, "data-state: use data-open, data-checked, data-active, data-pressed"],
  [/--radix-|from "(?:radix-ui|@radix-ui)/, "Radix itself"],
  [/on(?:Open|Close)AutoFocus|onEscapeKeyDown|onInteractOutside|onPointerDownOutside/, "use initialFocus, finalFocus or the details of onOpenChange"],
  [/<Select(?=[\s>])(?!\s+(?:\w+=(?:"[^"]*"|\{[^{}]*\})\s+)*items=)/, "a Select without items shows the value instead of its label: put items first"],
  [/className(?:=\{|: )buttonVariants\(/, "buttonVariants() goes through cn(), which drops the classes that a variant replaces"],
]

test("nothing is written for Radix", () => {
  const root = new URL("../", import.meta.url)
  for (const folder of ["registry", "gallery", "screens", "docs", "examples/erp/src"]) {
    const files = readdirSync(new URL(folder, root), { recursive: true, encoding: "utf8" })
    // components/ui is shadcn's own, and guides name the old way to warn about it.
    for (const file of files.filter((name) => /\.(tsx?|css)$/.test(name) && !/(^|[\\/])(dist|node_modules|ui)[\\/]/.test(name))) {
      const source = readFileSync(new URL(`${folder}/${file.replaceAll("\\", "/")}`, root), "utf8")
      for (const [pattern, instead] of RADIX) assert.doesNotMatch(source, pattern, `${folder}/${file}: ${instead}`)
    }
  }
})
