import { cpSync, existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { mergeConfig, type Plugin } from "vite"

import gallery from "../gallery/vite.config.ts"
import { renderCode, renderMarkdown } from "./build/markup.ts"
import { readProps } from "./build/props.ts"

const here = import.meta.dirname
const built = resolve(here, "../r")
const ai = resolve(here, "ai")
const { homepage } = JSON.parse(readFileSync(resolve(here, "../registry.json"), "utf8")) as { homepage: string }
const PROPS = "virtual:props"

/** Turns sources into pages: `*.md` into HTML, `*.tsx?code` into highlighted code, and the props of each component into data. */
function docs(): Plugin {
  let out: string
  return {
    name: "docs",
    enforce: "pre",
    configResolved(config) {
      out = resolve(config.root, config.build.outDir)
    },
    // Sites that show a link want whole addresses.
    transformIndexHtml: (html) => html.replaceAll("%HOMEPAGE%", homepage),
    resolveId: (id) => (id === PROPS ? `\0${PROPS}` : undefined),
    async load(id) {
      if (id === `\0${PROPS}`) return `export default ${JSON.stringify(readProps(resolve(here, "..")))}`
      const [file, query] = id.split("?")
      if (query === "code") {
        this.addWatchFile(file)
        const code = readFileSync(file, "utf8").replaceAll("\r\n", "\n").trimEnd()
        return `export const code = ${JSON.stringify(code)}; export const html = ${JSON.stringify(await renderCode(code, "tsx"))}`
      }
      if (file.endsWith(".md")) {
        const { html, headings } = await renderMarkdown(readFileSync(file, "utf8"))
        return `export const html = ${JSON.stringify(html)}; export const headings = ${JSON.stringify(headings)}`
      }
    },
    // The built items and the documentation for AI lie beside the pages, under the same addresses.
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = /^\/((?:components|docs)\/[\w-]+\.md|llms(?:-full)?\.txt)$/.exec(request.url ?? "")?.[1]
        if (!path || !existsSync(resolve(ai, path))) return next()
        response.setHeader("content-type", "text/plain; charset=utf-8")
        response.end(readFileSync(resolve(ai, path)))
      })
      server.middlewares.use("/r", (request, response, next) => {
        const file = /^\/([\w-]+\.json)$/.exec(request.url ?? "")?.[1]
        if (!file || !existsSync(resolve(built, file))) return next()
        response.setHeader("content-type", "application/json")
        response.end(readFileSync(resolve(built, file)))
      })
    },
    closeBundle() {
      cpSync(built, resolve(out, "r"), { recursive: true })
      cpSync(ai, out, { recursive: true })
    },
  }
}

// The ERP is an app of its own. `npm run erp` starts it for the links to it.
export default mergeConfig(gallery, { root: here, plugins: [docs()], build: { outDir: "dist" }, server: { proxy: { "/examples/erp": { target: "http://localhost:5175", ws: true } } } })
