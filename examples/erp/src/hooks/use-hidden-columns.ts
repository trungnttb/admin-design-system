import { useState } from "react"

/** Remembers in this browser which columns a table hides. Until the user changes something, `defaults` applies. */
export function useHiddenColumns(storageKey: string, defaults: readonly string[] = []) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set(read(storageKey) ?? defaults))

  function change(next: ReadonlySet<string>) {
    setHidden(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]))
    } catch {
      // Storage is blocked or full: the choice lasts until reload.
    }
  }

  return [hidden, change] as const
}

function read(storageKey: string): string[] | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null")
    return Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : null
  } catch {
    return null
  }
}
