import { useState } from "react"

import { ChatComposer } from "@/components/chat"
import { ColumnPicker } from "@/components/column-picker"
import { ComboboxInput } from "@/components/combobox-input"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable } from "@/components/data-table"
import { DateInput } from "@/components/date-input"
import { DetailPanel } from "@/components/detail-panel"
import { FacetFilter } from "@/components/facet-filter"
import { FileUpload } from "@/components/file-upload"
import { FormDialog } from "@/components/form-dialog"
import { FilterBar } from "@/components/filter-bar"
import { Heatmap } from "@/components/heatmap"
import { ImageUpload } from "@/components/image-upload"
import { Kanban } from "@/components/kanban"
import { LanguageMenu } from "@/components/language-menu"
import { Meter } from "@/components/meter"
import { MonthCalendar } from "@/components/month-calendar"
import { MultiComboboxInput } from "@/components/multi-combobox-input"
import { NumberInput } from "@/components/number-input"
import { PageHeader } from "@/components/page-header"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectInput } from "@/components/select-input"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { uiLabels } from "@/lib/labels"

const ui = uiLabels.en
const PAGE = 5
const OPTIONS = ["a", "b", "c"].map((value) => ({ value, label: value.toUpperCase() }))
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** What goes wrong only at an odd moment or with odd data. Not in the gallery: `npm run check` opens it at /edge-cases. */
export function EdgeCases() {
  const [total, setTotal] = useState(6)
  const [page, setPage] = useState(1)
  const [asked, setAsked] = useState<"edit" | "delete" | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [form, setForm] = useState<{ name: string; files: string[]; picture: string | null }>({ name: "", files: [], picture: null })
  const [many, setMany] = useState<string[]>(["old", "a"])
  const [facet, setFacet] = useState<string[]>(["old", "a"])
  const [day, setDay] = useState("2026-12-22")
  const [amount, setAmount] = useState<number | null | undefined>(undefined)
  const [choice, setChoice] = useState("one")
  const [confirmed, setConfirmed] = useState(0)
  const [answering, setAnswering] = useState(true)
  const [filters, setFilters] = useState(["x", "y"])
  const [sent, setSent] = useState(0)
  const [card, setCard] = useState("new")
  const [supplier, setSupplier] = useState("")
  const [currency, setCurrency] = useState("")
  const [delivery, setDelivery] = useState("")
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [language, setLanguage] = useState<"en" | "vi">("en")
  const [looking, setLooking] = useState(false)
  const [left, setLeft] = useState(0)
  const rows = Array.from({ length: total }, (_, index) => ({ id: `r${index}`, name: `Row ${index}` })).slice(page * PAGE, (page + 1) * PAGE)
  const close = () => {
    setAsked(null)
    setError(undefined)
  }

  return (
    <main id="content" className="grid gap-6 p-6">
      <h1>Edge cases</h1>
      <DataTable
        data-testid="rows"
        label="Rows"
        rows={rows}
        total={total}
        rowId={(row) => row.id}
        rowName={(row) => row.name}
        columns={[
          { id: "name", label: "Name", rowHeader: true, cell: (row) => row.name },
          {
            id: "actions",
            label: "Actions",
            hideLabel: true,
            cell: (row) => (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button data-testid={`actions-${row.id}`} variant="ghost" />}>
                  Actions for {row.name}
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem data-testid="edit" onClick={() => setAsked("edit")}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem data-testid="delete" onClick={() => setAsked("delete")}>
                    Delete
                  </DropdownMenuItem>
                  <DropdownMenuItem data-testid="delete-later" onClick={() => setTimeout(() => setTotal(total - 1), 500)}>
                    Delete without asking
                  </DropdownMenuItem>
                  <DropdownMenuItem data-testid="delete-now" onClick={() => setTotal(total - 1)}>
                    Delete at once
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]}
        sort={null}
        onSortChange={() => {}}
        page={page}
        pageSize={PAGE}
        onPageChange={setPage}
        selection={{ selected: new Set(), onChange: () => {} }}
        empty="Nothing"
        labels={ui.dataTable}
      />
      <ConfirmDialog
        open={asked === "delete"}
        title="Delete the row?"
        description="It cannot be brought back."
        labels={{ confirm: "Delete", cancel: "Keep" }}
        pending={pending}
        onCancel={close}
        onConfirm={async () => {
          setConfirmed((times) => times + 1)
          setPending(true)
          await wait(300)
          setPending(false)
          setTotal(total - 1)
          close()
        }}
      />
      <output data-testid="confirmed">{confirmed}</output>
      <FormDialog
        open={asked === "edit"}
        title="Edit the row"
        pending={pending}
        error={error}
        labels={ui.formDialog}
        onClose={close}
        onSubmit={async () => {
          setPending(true)
          await wait(300)
          setPending(false)
          setError("Not saved")
        }}
      >
        <Input data-testid="edit-name" aria-label="Name" />
        <ComboboxInput data-testid="edit-supplier" aria-label="Supplier" value={supplier} onChange={setSupplier} onBlur={() => setLeft((times) => times + 1)} options={OPTIONS} labels={ui.combobox} />
        <output data-testid="left">{left}</output>
        <MultiComboboxInput data-testid="edit-tags" aria-label="Tags" value={[]} onChange={() => {}} onBlur={() => setLeft((times) => times + 1)} options={OPTIONS} labels={ui.combobox} />
        <SelectInput data-testid="edit-currency" aria-label="Currency" name="currency" placeholder="Choose" value={currency} onChange={setCurrency} options={[{ value: "vnd", label: "Vietnamese dong" }, { value: "jpy", label: "Japanese yen" }]} />
        <DateInput data-testid="edit-delivery" aria-label="Delivery" value={delivery} onChange={setDelivery} locale="en-GB" labels={ui.dateInput} />
      </FormDialog>

      <FilterBar active={filters.map((id) => ({ id, label: id, onRemove: () => setFilters(filters.filter((other) => other !== id)) }))} onClear={() => setFilters([])} labels={ui.filterBar}>
        <span>Filters</span>
      </FilterBar>
      <Input data-testid="form-name" aria-label="Form name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      <FileUpload
        accept={[".pdf"]}
        maxMegabytes={1}
        initial={[{ id: "1", name: "saved.pdf" }, { id: "2", name: "kept.pdf" }]}
        labels={{ ...ui.fileUpload, hint: "PDF" }}
        upload={async (file) => {
          await wait(400)
          return file.name
        }}
        onChange={(files) => setForm({ ...form, files })}
      />
      <ImageUpload
        value={form.picture}
        maxMegabytes={1}
        labels={{ ...ui.imageUpload, name: "Picture", hint: "PNG" }}
        upload={async () => {
          await wait(700)
          return "/picture.png"
        }}
        onChange={(picture) => setForm({ ...form, picture })}
      />
      <output data-testid="form-state">{JSON.stringify(form)}</output>

      <MultiComboboxInput aria-label="Many" value={many} onChange={setMany} options={OPTIONS} labelOf={(value) => `${value} (archived)`} labels={ui.combobox} />
      <output data-testid="many-state">{many.join()}</output>
      <FacetFilter label="Facet" value={facet} onChange={setFacet} options={OPTIONS} labels={ui.facetFilter} />
      <output data-testid="facet-state">{facet.join()}</output>
      <ComboboxInput aria-label="One" value="old" onChange={() => {}} options={OPTIONS} labels={ui.combobox} />
      <SelectInput aria-label="Select" value="old" onChange={() => {}} options={OPTIONS} />
      <DateInput aria-label="Day" readOnly value={day} onChange={setDay} locale="en-GB" labels={ui.dateInput} />
      <NumberInput aria-label="Amount" value={amount} onChange={setAmount} locale="en-GB" />
      <ChatComposer data-testid="stopping" placeholder="Next question" labels={ui.chat} busy={answering} onStop={() => setAnswering(false)} onSend={() => setSent(sent + 1)} />
      <output data-testid="sent">{sent}</output>
      <ChatComposer placeholder="Write" labels={ui.chat} onSend={() => {}} />

      <SegmentedControl label="Choice" value={choice} onChange={setChoice} options={[{ value: "one", label: "One" }, { value: "two", label: "Two" }]} />
      <Meter label="Seats" value={1} max={2} text="1 / 2" />
      <Heatmap label="Busy" rows={["Mon", "Tue"]} columns={["9", "10"]} values={[[1, 4]]} formatValue={String} labels={ui.heatmap} />
      <Kanban
        label="Board"
        columns={[{ id: "new", label: "New" }, { id: "done", label: "Done" }]}
        cards={["K-1"]}
        cardId={(id) => id}
        cardName={(id) => id}
        columnOf={() => card}
        renderCard={(id) => id}
        onMove={(_, column) => setCard(column)}
        labels={ui.kanban}
      />
      <ColumnPicker columns={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} hidden={hidden} onChange={setHidden} labels={ui.columnPicker} />
      <output data-testid="hidden">{[...hidden].join()}</output>
      <LanguageMenu value={language} onChange={setLanguage} languages={{ en: "English", vi: "Tiếng Việt" }} label="Language" />
      <Button data-testid="look" onClick={() => setLooking(true)}>
        Look
      </Button>
      <DetailPanel open={looking} onClose={() => setLooking(false)} title="A record" description="Beside the page" labels={ui.detailPanel}>
        <SelectInput data-testid="panel-select" aria-label="In the panel" value="b" onChange={() => {}} options={OPTIONS} />
      </DetailPanel>
      <PageHeader title="A page" level={2} back={{ href: "#back", label: "Back", renderLink: ({ href, ...rest }) => <a href={href} {...rest} /> }} />
      <MonthCalendar label="Month" month="2026-12" events={[]} today="2026-12-24" locale="ja-JP" onOpenEvent={() => {}} onAdd={() => {}} onShowDay={() => {}} labels={ui.calendar} />
    </main>
  )
}
