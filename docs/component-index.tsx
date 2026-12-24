import { Search } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { EmptyState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { foldText } from "@/lib/form-values"

import { COMPONENTS } from "./content/components"
import { useLanguage } from "./language"
import { Page, Section, useStable } from "./page"
import { componentPath, useGroups } from "./pages"
import { Preview } from "./previews"

export function ComponentIndex() {
  const { t, pick } = useLanguage()
  // In the address, so that the way back from a component leads to the same list.
  const [params, setParams] = useSearchParams()
  const query = params.get("q") ?? ""
  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true })
  const wanted = foldText(query.trim())
  const groups = useGroups()
    .map((group) => ({
      ...group,
      // A name counts in every language: "bảng", "table" and "表" all find the table.
      components: group.components.filter(({ id, title, summary }) => foldText([id, title, ...Object.values(summary), group.label].join(" ")).includes(wanted)),
    }))
    .filter((group) => group.components.length > 0)
  const count = groups.reduce((sum, group) => sum + group.components.length, 0)
  const headings = useStable(groups.map(({ id, label }) => ({ id, label })))
  return (
    <Page title={t.components} summary={t.componentsIntro} headings={headings} wide>
      <div className="grid gap-10">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 sm:max-w-sm">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label={t.filter} placeholder={t.filter} className="h-10 pl-9" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <p role="status" className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
            {t.filtered(count, COMPONENTS.length)}
          </p>
        </div>
        {groups.map(({ id, label, components }) => (
          <Section key={id} id={id} title={label} aside={components.length}>
            <ul className="grid grid-cols-2 border-t border-l lg:grid-cols-3">
              {components.map((page) => (
                <li key={page.id} className="grid border-r border-b">
                  <Link to={componentPath(page)} data-component={page.id} className="selectable grid content-start text-sm">
                    <Preview id={page.id} />
                    <span className="grid gap-1 border-t p-3 sm:p-4">
                      <span className="font-medium">{page.title}</span>
                      <span className="line-clamp-2 leading-normal text-muted-foreground max-sm:sr-only">{pick(page.summary)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ))}
        {count === 0 && (
          <div className="border py-10">
            <EmptyState title={t.noneFound(query.trim())} description={t.noneFoundHint}>
              <Button variant="outline" onClick={() => setQuery("")}>
                {t.clearFilter}
              </Button>
            </EmptyState>
          </div>
        )}
      </div>
    </Page>
  )
}
