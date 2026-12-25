// Writes the documentation for AI from the same sources as the docs site, so it cannot say anything else:
// a Claude Code skill in skills/, the item that installs it in a project (r/ai.json), and llms.txt for the site.
// --check only compares.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"

import { filesOf, sharedOf, tablesOf } from "../docs/build/items.ts"
import { readProps } from "../docs/build/props.ts"
import { COMPONENTS } from "../docs/content/components.ts"
import { uiLabels } from "../registry/labels.ts"

const root = join(import.meta.dirname, "..")
const read = (path) => readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n")
const registry = JSON.parse(read("registry.json"))
/** Where the site is. An AI is given these texts without the page around them, so the links in them are whole. */
const SITE = registry.homepage
const { version } = JSON.parse(read("package.json"))
const props = readProps(root)
const GUIDES = { "list-page": "A complete list page: filters in the URL, bulk action with undo, quick look, all empty states", "base-ui": "Base UI, not Radix: links, triggers, menus, selects, focus. Read before using components/ui directly", installation: "Set up a project", theming: "Colours, presets and a brand colour", languages: "Labels, numbers and dates in another language", testing: "Names of data-testid, and what is left to do for accessibility", "page-agent": "Let an AI use the pages of the running app, with steps that ask a person", updating: "Bring in a new version" }
const SKILL = "skills/admin-design-system"

const comment = (note) => (note ? `  /** ${note} */\n` : "")
const shape = (table) => {
  if (table.text) return `${table.note ? `/** ${table.note} */\n` : ""}${table.kind === "function" ? `${table.name}${table.text}` : `type ${table.name} = ${table.text}`}`
  const lines = table.rows.map((row) => `${comment(row.note)}  ${row.name}${row.required ? "" : "?"}: ${row.type}${row.initial ? ` // default ${row.initial}` : ""}`)
  const rest = table.rest ? [`  // and every prop of ${table.rest}`] : []
  return `${table.note ? `/** ${table.note} */\n` : ""}${table.kind === "component" ? `<${table.name}>` : `interface ${table.name}${table.generics ?? ""}`} {\n${[...lines, ...rest].join("\n")}\n}`
}
/** Where a file is once it is installed, and what a page takes from it. */
const imports = (path) => {
  const name = path.replace(/^registry\/|\.\w+$/g, "")
  const { type, target } = registry.items.flatMap((item) => item.files ?? []).find((file) => file.path === path)
  if (target) return `- \`${target.replace("~/", "")}\``
  const folder = { "registry:lib": "lib", "registry:hook": "hooks" }[type] ?? "components"
  const names = [...read(path).matchAll(/^export (?:async )?(?:function|const|interface|type) (\w+)/gm)].map(([, exported]) => exported)
  return `- \`@/${folder}/${name}\`: ${names.map((exported) => `\`${exported}\``).join(", ")}`
}

/** Types that this page names and another item's file holds. Installing the item brings that file along. */
const shared = (files) =>
  Object.entries(Object.groupBy(sharedOf(props, files), ({ file }) => file)).map(([file, types]) => {
    const { type } = registry.items.flatMap((item) => item.files ?? []).find(({ path }) => path.replace(/^registry\/|\.tsx?$/g, "") === file)
    return `- \`@/${{ "registry:lib": "lib", "registry:hook": "hooks" }[type] ?? "components"}/${file}\`, types only: ${types.map(({ name }) => `\`${name}\``).join(", ")}`
  })

const pages = Object.fromEntries(
  COMPONENTS.map((page) => {
    const files = filesOf(registry, page.id)
    const text = [
      `# ${page.title}`,
      page.summary.en,
      `Item: \`${page.id}\``,
      `## Imports\n\n${[...files.map(imports), ...shared(files)].join("\n")}`,
      `## Rules\n\n${page.rules.en.map((rule) => `- ${rule}`).join("\n")}`,
      ...page.examples.map(({ file, title }) => `## Example: ${title.en}\n\n\`\`\`tsx\n${read(`docs/examples/${file}.tsx`).trim()}\n\`\`\``),
      `## Props and functions\n\n\`?\` marks an optional one.\n\n\`\`\`ts\n${tablesOf(props, files).map(shape).join("\n\n")}\n\`\`\``,
    ].join("\n\n")
    return [page.id, `${text}\n`]
  })
)
/** Every ready-made label, so that none is written a second time. */
const keys = Object.entries(uiLabels.en).map(([name, value]) => `- \`${name}\`: ${typeof value === "string" ? `"${value}"` : Object.keys(value).join(", ")}`)
const EXTRA = {
  "list-page": `\n## The page\n\n\`\`\`tsx\n${read("docs/examples/list-page.tsx").trim()}\n\`\`\`\n`,
  languages: `\n## Every key of uiLabels\n\n${keys.join("\n")}\n\n\`InlineEdit\`, \`DateRangePicker\`, \`PlanTable\` and the \`hint\` of \`FileUpload\` have none: their labels name the content, so they come from the project.\n`,
}
const guides = Object.fromEntries(Object.entries(GUIDES).map(([slug, title]) => [slug, `# ${title}\n\n${read(`docs/content/guides/en/${slug}.md`).replace(/\]\(\/components\/([\w-]+)\)/g, "]($1.md)").replace(/\]\(\/docs\/([\w-]+)\)/g, (_, page) => (page in GUIDES ? `](guide-${page}.md)` : `](${SITE}/docs/${page})`))}${EXTRA[slug] ?? ""}`]))

