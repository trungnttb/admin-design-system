import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import type { RenderLink } from "@/lib/link"
import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ActionTileProps extends TestIdProps {
  icon: LucideIcon
  title: string
  description?: string
  /** A count or a reading time. */
  meta?: ReactNode
  className?: string
}

type Target =
  | { onClick: () => void; href?: undefined; renderLink?: undefined }
  | { href: string; renderLink: RenderLink; onClick?: undefined }

/** A large button or link for something people come to a page to do. In a grid of four to eight. */
export function ActionTile({ icon: Icon, title, description, meta, className, "data-testid": test = "action-tile", ...target }: ActionTileProps & Target) {
  const frame = cn(
    "group flex h-full w-full flex-col items-start gap-1 rounded-xl border bg-card p-4 text-left text-sm text-card-foreground transition-colors hover:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    className
  )
  const content = (
    <>
      <Icon aria-hidden className="mb-2 size-5 text-primary" />
      <span className="font-medium">{title}</span>
      {description && <span className="text-muted-foreground">{description}</span>}
      {meta && <span className="mt-auto pt-3 text-muted-foreground tabular-nums">{meta}</span>}
    </>
  )
  if (target.href !== undefined) return target.renderLink({ href: target.href, className: frame, children: content, "data-testid": test })
  return (
    <button type="button" data-testid={test} className={frame} onClick={target.onClick}>
      {content}
    </button>
  )
}
