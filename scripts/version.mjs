// Sets the version everywhere it is written. Run: npm run set-version 0.2.0
// The changelog section is written by hand first: it is the only part a script cannot know.
// Right after a release: npm run set-version 0.3.0-dev. It opens an "Unreleased" section.
import { readFileSync, writeFileSync } from "node:fs"

const version = process.argv[2]
const at = (path) => new URL(`../${path}`, import.meta.url)
const read = (path) => readFileSync(at(path), "utf8")

if (!/^\d+\.\d+\.\d+(-dev)?$/.test(version ?? "")) {
  console.error("Give a version such as 0.2.0, or 0.3.0-dev after a release")
  process.exit(1)
}
const changelog = read("CHANGELOG.md")
const newest = /^## (\S+)/m.exec(changelog)?.[1]
if (version.endsWith("-dev")) {
  if (newest !== "Unreleased") writeFileSync(at("CHANGELOG.md"), changelog.replace(/^## /m, "## Unreleased\n\nNothing yet.\n\n## "))
} else if (newest !== version) {
  console.error(`CHANGELOG.md starts with ${newest}. Write the section for ${version} first.`)
  process.exit(1)
}

const pack = JSON.parse(read("package.json"))
const before = pack.version
const lock = JSON.parse(read("package-lock.json"))
pack.version = lock.version = lock.packages[""].version = version
writeFileSync(at("package.json"), `${JSON.stringify(pack, null, 2)}\n`)
writeFileSync(at("package-lock.json"), `${JSON.stringify(lock, null, 2)}\n`)
writeFileSync(at("registry/design-system.css"), read("registry/design-system.css").replace(/^\/\* Admin Design System \S+(?= )/, `/* Admin Design System ${version}.`))
// The guides tell people to take a release, never a state between two.
if (!version.endsWith("-dev")) for (const path of ["README.md", ...["vi", "en", "ja"].map((language) => `docs/content/guides/${language}/updating.md`)]) writeFileSync(at(path), read(path).replace(/git checkout v\d[\d.]*\d/g, `git checkout v${version}`))
console.log(`${before} -> ${version}. Now run npm run build.`)
