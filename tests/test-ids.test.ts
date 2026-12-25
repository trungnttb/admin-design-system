import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import ts from "typescript"

import { readProps } from "../docs/build/props.ts"
import { testId } from "../registry/test-id.ts"

const root = join(import.meta.dirname, "..")
/** They draw nothing that a test could press or read. */
const NOTHING_TO_TEST = ["AppearanceProvider", "AppToaster", "DragGhost"]
const CONTROLS = /^(button|input|textarea|select|a|Button|Input|Textarea|Checkbox|Switch|InputGroupInput|InputGroupButton|SelectTrigger|SelectItem|ToggleGroupItem|SidebarTrigger|CommandInput|CommandItem|DropdownMenu(Radio|Checkbox)?Item|AlertDialog(Action|Cancel))$/

/** Every control in a file that has no data-testid. A link that looks like a button counts as one. */
function unnamed(path: string) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const names = node.attributes.properties.map((item) => (ts.isJsxAttribute(item) ? item.name.getText() : "..."))
      const spread = node.attributes.properties.some((item) => ts.isJsxSpreadAttribute(item) && /^(props|rest)$/.test(item.expression.getText()))
      if ((CONTROLS.test(node.tagName.getText()) || node.attributes.getText().includes("buttonVariants(")) && !names.includes("data-testid") && !spread) found.push(`${path.slice(root.length + 1)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1} <${node.tagName.getText()}>`)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}
const filesIn = (folder: string) => readdirSync(join(root, folder)).filter((file) => file.endsWith(".tsx")).map((file) => join(root, folder, file))

test("a test id is made of ids and stays readable", () => {
  assert.equal(testId("orders", "row", "PO 1042"), "orders-row-PO-1042")
  assert.equal(testId("app-shell", "nav", "/purchase-orders/new"), "app-shell-nav-purchase-orders-new")
  assert.equal(testId("app-shell", "nav", "/"), "app-shell-nav-root")
  assert.equal(testId("field", "lines.0.name"), "field-lines.0.name")
  assert.equal(testId("tree", "item", "Thép tấm"), "tree-item-Thép-tấm")
})

test("every component takes a data-testid", () => {
  const components = Object.values(readProps(root)).flat().filter(({ kind }) => kind === "component")
  assert.ok(components.length > 50)
  assert.deepEqual(components.filter(({ name, rows }) => !NOTHING_TO_TEST.includes(name) && !rows.some((row) => row.name === "data-testid")).map(({ name }) => name), [])
})

test("every control in a component has a data-testid", () => assert.deepEqual(filesIn("registry").flatMap(unnamed), []))

test("every control in an example has a data-testid, because examples are copied", () => assert.deepEqual(filesIn("docs/examples").flatMap(unnamed), []))
