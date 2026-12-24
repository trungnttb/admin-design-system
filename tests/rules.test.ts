import assert from "node:assert/strict"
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
