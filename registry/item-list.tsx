import type { ReactNode } from "react"

import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

/** A short list inside a card: the last few payments, the best products. For more than about eight, use a DataTable. */
export function ItemList({ label, children, className, "data-testid": test = "item-list" }: { label: string; children: ReactNode; className?: string } & TestIdProps) {
  return (
    <ul aria-label={label} data-testid={test} className={cn("divide-y text-sm", className)}>
      {children}
    </ul>
  )
}

export interface ItemProps extends TestIdProps {
  /** An avatar, a rank or an icon. */
  leading?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** At the right: an amount, a status, a menu. */
  trailing?: ReactNode
  /** Under both, over the full width: a bar or a row of figures. */
  children?: ReactNode
}

export function Item({ leading, title, description, trailing, children, "data-testid": test = "item" }: ItemProps) {
  return (
    <li data-testid={test} className="grid gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        {leading}
        <div className="grid min-w-0 flex-1 gap-0.5">
          <div className="font-medium break-words">{title}</div>
          {description && <div className="text-muted-foreground">{description}</div>}
        </div>
        {trailing && <div className="flex shrink-0 items-center gap-3 text-right">{trailing}</div>}
      </div>
      {children}
    </li>
  )
}
