# Filters

The filter row above a list, what is being filtered by, a date range and a filter with several choices.

Item: `filters`

## Imports

- `@/components/filter-bar`: `ActiveFilter`, `FilterBarProps`, `FilterBar`
- `@/components/date-range-picker`: `DateRange`, `DateRangePickerProps`, `DateRangePicker`
- `@/components/facet-filter`: `FacetFilterProps`, `FacetFilter`

## Rules

- In order: search, the filters used most, then columns and export at the far end.
- Each filter that is on shows as a chip that can be removed on its own.
- Keep filters in the URL, so a link shows someone else the same list.
- A value in the filter that is not among the `options` stays and is shown until someone unticks it.

## Example: Basic

```tsx
import { CircleCheck, Clock } from "lucide-react"
import { useState } from "react"
import { vi } from "react-day-picker/locale"

import { DateRangePicker, type DateRange } from "@/components/date-range-picker"
import { FacetFilter } from "@/components/facet-filter"
import { FilterBar } from "@/components/filter-bar"
import { Input } from "@/components/ui/input"
import { formatDate } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

/** The name of a value that is not among the options, such as one from an old link. */
const nameOf = (value: string) => STATES.find((state) => state.value === value)?.label ?? value

const STATES = [
  { value: "pending", label: "Chờ duyệt", icon: Clock, count: 12 },
  { value: "approved", label: "Đã duyệt", icon: CircleCheck, count: 38 },
]

export default function Example() {
  const [query, setQuery] = useState("")
  const [states, setStates] = useState<string[]>(["pending"])
  const [due, setDue] = useState<DateRange | null>(null)
  const clear = () => {
    setQuery("")
    setStates([])
    setDue(null)
  }
  const active = [
    ...(query ? [{ id: "query", label: `Tìm: ${query}`, onRemove: () => setQuery("") }] : []),
    ...states.map((value) => ({ id: value, label: `Trạng thái: ${nameOf(value)}`, onRemove: () => setStates(states.filter((state) => state !== value)) })),
    ...(due ? [{ id: "due", label: `Hạn: ${formatDate(due.from, "vi-VN")} – ${formatDate(due.to, "vi-VN")}`, onRemove: () => setDue(null) }] : []),
  ]
  return (
    <FilterBar active={active} onClear={clear} labels={uiLabels.vi.filterBar}>
      <Input data-testid="orders-search" type="search" aria-label="Tìm đơn" placeholder="Tìm mã đơn" className="w-full sm:w-56" value={query} onChange={(event) => setQuery(event.target.value)} />
      <FacetFilter label="Trạng thái" options={STATES} value={states} onChange={setStates} labelOf={nameOf} labels={uiLabels.vi.facetFilter} />
      <DateRangePicker
        value={due}
        onChange={setDue}
        locale="vi-VN"
        calendarLocale={vi}
        labels={{ name: "Hạn duyệt", any: "Hạn duyệt bất kỳ" }}
        presets={[{ label: "Tháng này", range: { from: "2026-12-01", to: "2026-12-31" } }]}
      />
    </FilterBar>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** One row of filters above a list, and under it what is being filtered. Keep the values in the URL. */
<FilterBar> {
  /** Search first, then the filters people use most. */
  children: ReactNode
  /** At the right: export and other actions on the whole list. */
  actions?: ReactNode
  active: ActiveFilter[]
  onClear: () => void
  labels: { clear: string; remove: (label: string) => string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<DateRangePicker> {
  value: DateRange | null
  onChange: (value: DateRange | null) => void
  /** The ranges people ask for most, first. */
  presets: { id?: string; label: string; range: DateRange }[]
  locale: string
  calendarLocale?: ComponentProps<typeof Calendar>["locale"]
  labels: { name: string; any: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Filters a list by one or more values of a column. The button says which. */
<FacetFilter> {
  /** The column's name: "Trạng thái". */
  label: string
  options: readonly { value: string; label: string; icon?: LucideIcon; count?: number }[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. Such a value is kept, and shown as it is without this. */
  labelOf?: (value: string) => string
  /** None chosen means that the filter is off. */
  value: readonly string[]
  onChange: (value: string[]) => void
  labels: { search: string; empty: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface ActiveFilter {
  id: string
  /** Name and value: "Bộ phận: Kho vận". */
  label: string
  onRemove: () => void
}

/** Both days are included. ISO dates, YYYY-MM-DD. */
interface DateRange {
  from: string
  to: string
}
```
