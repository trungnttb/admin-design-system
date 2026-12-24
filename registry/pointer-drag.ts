import type { PointerEvent as ReactPointerEvent } from "react"

interface DragHandlers {
  /** Once the pointer has moved far enough to mean a drag rather than a click. */
  onStart: (x: number, y: number) => void
  /** Says whether letting go here would do something. The pointer shows it. */
  onMove: (x: number, y: number) => boolean
  onDrop: () => void
  /** Escape, or the browser took the pointer away. */
  onCancel: () => void
  /** Scrolls sideways while the pointer is near its edge. */
  scroller?: HTMLElement | null
}

const THRESHOLD = 4
const EDGE = 48
const SCROLL_STEP = 10

/**
 * Follows the pointer from a pointerdown until it is let go. The browser's own drag and drop is not used, because it
 * draws its own pointer: here the closed hand, or "not allowed", shows for the whole drag, see [data-dragging] in the CSS.
 */
export function startPointerDrag(event: ReactPointerEvent, { onStart, onMove, onDrop, onCancel, scroller }: DragHandlers) {
  if (event.button !== 0) return
  const { pointerId, clientX, clientY } = event
  const root = document.documentElement
  let x = clientX
  let y = clientY
  let started = false
  let timer: ReturnType<typeof setInterval> | undefined

  const show = () => {
    root.dataset.dragging = onMove(x, y) ? "move" : "blocked"
  }

  function move(next: PointerEvent) {
    if (next.pointerId !== pointerId) return
    x = next.clientX
    y = next.clientY
    if (!started) {
      if (Math.hypot(x - clientX, y - clientY) < THRESHOLD) return
      started = true
      getSelection()?.removeAllRanges()
      onStart(x, y)
      if (scroller) {
        timer = setInterval(() => {
          const box = scroller.getBoundingClientRect()
          const step = x < box.left + EDGE ? -SCROLL_STEP : x > box.right - EDGE ? SCROLL_STEP : 0
          const before = scroller.scrollLeft
          scroller.scrollLeft += step
          if (scroller.scrollLeft !== before) show()
        }, 16)
      }
    }
    next.preventDefault()
    show()
  }

  function end() {
    clearInterval(timer)
    delete root.dataset.dragging
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    window.removeEventListener("pointercancel", cancel)
    window.removeEventListener("keydown", key, true)
  }
  function up(next: PointerEvent) {
    if (next.pointerId !== pointerId) return
    end()
    if (!started) return
    // Letting go over the place it started from would also click what is there.
    const stop = (click: MouseEvent) => {
      click.preventDefault()
      click.stopPropagation()
    }
    window.addEventListener("click", stop, { capture: true, once: true })
    setTimeout(() => window.removeEventListener("click", stop, true))
    onDrop()
  }
  function cancel(next: PointerEvent) {
    if (next.pointerId !== pointerId) return
    end()
    if (started) onCancel()
  }
  function key(next: KeyboardEvent) {
    if (next.key !== "Escape" || !started) return
    // Only the drag ends, not also the dialog or panel around it.
    next.preventDefault()
    next.stopPropagation()
    end()
    onCancel()
  }

  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", up)
  window.addEventListener("pointercancel", cancel)
  window.addEventListener("keydown", key, true)
}
