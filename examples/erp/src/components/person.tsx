import type { ReactNode } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { initialsOf } from "@/lib/person-name"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PersonAvatarProps extends TestIdProps {
  name: string
  /** Text for the green dot: "đang trực tuyến". */
  online?: string
  className?: string
}

export function PersonAvatar({ name, online, className, "data-testid": test = "person-avatar" }: PersonAvatarProps) {
  return (
    <span data-testid={test} className="relative inline-flex shrink-0">
      <Avatar aria-hidden className={cn("size-8", className)}>
        <AvatarFallback>{initialsOf(name)}</AvatarFallback>
      </Avatar>
      {online && (
        <span data-mark className="absolute right-0 bottom-0 size-2.5 rounded-full bg-[var(--series-3)] ring-2 ring-card">
          <span className="sr-only">{online}</span>
        </span>
      )}
    </span>
  )
}

/** Who someone is, in a table cell or a list. In a table give it className="min-w-max", so the name is never cut off. */
export function Person({ name, detail, online, className, "data-testid": test = "person" }: PersonAvatarProps & { detail?: ReactNode }) {
  return (
    <span data-testid={test} className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <PersonAvatar data-testid={testId(test, "avatar")} name={name} online={online} />
      <span className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{name}</span>
        {detail && <span className="truncate text-xs font-normal text-muted-foreground">{detail}</span>}
      </span>
    </span>
  )
}
