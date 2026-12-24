import { mergeConfig } from "vite"

import gallery from "../gallery/vite.config.ts"

// The same registry files and shadcn parts as the gallery, with whole screens around them.
export default mergeConfig(gallery, { root: import.meta.dirname, build: { outDir: "dist" } })
