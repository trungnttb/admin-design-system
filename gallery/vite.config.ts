import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const here = import.meta.dirname
const registry = resolve(here, "../registry")

// The gallery runs the registry's own files, under the paths they have once installed in a project.
export default defineConfig({
  root: here,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@\/components\/ui\//, replacement: `${here}/components/ui/` },
      { find: "@/lib/utils", replacement: `${here}/lib/utils.ts` },
      { find: "@/hooks/use-mobile", replacement: `${here}/hooks/use-mobile.ts` },
      { find: /^@\/(components|lib|hooks)\//, replacement: `${registry}/` },
    ],
  },
  build: { outDir: "dist", emptyOutDir: true, chunkSizeWarningLimit: 1500 },
})
