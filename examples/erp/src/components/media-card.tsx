import { ImageIcon, type LucideIcon } from "lucide-react"
import { useState, type ReactNode } from "react"

import type { RenderLink } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ThumbnailProps extends TestIdProps {
  /** Without one, or when it does not load, the icon takes its place. */
  src?: string
  /** What the picture shows. Empty when the title beside it already says so. */
  alt: string
  icon?: LucideIcon
  /** The size and the shape. A square of 40px when left out. */
  className?: string
}

/** A small picture in a table, a list or a card. Its place is kept while it loads. */
export function Thumbnail({ src, alt, icon: Icon = ImageIcon, className, "data-testid": test = "thumbnail" }: ThumbnailProps) {
  const [broken, setBroken] = useState<string>()
  return (
    <span data-testid={test} className={cn("grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted text-muted-foreground", className)}>
      {src && src !== broken ? (
        <img src={src} alt={alt} loading="lazy" className="size-full object-cover" onError={() => setBroken(src)} />
      ) : (
        <Icon {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} className="size-5" />
      )}
    </span>
  )
}

export interface MediaCardProps extends TestIdProps {
  image?: string
  /** Empty when the picture says no more than the title. */
  imageAlt?: string
  icon?: LucideIcon
  title: string
  description?: ReactNode
  /** A StatusBadge, on the picture. */
  badge?: ReactNode
  /** Under the text: a price, a date, a Meter. */
  children?: ReactNode
  /** Buttons at the bottom. They stay separate from the link. */
  actions?: ReactNode
  /** Makes the whole card lead there. Needs renderLink. */
  href?: string
  renderLink?: RenderLink
  /** The level of its title, one below the heading above it. */
  level?: 2 | 3 | 4
  className?: string
}

/** One record that people know by its picture: a product, a course, an event. Put them in a grid. */
export function MediaCard({ image, imageAlt = "", icon, title, description, badge, children, actions, href, renderLink, level = 3, className, "data-testid": test = "media-card" }: MediaCardProps) {
  const Title = `h${level}` as const
  return (
    <article data-testid={test} className={cn("group relative flex flex-col overflow-hidden rounded-xl border bg-card text-sm text-card-foreground", href && "transition-colors has-[a:hover]:border-ring", className)}>
      <div className="relative">
        <Thumbnail data-testid={testId(test, "image")} src={image} alt={imageAlt} icon={icon} className="aspect-video size-auto w-full rounded-none border-0 border-b" />
        {badge && <div className="absolute top-2 left-2">{badge}</div>}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="grid gap-1">
          <Title className="text-base font-medium break-words">
            {href && renderLink
              ? renderLink({ href, className: "outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring", children: title, "data-testid": testId(test, "link") })
              : title}
          </Title>
          {description && <div className="text-muted-foreground">{description}</div>}
        </div>
        {children}
        {actions && <div data-testid={testId(test, "actions")} className="relative z-10 mt-auto flex flex-wrap gap-2 self-start">{actions}</div>}
      </div>
    </article>
  )
}
