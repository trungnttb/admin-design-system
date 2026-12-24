// Answers like GitHub Pages: "/x" is x.html, a folder gets its slash, and anything unknown is 404.html with status 404.
import { existsSync, readFileSync, statSync } from "node:fs"
import { extname, join } from "node:path"

export const { homepage } = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"))
/** "/admin-design-system/" */
export const base = `${new URL(homepage).pathname.replace(/\/$/, "")}/`

const root = join(import.meta.dirname, "../dist")
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8" }
const isFile = (path) => existsSync(path) && statSync(path).isFile()

export function answer(request, response) {
  const { pathname } = new URL(request.url, "http://x")
  const inside = pathname.startsWith(base) ? decodeURIComponent(pathname.slice(base.length)) : undefined
  const send = (status, file) => {
    response.writeHead(status, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" })
    response.end(readFileSync(file))
  }
  // Another site of the same domain, which knows nothing of this one.
  if (inside === undefined || inside.split("/").includes("..")) return response.writeHead(404).end()
  const path = join(root, inside)
  if (isFile(path)) return send(200, path)
  if (!inside.endsWith("/") && isFile(`${path}.html`)) return send(200, `${path}.html`)
  if (isFile(join(path, "index.html"))) return pathname.endsWith("/") ? send(200, join(path, "index.html")) : response.writeHead(301, { location: `${pathname}/` }).end()
  send(404, join(root, "404.html"))
}
