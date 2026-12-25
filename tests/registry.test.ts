import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8")
const { items } = JSON.parse(read("../registry.json")) as { items: { name: string }[] }

/** "@scope/name@^1.2.3" is "@scope/name". */
const nameOf = (dependency: string) => dependency.replace(/(?<=.)@[^@]*$/, "")

test("each built item brings every file and package it imports", () => {
  for (const { name } of items) {
    const item = JSON.parse(read(`../r/${name}.json`)) as { dependencies: string[]; registryDependencies: string[]; files: { path: string; content: string }[] }
    const own = new Set(item.files.map((file) => file.path.replace(/^registry\//, "").replace(/\.tsx?$/, "")))
    for (const file of item.files) {
      for (const [, source] of file.content.matchAll(/from "([^"]+)"/g)) {
        const where = `${name}: ${file.path} imports ${source}. Add it to this item in registry.json: registryDependencies for a component, dependencies for a package`
        const ui = /^@\/components\/ui\/(.+)$/.exec(source)
        if (source === "react" || source === "react-dom" || source === "@/lib/utils" || source === "@/hooks/use-mobile") continue
        if (ui) assert.ok(item.registryDependencies.includes(ui[1]), where)
        else if (source.startsWith("@/")) assert.ok(own.has(source.replace(/^@\/\w+\//, "")), where)
        else assert.ok(item.dependencies.some((dependency) => source === nameOf(dependency) || source.startsWith(`${nameOf(dependency)}/`)), where)
      }
    }
  }
})

test("each package comes with the range this repository is tested with", () => {
  const { dependencies } = JSON.parse(read("../package.json")) as { dependencies: Record<string, string> }
  for (const { name } of items) for (const dependency of (JSON.parse(read(`../r/${name}.json`)) as { dependencies: string[] }).dependencies) assert.equal(dependency, `${nameOf(dependency)}@${dependencies[nameOf(dependency)]}`, name)
})

test("the built items hold the current source", () => {
  for (const { name } of items) {
    const item = JSON.parse(read(`../r/${name}.json`)) as { files: { path: string; content: string }[] }
    for (const file of item.files) assert.equal(file.content.replaceAll("\r\n", "\n"), read(`../${file.path}`).replaceAll("\r\n", "\n"), `${name}: ${file.path}. Run npm run build`)
  }
})

test("the version is the same in the package and the CSS, and the changelog has it", () => {
  const { version } = JSON.parse(read("../package.json")) as { version: string }
  assert.ok(read("../registry/design-system.css").startsWith(`/* Admin Design System ${version}.`))
  const changelog = read("../CHANGELOG.md")
  // Between two releases the version ends in -dev, so that a project can tell a copy of that time from a release.
  if (version.endsWith("-dev")) assert.match(changelog, /^## Unreleased$/m)
  else assert.equal(/^## (\S+)/m.exec(changelog)?.[1], version)
})

test("the guides name a release that is out or about to be", () => {
  const newest = /^## (\d\S*)/m.exec(read("../CHANGELOG.md"))?.[1]
  for (const path of ["../README.md", ...["vi", "en", "ja"].map((language) => `../docs/content/guides/${language}/updating.md`)]) assert.ok(read(path).includes(`git checkout v${newest}`), path)
})

test("no file starts with a comment, because shadcn drops the ones before the first statement", () => {
  for (const file of readdirSync(new URL("../registry", import.meta.url)).filter((name) => /\.tsx?$/.test(name))) assert.doesNotMatch(read(`../registry/${file}`), /^\s*\/[/*]/, file)
})

test("a button says that it does not submit the form it may stand in", () => {
  for (const file of readdirSync(new URL("../registry", import.meta.url)).filter((name) => name.endsWith(".tsx"))) {
    // Up to the first handler: an arrow would end the tag for this expression.
    for (const [tag] of read(`../registry/${file}`).matchAll(/<(?:Button|button)\b(?:(?!on[A-Z]\w+=)[^>])*/g)) assert.match(tag, /\btype=/, `${file}: ${tag}`)
  }
})

test("shadcn's Button still has the classes that the CSS knows it and its variants by", () => {
  const button = read("../gallery/components/ui/button.tsx")
  const variant = (name: string) => new RegExp(`\\b${name}:\\s*"([^"]+)"`).exec(button)?.[1].split(" ") ?? []
  const marks = { default: "bg-primary", outline: "border-border", ghost: "dark:hover:bg-muted/50", link: "underline-offset-4" }
  assert.match(button, /"group\/button /)
  for (const [name, mark] of Object.entries(marks)) {
    assert.ok(variant(name).includes(mark), `${name} has lost ${mark}`)
    for (const other of [...Object.keys(marks), "secondary", "destructive"]) if (other !== name) assert.ok(!variant(other).includes(mark), `${other} has ${mark} too`)
  }
})
