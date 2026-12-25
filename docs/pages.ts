import { BASE, ERP } from "./base"
import { COMPONENTS, type ComponentPage, type GroupId } from "./content/components"
import { GUIDES, type GuidePage } from "./content/guides"
import { useLanguage } from "./language"
import { SAMPLE } from "./sample"
import type { DocsText } from "./text"

export const guidePath = ({ slug }: GuidePage) => `/docs/${slug}`
export const componentPath = ({ id }: ComponentPage) => `/components/${id}`

/** Starts a project that the components can be added to. */
export const INIT = "npx shadcn@latest init -t vite -b base"

/** Installs from the site that shows it, so on this computer it adds what is being worked on. */
export const addCommand = (id: string) => `npx shadcn@latest add ${location.origin}${BASE}/r/${id}.json --overwrite`

/** What to tell an AI, with the addresses of the site that shows it. */
export const setupPrompt = (t: DocsText) => t.prompt.text({ guide: `${location.origin}${BASE}/docs/installation.md`, init: INIT, starter: addCommand("starter"), ai: addCommand("ai") })

/** Whole apps. They are not pages of this site, so the router must not take these addresses. */
export function useApps() {
  const { t } = useLanguage()
  return [
    { href: ERP, label: "ERP Admin" },
    { href: `${SAMPLE}/business`, label: t.sampleApp },
  ]
}

export function useGroups() {
  const { t } = useLanguage()
  return (Object.keys(t.groups) as GroupId[]).map((id) => ({ id, label: t.groups[id], components: COMPONENTS.filter((page) => page.group === id) }))
}

/** Every page in the order of the menu. */
export function usePages() {
  const { t, pick } = useLanguage()
  const guides = GUIDES.map((page) => ({ to: guidePath(page), label: pick(page.title) }))
  const groups = useGroups().map(({ label, components }) => ({ label, pages: components.map((page) => ({ to: componentPath(page), label: page.title })) }))
  return [{ label: t.start, pages: [...guides, { to: "/components", label: t.components }] }, ...groups]
}
