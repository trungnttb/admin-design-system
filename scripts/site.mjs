// Builds the whole site into dist/, as GitHub Pages gets it: the docs, and the ERP under examples/erp/. Needs `npm ci` here and in examples/erp.
// npm run site -- --serve opens it at the address path it has there.
import { spawn } from "node:child_process"
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { dirname, join } from "node:path"

import { COMPONENTS } from "../docs/content/components.ts"
import { GUIDES } from "../docs/content/guides.ts"
import { answer, base, homepage } from "./pages.mjs"

const root = join(import.meta.dirname, "..")
const dist = join(root, "dist")
const read = (path) => readFileSync(join(root, path), "utf8")

const build = (folder, ...args) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--logLevel", "warn", "--emptyOutDir=false", ...args], { cwd: join(root, folder), stdio: "inherit" })
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`The build of ${folder} failed`))))
  })

rmSync(dist, { recursive: true, force: true })
await Promise.all([
  build(".", "--config", "docs/vite.config.ts", `--base=${base}`, "--outDir", dist),
  build("examples/erp", `--base=${base}examples/erp/`, "--outDir", join(dist, "examples/erp")),
])

// Pages has no rule for "every address is this app", so each page is a file of its own. That also gives each its own title where a link is shown.
const template = read("dist/index.html")
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")
const page = (path, title, summary) => {
  const words = { title: escape(title ? `${title} · Admin Design System` : "Admin Design System"), summary: summary && escape(summary.replaceAll("`", "")) }
  let html = template.replace(/<title>.*<\/title>/, () => `<title>${words.title}</title>`).replace(/(property="og:title" content=")[^"]*/, (_, start) => start + words.title)
  if (summary) html = html.replace(/((?:name="description"|property="og:description") content=")[^"]*/g, (_, start) => start + words.summary)
  html = html.replace(/(rel="canonical" href="|property="og:url" content=")[^"]*/g, (_, start) => `${start}${homepage}/${path}`)
  const file = join(dist, `${path}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}
for (const { slug, title, summary } of GUIDES) page(`docs/${slug}`, title.en, summary.en)
page("components", "Components", `${COMPONENTS.length} groups of components for admin apps, each with a working example, its props and the command that installs it.`)
for (const { id, title, summary } of COMPONENTS) page(`components/${id}`, title, summary.en)
for (const file of readdirSync(join(root, "docs/examples"))) page(`preview/${file.replace(".tsx", "")}`)
const screens = [...read("screens/app.tsx").matchAll(/\{ path: "([\w/-]+)"/g)].map(([, path]) => path)
for (const path of ["", ...screens]) page(`preview/home${path && `/${path}`}`)

// What is left are records of the ERP and wrong addresses. The app they belong to draws both, at the address that was asked for.
writeFileSync(
  join(dist, "404.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin Design System</title>
    <script>
      const erp = "${base}examples/erp/"
      fetch(location.pathname.startsWith(erp) ? erp : "${base}")
        .then((response) => response.text())
        .then((html) => {
          document.open()
          document.write(html)
          document.close()
        })
    </script>
  </head>
  <body>
    <noscript><a href="${base}">Admin Design System</a></noscript>
  </body>
</html>
`
)
console.log(`dist/ is ready for ${homepage}/`)

if (process.argv.includes("--serve")) {
  const port = Number(process.env.PORT) || 4173
  createServer(answer).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}${base}`))
}
