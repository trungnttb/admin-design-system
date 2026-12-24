import { useRef } from "react"

/** An item of a menu is gone once the menu has closed. The button that opened the menu is still there. */
function openerOf(element: Element | null): Element | null {
  const menu = element?.closest("[role=menu]")
  const trigger = menu && document.getElementById(menu.getAttribute("aria-labelledby") ?? "")
  return trigger ? openerOf(trigger) : element
}

/**
 * For a dialog or panel opened by state rather than by its own trigger: Radix then has nothing to give the keyboard
 * back to. Spread the result on the content element.
 */
export function useReturnFocus() {
  /** The opener, then what is around it and can take the focus: the row that opened a dialog may be deleted by it. */
  const places = useRef<HTMLElement[]>([])
  return {
    onOpenAutoFocus: () => {
      const found: HTMLElement[] = []
      for (let at = openerOf(document.activeElement); at && at !== document.body; at = at.parentElement) {
        if (at instanceof HTMLElement && (found.length === 0 || at.hasAttribute("tabindex"))) found.push(at)
      }
      places.current = found
    },
    onCloseAutoFocus: (event: Event) => {
      // Some cannot take it any more: gone, or disabled.
      const taken = places.current.some((element) => {
        element.focus()
        return document.activeElement === element
      })
      if (taken) event.preventDefault()
    },
  }
}
