import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"

import { renderMarkdown } from "../docs/build/markup.ts"
import { readProps } from "../docs/build/props.ts"
import { COMPONENTS } from "../docs/content/components.ts"
import { GUIDES } from "../docs/content/guides.ts"
import { languageFor } from "../docs/text.ts"

const at = (path: string) => new URL(path, import.meta.url)
const { items } = JSON.parse(readFileSync(at("../registry.json"), "utf8")) as { items: { name: string }[] }
/** Explained in the guides on installation, languages and page-agent. */
const IN_GUIDES = ["starter", "labels", "page-agent"]

test("every item has a docs page, and every page an item", () => {
  assert.deepEqual(
    COMPONENTS.map(({ id }) => id).sort(),
    items.map(({ name }) => name).filter((name) => !IN_GUIDES.includes(name)).sort()
  )
})

test("the introduction counts the components right", () => {
  for (const language of ["vi", "en", "ja"]) assert.match(readFileSync(at(`../docs/content/guides/${language}/introduction.md`), "utf8"), new RegExp(`${COMPONENTS.length}( nhóm| groups|種類)`))
})

test("every example is shown, and exists", () => {
  const inGuides = GUIDES.flatMap(({ example }) => example ?? [])
  assert.deepEqual(
    [...COMPONENTS.flatMap(({ examples }) => examples.map(({ file }) => file)), ...inGuides].map((file) => `${file}.tsx`).sort(),
    readdirSync(at("../docs/examples")).sort()
  )
})

test("every component has a drawing for the list page", () => {
  const drawn = [...readFileSync(at("../docs/previews.tsx"), "utf8").matchAll(/^ {2}"?([\w-]+)"?: (?:\(|times\()/gm)].map(([, id]) => id)
  assert.deepEqual(drawn.sort(), COMPONENTS.map(({ id }) => id).sort())
})

test("every language says the same number of things", () => {
  for (const { id, rules } of COMPONENTS) for (const list of Object.values(rules)) assert.equal(list.length, rules.en.length, id)
  const guides = (language: string) => readdirSync(at(`../docs/content/guides/${language}`)).map((file) => [file, readFileSync(at(`../docs/content/guides/${language}/${file}`), "utf8").match(/^## /gm)?.length])
  for (const language of ["vi", "ja"]) assert.deepEqual(guides(language), guides("en"), language)
})

test("headings keep their letters in the address, and no two are the same", async () => {
  const ids = async (source: string) => (await renderMarkdown(source)).headings.map(({ id }) => id)
  assert.deepEqual(await ids("## Đặt tên\n\n## Font `ja`"), ["dat-ten", "font-ja"])
  assert.deepEqual(await ids("## ガイド\n\n## 数値と日付"), ["ガイド", "数値と日付"])
})

test("the first visit takes a language the browser asks for, or English", () => {
  assert.deepEqual([["ja-JP", "en"], ["fr-FR", "vi-VN"], ["VI"], ["de"], []].map(languageFor), ["ja", "vi", "vi", "en", "en"])
})

test("props are read with their type, default and note", () => {
  const props = readProps(import.meta.dirname + "/..")
  const table = props["data-table"].find(({ name }) => name === "DataTable")!
  const row = (name: string) => table.rows.find((item) => item.name === name)!
  assert.deepEqual([row("pageSize").type, row("pageSize").initial, row("pageSize").required], ["number", "10", false])
  assert.equal(row("rows").type, "Row[]")
  assert.match(row("empty").note, /EmptyState/)
  const signature = (file: string, name: string) => props[file].find((item) => item.name === name)?.text
  assert.equal(signature("notify", "notify.success"), "(message: string, action?: Action)")
  assert.equal(signature("use-hidden-columns", "useHiddenColumns")?.startsWith("(storageKey: string, defaults: readonly string[] = [])"), true)
  assert.equal(props["number-input"].find(({ name }) => name === "NumberInput")!.rest, "input")
})
