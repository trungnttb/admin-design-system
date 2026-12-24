// Puts everything an item needs into its own r/<name>.json, and the version range of each package this repository is tested with. shadcn looks up "./other.json" from the folder of the
// project that installs, not from the registry, so such a dependency cannot be left for it to resolve.
import { readFileSync, writeFileSync } from "node:fs"

const file = (name) => new URL(`../r/${name}.json`, import.meta.url)
const { items } = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"))
const built = new Map(items.map(({ name }) => [name, JSON.parse(readFileSync(file(name), "utf8"))]))
const { dependencies: tested } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
const withRange = (name) => {
  if (!tested[name]) throw new Error(`${name} is in registry.json but not in the dependencies of package.json`)
  return `${name}@${tested[name]}`
}
const local = (dependency) => /^\.\/(.+)\.json$/.exec(dependency)?.[1]

function withNeeds(name, seen = new Set()) {
  if (seen.has(name)) return []
  seen.add(name)
  const item = built.get(name)
  if (!item) throw new Error(`No item called ${name}`)
  return [...(item.registryDependencies ?? []).filter(local).flatMap((dependency) => withNeeds(local(dependency), seen)), item]
}

for (const { name } of items) {
  const parts = withNeeds(name)
  const files = new Map(parts.flatMap((part) => part.files ?? []).map((entry) => [entry.path, entry]))
  const all = (key) => [...new Set(parts.flatMap((part) => part[key] ?? []))].filter((dependency) => !local(dependency))
  const css = Object.assign({}, ...parts.map((part) => part.css))
  const item = { ...built.get(name), dependencies: all("dependencies").map(withRange), registryDependencies: all("registryDependencies"), files: [...files.values()], css }
  writeFileSync(file(name), `${JSON.stringify(item, null, 2)}\n`)
}