const row = (page) => `| ${page.summary.en.replaceAll("|", "\\|")} | ${page.title} | [${page.id}](references/${page.id}.md) |`
const skill = read("docs/content/skill.md")
  .replace("{{version}}", version)
  .replace("{{components}}", `| For | Component | Read |\n| --- | --- | --- |\n${COMPONENTS.map(row).join("\n")}`)
  .replace("{{guides}}", Object.entries(GUIDES).map(([slug, title]) => `- [${title}](references/guide-${slug}.md)`).join("\n"))

const references = [...Object.entries(pages), ...Object.entries(guides).map(([slug, text]) => [`guide-${slug}`, text])]
const skillFiles = { "SKILL.md": skill, ...Object.fromEntries(references.map(([name, text]) => [`references/${name}.md`, text])) }

const item = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "ai",
  type: "registry:file",
  title: "Guide for AI",
  description: "A Claude Code skill: which component to use, its props, examples and rules.",
  files: Object.entries(skillFiles).map(([path, content]) => ({ path: `${SKILL}/${path}`, content, type: "registry:file", target: `~/.claude/skills/admin-design-system/${path}` })),
}

const body = skill.replace(/^---[\s\S]*?---\n+/, "")
const llms = `# Admin Design System

> React components, colours and rules for admin apps, installed as source with the shadcn CLI. Version ${version}. React 19, Tailwind CSS v4, shadcn/ui on Base UI.

Read the page of a component before using it: the props are strict. Every page is markdown with imports, rules, an example and all props.

## Guides

${Object.entries(GUIDES).map(([slug, title]) => `- [${title}](${SITE}/docs/${slug}.md)`).join("\n")}
- [Rules and patterns](${SITE}/docs/rules.md): what every screen follows, with wrong and right code

## Components

${COMPONENTS.map((page) => `- [${page.title}](${SITE}/components/${page.id}.md): ${page.summary.en}`).join("\n")}

## Optional

- [Everything in one file](${SITE}/llms-full.txt)
- [Install the Claude Code skill](${SITE}/r/ai.json): \`npx shadcn@latest add ${SITE}/r/ai.json\`
`
const forSite = (text) => text.replaceAll("references/<id>.md", `${SITE}/components/<id>.md`).replace(/references\/guide-([\w-]+)\.md/g, `${SITE}/docs/$1.md`).replace(/references\/([\w-]+)\.md/g, `${SITE}/components/$1.md`)

const onSite = (text) => text.replace(/\]\(guide-([\w-]+)\.md\)/g, `](${SITE}/docs/$1.md)`).replace(/\]\(([\w-]+)\.md\)/g, `](${SITE}/components/$1.md)`)

const outputs = {
  ...Object.fromEntries(Object.entries(skillFiles).map(([path, text]) => [`${SKILL}/${path}`, text])),
  "r/ai.json": `${JSON.stringify(item, null, 2)}\n`,
  "docs/ai/llms.txt": llms,
  "docs/ai/llms-full.txt": [forSite(body), ...Object.values(guides).map(onSite), ...Object.values(pages)].join("\n---\n\n"),
  "docs/ai/docs/rules.md": forSite(body),
  ...Object.fromEntries(Object.entries(guides).map(([slug, text]) => [`docs/ai/docs/${slug}.md`, onSite(text)])),
  ...Object.fromEntries(Object.entries(pages).map(([id, text]) => [`docs/ai/components/${id}.md`, text])),
}

if (process.argv.includes("--check")) {
  const old = Object.entries(outputs).filter(([path, text]) => !existsSync(join(root, path)) || read(path) !== text)
  const extra = readdirSync(join(root, SKILL, "references")).filter((file) => !(`references/${file}` in skillFiles))
  if (old.length || extra.length) {
    console.error(`The documentation for AI is behind its sources. Run npm run build.\n${[...old.map(([path]) => path), ...extra].join("\n")}`)
    process.exit(1)
  }
} else {
  // Generated folders: a component that was renamed must not leave its old page behind.
  for (const folder of [SKILL, "docs/ai"]) rmSync(join(root, folder), { recursive: true, force: true })
  for (const [path, text] of Object.entries(outputs)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  console.log(`${Object.keys(outputs).length} files for AI`)
}
