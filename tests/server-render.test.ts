import assert from "node:assert/strict"
import { join } from "node:path"
import { test } from "node:test"
import { createServer } from "vite"

test("the components render on a server, where there is no window", async () => {
  const server = await createServer({ configFile: join(import.meta.dirname, "../gallery/vite.config.ts"), server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error" })
  try {
    const { render } = (await server.ssrLoadModule("/server.tsx")) as { render: () => string }
    const html = render()
    assert.match(html, /<h1/)
    assert.ok(html.length > 80_000)
  } finally {
    await server.close()
  }
})
