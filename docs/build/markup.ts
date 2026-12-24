import { Marked } from "marked"
import { createHighlighter, type BundledLanguage } from "shiki"

const LANGUAGES = ["tsx", "ts", "css", "bash", "json"] as const
const highlighter = createHighlighter({ themes: ["github-light-high-contrast", "github-dark-high-contrast"], langs: [...LANGUAGES] })

export interface Heading {
  id: string
  label: string
}

export async function renderCode(code: string, lang: string) {
  const known = (LANGUAGES as readonly string[]).includes(lang) ? (lang as BundledLanguage) : "text"
  return (await highlighter).codeToHtml(code, {
    lang: known,
    themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" },
    defaultColor: false,
  })
}

const slug = (text: string) =>
  text
    .normalize("NFD")
    // Latin marks only: in Japanese the voicing mark is part of the letter.
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")

/** The second-level headings go to the list beside the page. A block of code carries its own text, for the button that copies it. */
export async function renderMarkdown(source: string) {
  const headings: Heading[] = []
  const marked = new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type !== "code") return
      const html = await renderCode(token.text, token.lang ?? "")
      Object.assign(token, { type: "html", block: true, text: `<div data-code="${encodeURIComponent(token.text)}">${html}</div>\n` })
    },
    renderer: {
      heading({ tokens, depth, text }) {
        const id = slug(text)
        if (depth === 2) headings.push({ id, label: text.replaceAll("`", "") })
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`
      },
    },
  })
  const html = (await marked.parse(source)).replaceAll("<table>", '<div data-table tabindex="0"><table>').replaceAll("</table>", "</table></div>")
  return { html, headings }
}
