import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import ts from "typescript"

const src = join(import.meta.dirname, "../src")
const CONTROLS =
  /^(button|input|textarea|select|a|Link|Button|Input|Textarea|Checkbox|Switch|SelectInput|SearchBox|SegmentedControl|SelectTrigger|SelectItem|ToggleGroupItem|DropdownMenu(Radio|Checkbox)?Item)$/

/** Every control in a file without a data-testid. asChild leaves it to the link inside, and spread props bring it along. */
function unnamed(path: string) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const found: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const { properties } = node.attributes
      const named = properties.some((item) =>
        ts.isJsxAttribute(item)
          ? /^(data-testid|asChild)$/.test(item.name.getText())
          : /^(props|rest)$/.test(item.expression.getText())
      )
      if (CONTROLS.test(node.tagName.getText()) && !named)
        found.push(
          `${path.slice(src.length + 1)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1} <${node.tagName.getText()}>`
        )
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

test("every control of this app's own screens has a data-testid", () => {
  const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
    (file) => file.endsWith(".tsx") && !file.startsWith("components")
  )
  assert.ok(files.length > 20)
  assert.deepEqual(
    files.flatMap((file) => unnamed(join(src, file))),
    []
  )
})
