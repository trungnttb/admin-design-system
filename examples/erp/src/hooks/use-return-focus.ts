import { useRef } from "react"

/** An item of a menu is gone once the menu has closed. The button that opened the menu is still there. */
function openerOf(element: Element | null): Element | null {
  const menu = element?.closest("[role=menu]")
  const trigger = menu && document.getElementById(menu.getAttribute("aria-labelledby") ?? "")
  return trigger ? openerOf(trigger) : element
}

/**
 * For a dialog or panel opened by state rather than by its own trigger. Base UI gives the keyboard back to what had it
 * before, but that may be gone: an item of a menu, or a row that the dialog deleted. Spread the result on the content element.
 */
export function useReturnFocus() {
  /** The opener, then what is around it and can take the focus. */
  const places = useRef<HTMLElement[]>([])
  return {
    /** Called just before the focus moves in, so the opener still has it. `true` keeps the usual first place. */
    initialFocus: () => {
      const found: HTMLElement[] = []
      for (let at = openerOf(document.activeElement); at && at !== document.body; at = at.parentElement) {
        if (at instanceof HTMLElement && (found.length === 0 || at.hasAttribute("tabindex"))) found.push(at)
      }
      places.current = found
      return true
    },
    /** Moves the focus itself: given a container, Base UI would go on to the first control in it. */
    finalFocus: () => {
      // Some cannot take it any more: gone, or disabled.
      const taken = places.current.some((element) => {
        element.focus()
        return document.activeElement === element
      })
      return !taken
    },
  }
}
