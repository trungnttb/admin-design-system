import { useSearchParams } from "react-router"

/** A list's filters live in the URL, so a link shows the same list. Any change but paging goes back to page one. */
export const PAGE_SIZES = [10, 20, 50]

export function useFilters() {
  const [params, setParams] = useSearchParams()
  const set = (changes: Record<string, string | null>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (!("page" in changes) && !("view" in changes)) next.delete("page")
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true }
    )
  const text = (key: string) => params.get(key) ?? ""
  const list = (key: string) => text(key).split(",").filter(Boolean)
  const [id, direction] = text("sort").split(".")
  return {
    set,
    text,
    list,
    sort: id ? { id, desc: direction === "desc" } : null,
    onSortChange: (sort: { id: string; desc: boolean }) =>
      set({ sort: `${sort.id}.${sort.desc ? "desc" : "asc"}` }),
    // Whatever someone types into the address, the list gets a page and a length it knows.
    page: Math.max(1, Math.trunc(Number(text("page"))) || 1) - 1,
    onPageChange: (page: number) => set({ page: String(page + 1) }),
    pageSize:
      PAGE_SIZES.find((size) => size === Number(text("size"))) ?? PAGE_SIZES[0],
    onPageSizeChange: (size: number) => set({ size: String(size) }),
  }
}
