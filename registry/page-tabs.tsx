import type { RenderLink } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PageTab {
  href: string
  label: string
  count?: number
  active: boolean
}

/** Sections of one page or record. They are links, so each has its own address. */
export function PageTabs({ label, tabs, renderLink, className, "data-testid": test = "page-tabs" }: { label: string; tabs: PageTab[]; renderLink: RenderLink; className?: string } & TestIdProps) {
  return (
    <nav aria-label={label} data-slot="page-tabs" data-testid={test} className={cn("relative overflow-x-auto border-b", className)}>
      <ul className="flex gap-1">
        {tabs.map((tab) => (
          <li key={tab.href}>
            {renderLink({
              href: tab.href,
              "data-testid": testId(test, "tab", tab.href),
              "aria-current": tab.active ? "page" : undefined,
              className:
                "flex h-10 items-center gap-1.5 border-b-2 border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:border-primary aria-[current=page]:text-foreground",
              children: (
                <>
                  {tab.label}
                  {tab.count !== undefined && <span className="font-normal text-muted-foreground tabular-nums">{tab.count}</span>}
                </>
              ),
            })}
          </li>
        ))}
      </ul>
    </nav>
  )
}
