import { BASE } from "../base"
import type { Heading } from "../build/markup"
import type { Language } from "../text"

interface Markdown {
  html: string
  headings: Heading[]
}

const pages = import.meta.glob<Markdown>("./guides/*/*.md")
const changelog = () => import("../../CHANGELOG.md") as Promise<Markdown>

/** The text links to pages from the root of the site, wherever that lies. */
const placed = ({ html, headings }: Markdown): Markdown => ({ html: html.replaceAll('href="/', `href="${BASE}/`), headings })

export const loadGuide = (slug: string, language: Language) => (slug === "changelog" ? changelog() : pages[`./guides/${language}/${slug}.md`]()).then(placed)
