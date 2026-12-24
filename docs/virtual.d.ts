declare module "virtual:props" {
  const props: Record<string, import("./build/props").PropTable[]>
  export default props
}

declare module "*.md" {
  export const html: string
  export const headings: import("./build/markup").Heading[]
}

/** The source of a file, highlighted by the plugin in docs/vite.config.ts. */
declare module "*?code" {
  export const code: string
  export const html: string
}
