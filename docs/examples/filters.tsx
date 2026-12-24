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
