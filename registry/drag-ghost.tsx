import type { ReactNode, Ref } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

export interface DragGhostProps {
  /** Move it with `moveGhost(ref.current, x, y)`: no new render for each step of the pointer. */
  ref: Ref<HTMLDivElement>
  /** Where the pointer was when the drag began. */
  start: { x: number; y: number }
  /** From the pointer to the ghost's top left corner. */
  offset: { x: number; y: number }
  width?: number
  children: ReactNode
  className?: string
}

const place = (x: number, y: number) => `translate3d(${x}px, ${y}px, 0)`

/** What is being dragged, under the pointer. */
export function DragGhost({ ref, start, offset, width, children, className }: DragGhostProps) {
  return createPortal(
    <div ref={ref} aria-hidden data-slot="drag-ghost" className="pointer-events-none fixed top-0 left-0 z-50" style={{ width, transform: place(start.x, start.y) }}>
      <div className={cn("rounded-lg border border-primary bg-card text-sm text-card-foreground shadow-lg", className)} style={{ marginLeft: offset.x, marginTop: offset.y }}>
        {children}
      </div>
    </div>,
    document.body
  )
}

export function moveGhost(ghost: HTMLDivElement | null, x: number, y: number) {
  if (ghost) ghost.style.transform = place(x, y)
}
