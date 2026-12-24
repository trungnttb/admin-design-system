import type { PropTable } from "./props"

export interface Registry {
  items: { name: string; files?: { path: string }[] }[]
}

/** Shared by several components and never used by a project directly. */
const INTERNAL = ["drag-ghost.tsx", "pointer-drag.ts", "use-docked.ts", "use-return-focus.ts"].map((file) => `registry/${file}`)

/** The files an item brings itself. One that two items share is shown with the first. */
export function filesOf(registry: Registry, id: string) {
  const at = registry.items.findIndex((item) => item.name === id)
  const earlier = new Set(registry.items.slice(0, at).flatMap((item) => (item.files ?? []).map((file) => file.path)))
  return (registry.items[at].files ?? []).map((file) => file.path).filter((path) => !earlier.has(path) && !INTERNAL.includes(path))
}

/** Where the types on a page come from that its own files do not hold: name to file. */
export function sharedOf(props: Record<string, PropTable[]>, files: string[]) {
  const own = files.map((path) => path.replace(/^registry\/|\.tsx?$/g, ""))
  return tablesOf(props, files).flatMap((table) => {
    const home = Object.keys(props).filter((file) => props[file].includes(table))[0]
    return home && !own.includes(home) ? [{ name: table.name, file: home }] : []
  })
}

/** The components and functions of these files, then the types that they name. */
export function tablesOf(props: Record<string, PropTable[]>, files: string[]) {
  const all = files.flatMap((path) => props[path.replace(/^registry\/|\.tsx?$/g, "")] ?? [])
  const shown: PropTable[] = [...all.filter((table) => table.kind === "component"), ...all.filter((table) => table.kind === "function")]
  // Types from other files too, such as RenderLink: a page has to say what each name stands for.
  const types = [...all, ...Object.values(props).flat().filter((table) => table.exported && !all.some((own) => own.name === table.name))]
  for (const table of shown) for (const type of types) if (type.kind === "type" && !shown.includes(type) && [table.text ?? "", ...table.rows.map((row) => row.type)].some((text) => new RegExp(`\\b${type.name}\\b`).test(text))) shown.push(type)
  return shown
}
