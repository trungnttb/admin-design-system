import { Boxes, Building2, CircleCheck, CircleDashed, Clock, FileCheck, Inbox, LayoutGrid, MessageSquare, Package, PenLine, TriangleAlert, UserPlus } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { enGB, vi as viCalendar } from "react-day-picker/locale"

import { ActivityTimeline } from "@/components/activity-timeline"
import { AppShell } from "@/components/app-shell"
import { BarsChart, ChartCard, ShareChart, TrendChart } from "@/components/charts"
import { BranchPicker } from "@/components/branch-picker"
import { Callout } from "@/components/callout"
import { ChatMessage } from "@/components/chat"
import { ChoiceCards } from "@/components/choice-cards"
import { ColumnPicker } from "@/components/column-picker"
import { ComboboxInput } from "@/components/combobox-input"
import { CommandPalette } from "@/components/command-palette"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { CopyButton } from "@/components/copy-button"
import { DataTable, type DataTableColumn, type DataTableSort } from "@/components/data-table"
import { DateInput } from "@/components/date-input"
import { DateRangePicker, type DateRange } from "@/components/date-range-picker"
import { DetailList, DetailPanel } from "@/components/detail-panel"
import { ErrorPage } from "@/components/error-page"
import { FileUpload } from "@/components/file-upload"
import { FilterBar } from "@/components/filter-bar"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { Heatmap } from "@/components/heatmap"
import { ImageUpload } from "@/components/image-upload"
import { InlineEdit } from "@/components/inline-edit"
import { Item, ItemList } from "@/components/item-list"
import { Kanban } from "@/components/kanban"
import { LanguageMenu } from "@/components/language-menu"
import { LineItems } from "@/components/line-items"
import { LiveStatus } from "@/components/live-status"
import { MediaCard } from "@/components/media-card"
import { Meter, RankedBars } from "@/components/meter"
import { MultiComboboxInput } from "@/components/multi-combobox-input"
import { NotificationCenter } from "@/components/notification-center"
import { NumberInput } from "@/components/number-input"
import { PageHeader } from "@/components/page-header"
import { EmptyState, ErrorState, LoadingState } from "@/components/page-states"
import { PageTabs } from "@/components/page-tabs"
import { PeriodStepper } from "@/components/period-stepper"
import { PersonAvatar } from "@/components/person"
import { PlanTable } from "@/components/plans"
import { SecretValue } from "@/components/secret-value"
import { SelectionBar } from "@/components/selection-bar"
import { SegmentedControl } from "@/components/segmented-control"
import { CalendarSkeleton, ChartCardSkeleton, ChatSkeleton, DetailListSkeleton, FormSkeleton, HeatmapSkeleton, ItemListSkeleton, KanbanSkeleton, LoadingGroup, MediaCardSkeleton, MeterSkeleton, PageSkeleton, StatCardSkeleton, TableSkeleton, TimelineSkeleton, TreeSkeleton, WeekScheduleSkeleton } from "@/components/skeletons"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Steps } from "@/components/steps"
import { TagList } from "@/components/tag-list"
import { TextareaInput } from "@/components/textarea-input"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { TreeView } from "@/components/tree-view"
import { WeekSchedule } from "@/components/week-schedule"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { useAppearance } from "@/hooks/use-appearance"
import { useHiddenColumns } from "@/hooks/use-hidden-columns"
import { addMonths } from "@/lib/calendar-model"
import { foldText, formatDate, formatNumber, monthCaption } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"

import { text } from "./text"

const MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]
const SPEND = MONTHS.map((month, index) => ({ month, spent: [2040, 1890, 2210, 2455, 2180, 1632][index], budget: index < 3 ? 2300 : 2400 }))
const ORDERS = MONTHS.map((month, index) => ({ month, orders: [41, 38, 52, 60, 47, 24][index] }))
const BY_DEPT = MONTHS.map((month, index) => ({ month, a: [14, 12, 19, 22, 16, 9][index], b: [9, 11, 12, 13, 12, 6][index], c: [8, 6, 9, 11, 7, 4][index] }))
const BUSY = [
  [1, 6, 9, 4, 7, 5],
  [0, 5, 8, 3, 9, 6],
  [2, 7, 11, 5, 8, 4],
  [1, 4, 9, 4, 10, 7],
  [0, 8, 12, 2, 5, 1],
]
const HOURS = ["8", "10", "12", "14", "16", "18"]
const VENDORS = ["Thép Minh Khoa", "Bao bì Lộc Thịnh", "Điện lạnh Tân Việt Hà", "Hóa chất Đông Lâm", "Kestrel Tooling"]
const ROWS = Array.from({ length: 12 }, (_, index) => ({ id: `PO-${1042 + index}`, vendor: VENDORS[index % 5], amount: (index * 37 + 11) * 100_000 }))

const DAYS = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"]
const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#7a8a99"/><path d="M0 9l5-5 4 3 3-2 4 4z" fill="#3d4b59"/></svg>')}`

const INITIAL_FILES = [{ id: "hop-dong.pdf", name: "hop-dong.pdf" }]

/** Pretends to be a server: a name with "fail" does not go through the first time. */
const failed = new Set<string>()
function sampleUpload(file: File, { onProgress, signal }: { onProgress: (ratio: number) => void; signal: AbortSignal }) {
  return new Promise<string>((resolve, reject) => {
    let done = 0
    const timer = setInterval(() => {
      done += 0.25
      onProgress(done)
      if (file.name.includes("fail") && !failed.has(file.name) && done >= 0.5) {
        failed.add(file.name)
        clearInterval(timer)
        reject(new Error("sample failure"))
      } else if (done >= 1) {
        clearInterval(timer)
        resolve(file.name)
      }
    }, 120)
    signal.addEventListener("abort", () => clearInterval(timer))
  })
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-20 gap-3">
      <h2 className="font-medium">{title}</h2>
      {children}
    </section>
  )
}

export function App() {
  const [language, setLanguage] = useState<"vi" | "en">("vi")
  const { appearance, setOption } = useAppearance()
  const t = text[language]
  const ui = uiLabels[language]
  const money = (value: number) => `${formatNumber(value, t.intl)} VND`
  const number = (value: number) => formatNumber(value, t.intl)
  const share = (ratio: number) => new Intl.NumberFormat(t.intl, { style: "percent" }).format(ratio)
  const month = (value: string) => new Intl.DateTimeFormat(t.intl, { month: "numeric", year: "2-digit" }).format(new Date(value))
  const calendarLocale = language === "vi" ? viCalendar : enGB

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const [query, setQuery] = useState("")
  const [range, setRange] = useState<DateRange | null>(null)
  const [panel, setPanel] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [tab, setTab] = useState(0)
  const [read, setRead] = useState<ReadonlySet<string>>(new Set(["n3"]))
  const [files, setFiles] = useState<string[]>([])
  const [node, setNode] = useState<string | null>("plate")
  const [stock, setStock] = useState("120")
  const [cards, setCards] = useState([
    { id: "YC-201", column: "new", name: VENDORS[0] },
    { id: "YC-202", column: "new", name: VENDORS[1] },
    { id: "YC-203", column: "quote", name: VENDORS[4] },
  ])
  const [sort, setSort] = useState<DataTableSort | null>(null)
  const [page, setPage] = useState(0)
  const [remote, setRemote] = useState({ page: 0, size: 5, desc: false })
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [changed, setChanged] = useState<ReadonlySet<string>>()
  const { control } = useForm({ defaultValues: { vendor: "", due: "", price: null as number | null, note: "" } })
  const [hidden, setHidden] = useHiddenColumns("gallery.columns", ["requester"])
  const [priority, setPriority] = useState(VENDORS)
  const [priorityPage, setPriorityPage] = useState(0)
  const [adding, setAdding] = useState(false)
  const [status, setStatus] = useState<"all" | "pending" | "late">("all")
  const [presence, setPresence] = useState<"present" | "absent" | null>(null)
  const [period, setPeriod] = useState("2026-12")
  const [branch, setBranch] = useState("all")
  const [picked, setPicked] = useState<"ship" | "pickup" | "">("")
  const [image, setImage] = useState<string | null>(null)
  const [reason, setReason] = useState("")
  const [notice, setNotice] = useState(true)
  const [opened, setOpened] = useState("")
  const lineForm = useForm({ defaultValues: { lines: [{ name: "PO-1042", quantity: 40 as number | null }] } })
  const lines = useFieldArray({ control: lineForm.control, name: "lines" })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string>()
  const vendorForm = useForm({ mode: "onTouched", defaultValues: { name: "", groups: [] as string[] } })
  const closeVendorForm = () => {
    setAdding(false)
    setSaveError(undefined)
    vendorForm.reset()
  }
  /** Pretends to be a server that fails the first time. */
  const saveVendor = async ({ name }: { name: string }) => {
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setSaving(false)
    if (!saveError) return setSaveError(t.saveFailed)
    closeVendorForm()
    notify.success(`${t.vendorAdded} ${name}`)
  }

  const tree = [
    { id: "raw", label: t.treeNodes[0], count: 48, children: [{ id: "steel", label: t.treeNodes[1], count: 31, children: [{ id: "plate", label: t.treeNodes[2], count: 12 }, { id: "box", label: t.treeNodes[3], count: 19 }] }, { id: "chem", label: t.treeNodes[4], count: 17 }] },
    { id: "pack", label: t.treeNodes[5], count: 22, children: [{ id: "carton", label: t.treeNodes[6], count: 14 }, { id: "film", label: t.treeNodes[7], count: 8 }] },
    { id: "office", label: t.treeNodes[8], count: 9 },
  ]
  const columns = ["new", "quote", "ordered"].map((id, index) => ({ id, label: t.columns[index] }))
  const tableLabels = ui.chartCard
  const lateBadge = (
    <StatusBadge tone="danger" icon={Clock}>
      {t.late}
    </StatusBadge>
  )
  const presets = [
    { label: t.today, range: { from: "2026-12-22", to: "2026-12-22" } },
    { label: t.week, range: { from: "2026-12-22", to: "2026-12-28" } },
    { label: t.thisMonth, range: { from: "2026-12-01", to: "2026-12-31" } },
  ]
  const rangeLabel = range && (presets.find((item) => item.range.from === range.from && item.range.to === range.to)?.label ?? `${formatDate(range.from, t.intl)} – ${formatDate(range.to, t.intl)}`)
  const rows = ROWS.filter((row) => foldText(`${row.id} ${row.vendor}`).includes(foldText(query)))

  const orderColumns: DataTableColumn<(typeof ROWS)[number]>[] = [
      { id: "id", label: t.code, cell: (row) => row.id, compare: (a, b) => a.id.localeCompare(b.id) },
      { id: "vendor", label: t.vendor, rowHeader: true, cell: (row) => row.vendor, compare: (a, b) => a.vendor.localeCompare(b.vendor, "vi") },
      { id: "amount", label: t.amount, align: "right", cell: (row) => money(row.amount), compare: (a, b) => a.amount - b.amount },
      { id: "requester", label: t.requester, cell: () => "Lê Quang Huy" },
      {
        id: "status",
        label: t.status,
        cell: () => (
          <StatusBadge tone="neutral" icon={CircleDashed}>
            {t.pending}
          </StatusBadge>
        ),
      },
  ]

  return (
    <AppShell
      {...appearance}
      onSidebarModeChange={(mode) => setOption("sidebarMode", mode)}
      brand={{ name: t.title, caption: t.sample, href: "#top", mark: <LayoutGrid aria-hidden className="size-4" /> }}
      nav={[
        {
          label: t.title,
          items: [
            { href: "#layout", label: t.groups.layout, icon: LayoutGrid },
            { href: "#data", label: t.groups.data, icon: Boxes, badge: 12, active: true, items: [{ href: "#charts", label: t.charts }, { href: "#lists", label: t.lists, active: true }] },
            { href: "#input", label: t.groups.input, icon: PenLine },
            { href: "#feedback", label: t.groups.feedback, icon: MessageSquare },
          ],
        },
      ]}
      user={{ name: "Phạm Gia Linh", initials: "GL" }}
      userMenu={
        <>
          <DropdownMenuItem>{t.profile}</DropdownMenuItem>
          <DropdownMenuItem>{t.signOut}</DropdownMenuItem>
        </>
      }
      breadcrumb={[{ label: t.title, href: "#top" }, { label: t.groups.data }]}
      labels={ui.appShell}
      renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      actions={
        <>
          <Button variant="outline" onClick={() => setLanguage(language === "vi" ? "en" : "vi")}>
            {t.language}
          </Button>
          <NotificationCenter
            items={[t.late, t.over, t.approved].map((status, index) => ({ id: `n${index + 1}`, title: `PO-${1042 + index}: ${status}`, time: t.ago[index], href: "#data", unread: !read.has(`n${index + 1}`) }))}
            onRead={(ids) => setRead(new Set([...read, ...ids]))}
            renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
            labels={ui.notificationCenter}
          />
          <ThemeCustomizer labels={themeCustomizerLabels[language]} />
        </>
      }
    >
      <div id="top" className="grid gap-10 [&>*]:min-w-0">
        <PageHeader title={t.title} description={t.intro} meta={lateBadge} actions={<Button onClick={() => setPanel(true)}>{t.openPanel}</Button>} />

        <Section id="layout" title={t.groups.layout}>
          <div data-testid="tools" className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4">
            <CommandPalette groups={[{ label: t.orders, items: ROWS.slice(0, 3).map((row) => ({ id: row.id, label: `${row.id} ${row.vendor}`, icon: Boxes, onSelect: () => setOpened(row.id) })) }]} labels={ui.commandPalette} />
            <BranchPicker branches={[{ id: "all", name: t.allBranches }, { id: "bd", name: "Bình Dương" }]} value={branch} onChange={setBranch} labels={ui.branchPicker} />
            <LanguageMenu value={language} onChange={setLanguage} languages={{ vi: "Tiếng Việt", en: "English" }} label={ui.languageMenu} />
          </div>
          <div className="rounded-xl border bg-card p-4">
            <PageHeader
              title="Phạm Gia Linh"
              description={t.depts[0]}
              leading={<PersonAvatar name="Phạm Gia Linh" className="size-12" />}
              facts={[{ id: "code", label: t.code, value: "NV-021" }, { id: "due", label: t.due, value: "20/12/2026" }]}
              level={2}
            />
          </div>
          <PageTabs
            label={t.sections}
            tabs={[t.overview, t.items, t.history].map((label, index) => ({ href: `#tab-${index}`, label, count: index === 1 ? 3 : undefined, active: tab === index }))}
            renderLink={({ href, ...rest }) => (
              <a
                href={href}
                {...rest}
                onClick={(event) => {
                  event.preventDefault()
                  setTab(Number(href.at(-1)))
                }}
              />
            )}
          />
          <div className="rounded-xl border bg-card p-4">
            <Steps label={t.status} labels={ui.steps} steps={t.steps.map((label, index) => ({ id: label, label, description: t.stepNotes[index], state: index < 2 ? "done" : index === 2 ? "current" : "todo" }))} />
          </div>
          <div className="rounded-xl border bg-card p-4">
            <Steps label={t.reject} labels={{ ...ui.steps, failed: t.rejected }} steps={t.steps.slice(0, 3).map((label, index) => ({ id: label, label, state: index < 1 ? "done" : index === 1 ? "failed" : "todo" }))} />
          </div>
        </Section>

        <Section id="data" title={t.groups.data}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard renderLink={({ href, ...rest }) => <a href={href} {...rest} />} href="#data" icon={Inbox} label={t.pending} value="24" hint={t.thisMonth} trend={[41, 38, 52, 60, 47, 24]} />
            <StatCard renderLink={({ href, ...rest }) => <a href={href} {...rest} />} href="#data" icon={Clock} label={t.late} value="4" />
            <StatCard icon={Boxes} label={t.spent} value={money(1_632_000)} hint={t.lastMonth} change={{ value: share(0.125).replace(/^/, "+"), direction: "up", tone: "bad" }} />
            <StatCard icon={CircleCheck} label={t.approved} value="38" hint={t.lastMonth} change={{ value: share(0.2).replace(/^/, "+"), direction: "up", tone: "good" }} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl label={t.status} value={status} onChange={setStatus} options={[{ value: "all", label: t.all, count: 48 }, { value: "pending", label: t.pending, count: 24 }, { value: "late", label: t.lateShort, count: 4 }]} />
            <SegmentedControl data-testid="presence" size="sm" label={t.presence} value={presence} onChange={setPresence} options={[{ value: "present", label: t.present, tone: "success" }, { value: "absent", label: t.absent, tone: "danger" }]} />
            <PeriodStepper text={monthCaption(new Date(`${period}-01T00:00:00`), t.intl)} onPrevious={() => setPeriod(addMonths(period, -1))} onNext={period < "2026-12" ? () => setPeriod(addMonths(period, 1)) : undefined} onToday={period < "2026-12" ? () => setPeriod("2026-12") : undefined} labels={ui.monthStepper} />
            <LiveStatus label={t.takenAt} onRefresh={() => notify.info(t.takenAt)} labels={ui.liveStatus} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <StatCard emphasis icon={Boxes} label={t.spent} value={money(1_632_000)} hint={t.lastMonth} trend={[4, 6, 5, 8]} data-testid="stat-emphasis" />
            <div className="grid gap-4 rounded-xl border bg-card p-4">
              <Meter label={t.warehouse} value={18} max={24} text="18 / 24" />
              <Meter data-testid="meter-full" label={t.warehouse} value={30} max={24} text="30 / 24" tone="danger" />
              <RankedBars label={t.vendor} items={ROWS.slice(0, 3).map((row) => ({ id: row.id, label: row.vendor, value: row.amount, text: money(row.amount) })).sort((a, b) => b.value - a.value)} />
            </div>
            <div className="grid justify-items-start gap-4 rounded-xl border bg-card p-4">
              <TagList label={t.tree} tags={t.treeNodes.slice(1, 6).map((label, index) => ({ id: `t${index}`, label }))} labels={ui.tagList} />
              <SecretValue label={t.amount} value={money(18_450_000)} labels={ui.secretValue} />
              <span className="flex items-center gap-1">
                PO-1042
                <CopyButton label={`${t.code} PO-1042`} value="PO-1042" onError={() => notify.error("PO-1042")} labels={ui.copyButton} />
              </span>
              <DetailList layout="row" data-testid="totals" items={[{ id: "spent", label: t.spent, value: "1.632" }, { id: "budget", label: t.budget, value: "2.400" }]} />
            </div>
          </div>
          <WeekSchedule
            label={t.schedule}
            days={DAYS.map((id, index) => ({ id, label: t.days[index], note: formatDate(id, t.intl), today: index === 2 }))}
            slots={[{ id: "am", label: "07:00" }, { id: "pm", label: "13:00" }]}
            entries={[
              { id: "1", day: DAYS[0], slot: "am", title: t.teams[0], description: t.depts[0] },
              { id: "2", day: DAYS[1], slot: "am", title: t.teams[1], description: t.depts[1], state: "moved" },
              { id: "3", day: DAYS[2], slot: "pm", title: t.teams[0], description: t.depts[0], state: "cancelled" },
              { id: "4", day: DAYS[2], slot: "pm", title: t.teams[2], state: "special" },
            ]}
            onOpen={setOpened}
            labels={ui.weekSchedule}
          />
          <output className="sr-only" data-testid="opened">
            {opened}
          </output>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MediaCard image={PICTURE} title={t.treeNodes[2]} description={VENDORS[0]} badge={lateBadge} href="#data" renderLink={({ href, ...rest }) => <a href={href} {...rest} />} actions={<Button variant="outline">{t.view}</Button>} />
            <MediaCard data-testid="media-broken" image="/missing.png" icon={Package} title={t.treeNodes[6]} description={VENDORS[1]} />
          </div>
          <PlanTable
            label={t.plans}
            plans={["A", "B"].map((name) => ({ id: name, name, price: money(100_000), action: <Button variant="outline">{t.planLabels.choose} {name}</Button> }))}
            rows={[{ label: t.items, values: [true, false] }]}
            labels={t.planLabels}
          />
          <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
            <ChartCard title={t.spend} description={t.spendHint} table={{ rows: SPEND, labels: tableLabels, columns: [{ key: "month", label: t.month, format: (value) => month(String(value)) }, { key: "spent", label: t.spent, format: (value) => number(Number(value)) }, { key: "budget", label: t.budget, format: (value) => number(Number(value)) }] }}>
              <BarsChart label={t.spend} data={SPEND} x="month" formatX={month} formatValue={number} series={[{ key: "spent", label: t.spent }, { key: "budget", label: t.budget, color: "compare" }]} />
            </ChartCard>
            <ChartCard title={t.trend}>
              <TrendChart label={t.trend} data={ORDERS} x="month" formatX={month} formatValue={number} series={[{ key: "orders", label: t.orders }]} />
            </ChartCard>
            <ChartCard title={t.channels}>
              <TrendChart label={t.channels} data={BY_DEPT} x="month" formatX={month} formatValue={number} series={(["a", "b", "c"] as const).map((key, index) => ({ key, label: t.depts[index], color: ([1, 2, 3] as const)[index] }))} />
            </ChartCard>
            <ChartCard title={t.stacked}>
              <TrendChart stacked label={t.stacked} data={BY_DEPT} x="month" formatX={month} formatValue={number} series={(["a", "b"] as const).map((key, index) => ({ key, label: t.depts[index], color: ([1, 2] as const)[index] }))} />
            </ChartCard>
            <ChartCard title={t.share}>
              <ShareChart label={t.share} formatValue={number} formatShare={share} parts={t.depts.map((label, index) => ({ id: label, label, value: [820, 410, 360, 190, 230][index], color: ([1, 2, 3, 4, 5] as const)[index] }))} />
            </ChartCard>
            <ChartCard title={t.busy}>
              <Heatmap label={t.busy} rows={t.days} columns={HOURS.map((hour) => `${hour}h`)} values={BUSY} formatValue={number} labels={ui.heatmap} />
            </ChartCard>
            <ChartCard title={t.history}>
              <ActivityTimeline
                label={t.history}
                items={[
                  { id: "1", icon: UserPlus, title: t.activity[0], time: "14/12/2026" },
                  { id: "2", icon: FileCheck, tone: "success", title: t.activity[1], time: "15/12/2026", body: t.comment },
                  { id: "3", icon: TriangleAlert, tone: "danger", title: t.activity[2], time: "20/12/2026" },
                ]}
              />
            </ChartCard>
          </div>
          <FilterBar
            active={[...(query ? [{ id: "q", label: `${t.code}: ${query}`, onRemove: () => setQuery("") }] : []), ...(range ? [{ id: "due", label: `${t.due}: ${rangeLabel}`, onRemove: () => setRange(null) }] : [])]}
            onClear={() => {
              setQuery("")
              setRange(null)
            }}
            labels={ui.filterBar}
            actions={<ColumnPicker columns={orderColumns} hidden={hidden} onChange={setHidden} labels={ui.columnPicker} />}
          >
            <Input type="search" aria-label={t.search} placeholder={t.search} className="w-full sm:w-72" value={query} onChange={(event) => setQuery(event.target.value)} />
            <DateRangePicker value={range} onChange={setRange} locale={t.intl} calendarLocale={calendarLocale} labels={{ name: t.due, any: t.anyTime }} presets={presets} />
          </FilterBar>
          <DataTable
            label={t.orders}
            rows={rows}
            rowId={(row) => row.id}
            pageSize={5}
            sort={sort}
            onSortChange={setSort}
            page={page}
            onPageChange={setPage}
            selection={{ selected, onChange: setSelected }}
            changed={changed}
            toolbar={
              <SelectionBar count={selected.size} onClear={() => setSelected(new Set())} labels={ui.selectionBar}>
                <Button
                  data-testid="approve-selected"
                  onClick={() => {
                    setChanged(selected)
                    setSelected(new Set())
                  }}
                >
                  {t.approve}
                </Button>
              </SelectionBar>
            }
            empty={<EmptyState title={t.noMatch} />}
            hidden={hidden}
            rowTone={(row) => (row.id === "PO-1043" ? "warning" : row.id === "PO-1044" ? "danger" : row.id === "PO-1045" ? "success" : undefined)}
            labels={ui.dataTable}
            columns={orderColumns}
          />
          <DataTable
            label={t.priority}
            rows={priority}
            rowId={(row) => row}
            pageSize={3}
            sort={null}
            onSortChange={() => {}}
            page={priorityPage}
            onPageChange={setPriorityPage}
            reorder={{
              rowName: (row) => row,
              onMove: (id, to) => setPriority((all) => all.filter((row) => row !== id).toSpliced(to, 0, id)),
            }}
            empty={<EmptyState title={t.noMatch} />}
            labels={ui.dataTable}
            columns={[{ id: "name", label: t.priority, rowHeader: true, cell: (row) => row }]}
          />
          <h3 id="lists" className="scroll-mt-20 text-sm font-medium">
            {t.serverTable}
          </h3>
          <DataTable
            label={t.serverTable}
            total={48}
            rows={Array.from({ length: Math.min(remote.size, 48 - remote.page * remote.size) }, (_, index) => {
              const at = remote.page * remote.size + index
              return `YC-${String(remote.desc ? 48 - at : at + 1).padStart(3, "0")}`
            })}
            rowId={(row) => row}
            sort={{ id: "code", desc: remote.desc }}
            onSortChange={({ desc }) => setRemote({ ...remote, desc, page: 0 })}
            page={remote.page}
            pageSize={remote.size}
            pageSizes={{ options: [5, 10, 20], onChange: (size) => setRemote({ ...remote, size, page: 0 }) }}
            onPageChange={(next) => setRemote({ ...remote, page: next })}
            empty={<EmptyState title={t.noMatch} />}
            labels={ui.dataTable}
            columns={[
              { id: "code", label: t.code, rowHeader: true, sortable: true, cell: (row) => row },
              { id: "actions", label: t.actions, hideLabel: true, align: "right", cell: () => <Button variant="ghost">{t.view}</Button> },
            ]}
          />
          <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="rounded-xl border bg-card p-2">
              <TreeView label={t.tree} nodes={tree} selected={node} onSelect={setNode} defaultOpen={["raw", "steel"]} />
            </div>
            <Kanban
              label={t.board}
              columns={columns}
              cards={cards}
              cardId={(card) => card.id}
              cardName={(card) => card.id}
              columnOf={(card) => card.column}
              canMove={(card, column) => !(card.column === "new" && column === "ordered")}
              onMove={(id, column) => setCards(cards.map((card) => (card.id === id ? { ...card, column } : card)))}
              renderCard={(card) => (
                <>
                  <p className="font-medium">{card.name}</p>
                  <p className="text-muted-foreground">{card.id}</p>
                </>
              )}
              labels={{ ...ui.kanban, empty: t.noCards }}
            />
          </div>
        </Section>

        <Section id="input" title={t.groups.input}>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <form className="rounded-xl border bg-card p-4" onSubmit={(event) => event.preventDefault()}>
              <FormGrid>
                <FormField control={control} name="vendor" label={t.vendor}>
                  {(props) => <ComboboxInput {...props} options={VENDORS.map((name) => ({ value: name, label: name }))} labels={{ placeholder: t.choose, search: t.find, empty: ui.combobox.empty }} />}
                </FormField>
                <FormField control={control} name="due" label={t.due}>
                  {(props) => <DateInput {...props} locale={t.intl} calendarLocale={calendarLocale} labels={ui.dateInput} />}
                </FormField>
                <FormField control={control} name="price" label={t.price}>
                  {(props) => <NumberInput {...props} locale={t.intl} unit="VND" />}
                </FormField>
                <FormField control={control} name="note" label={t.note} note={ui.optional}>
                  {(props) => <Input {...props} />}
                </FormField>
              </FormGrid>
            </form>
            <div className="grid gap-4 rounded-xl border bg-card p-4">
              <FileUpload upload={sampleUpload} onChange={setFiles} accept={[".pdf", ".jpg", ".png"]} maxMegabytes={1} maxFiles={5} initial={INITIAL_FILES} labels={{ ...ui.fileUpload, ...t.upload }} />
              <output className="sr-only" data-testid="files">
                {files.join()}
              </output>
              <DetailList
                items={[
                  {
                    label: t.stock,
                    value: <InlineEdit align="right" value={stock} onSave={setStock} validate={(value) => (/^\d+$/.test(value) ? null : t.needNumber)} labels={{ edit: t.editStock, failed: t.saveFailed }} />,
                  },
                ]}
              />
            </div>
          </div>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <div className="rounded-xl border bg-card p-4">
              <LineItems
                label={t.items}
                ids={lines.fields.map((field) => field.id)}
                lineClassName="sm:grid-cols-[minmax(0,1fr)_8rem]"
                renderLine={(index) => (
                  <>
                    <FormField control={lineForm.control} name={`lines.${index}.name`} label={t.items}>
                      {(props) => <Input {...props} />}
                    </FormField>
                    <FormField control={lineForm.control} name={`lines.${index}.quantity`} label={t.quantity}>
                      {(props) => <NumberInput {...props} locale={t.intl} />}
                    </FormField>
                  </>
                )}
                lineTotal={() => money(0)}
                total={money(0)}
                onAdd={() => lines.append({ name: "", quantity: null }, { shouldFocus: false })}
                onRemove={lines.remove}
                labels={ui.lineItems}
              />
            </div>
            <div className="grid gap-4 rounded-xl border bg-card p-4">
              <ChoiceCards label={t.delivery} value={picked} onChange={setPicked} options={[{ value: "ship", label: t.ship, description: t.shipHint, icon: Package }, { value: "pickup", label: t.pickup, description: t.pickupHint, icon: Building2 }]} />
              <ImageUpload value={image} onChange={setImage} upload={async (file, options) => (await sampleUpload(file, options), PICTURE)} maxMegabytes={1} accept={[".png", ".jpg"]} labels={{ ...ui.imageUpload, name: t.picture, hint: t.pictureHint }} />
              <TextareaInput aria-label={t.note} value={reason} onChange={setReason} limit={20} labels={ui.textarea} />
            </div>
          </div>
        </Section>

        <Section id="feedback" title={t.groups.feedback}>
          <div className="grid gap-3">
            {notice && (
              <Callout title={t.toastDone} onDismiss={() => setNotice(false)} labels={ui.callout}>
                {t.comment}
              </Callout>
            )}
            <Callout data-testid="callout-warning" tone="warning" title={t.over} action={<Button variant="outline">{t.view}</Button>}>
              {t.comment}
            </Callout>
            <Callout data-testid="callout-danger" tone="danger" title={t.rejected} />
            <Callout data-testid="callout-success" tone="success" title={t.approved} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => notify.success(t.toastDone, { label: t.undo, onClick: () => notify.info(t.undo) })}>
              {t.toast}: {t.approve}
            </Button>
            <Button variant="outline" onClick={() => notify.error(t.toastFailed, { description: t.failedHint })}>
              {t.toast}: {t.toastFailed}
            </Button>
            <Button variant="outline" onClick={() => setLeaving(true)}>
              {t.confirm}
            </Button>
            <Button variant="outline" onClick={() => setAdding(true)}>
              {t.addVendor}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {lateBadge}
            <StatusBadge tone="warning" icon={TriangleAlert}>
              {t.over}
            </StatusBadge>
            <StatusBadge tone="success" icon={CircleCheck}>
              {t.approved}
            </StatusBadge>
          </div>
          <div className="grid gap-4 lg:grid-cols-3 [&>*]:rounded-xl [&>*]:border [&>*]:bg-card">
            <EmptyState title={t.empty} description={t.emptyHint}>
              <Button>{t.create}</Button>
            </EmptyState>
            <ErrorState title={t.failedLoad} description={t.failedHint} retry={{ label: ui.retry, onClick: () => notify.info(ui.retry) }} />
            <div className="p-4">
              <LoadingState label={ui.loading} />
            </div>
          </div>
          {/* Each component beside its skeleton: the check compares their heights. */}
          <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <div data-real="stat">
              <StatCard data-testid="stat-real" icon={Inbox} label={t.pending} value="24" hint={t.thisMonth} />
            </div>
            <LoadingGroup data-testid="grey-stat" label={ui.loading}>
              <StatCardSkeleton />
            </LoadingGroup>
            <div data-real="chart">
              <ChartCard data-testid="chart-real" title={t.trend} description={t.spendHint}>
                <TrendChart label={t.trend} data={ORDERS} x="month" formatX={month} formatValue={number} series={[{ key: "orders", label: t.orders }]} />
              </ChartCard>
            </div>
            <LoadingGroup data-testid="grey-chart" label={ui.loading}>
              <ChartCardSkeleton description />
            </LoadingGroup>
            <div data-real="table">
              <DataTable data-testid="table-real" label={t.vendor} rows={ROWS} rowId={(row) => row.id} pageSize={5} sort={null} onSortChange={() => {}} page={0} onPageChange={() => {}} empty={null} labels={ui.dataTable} columns={orderColumns.slice(0, 3)} />
            </div>
            <LoadingGroup data-testid="grey-table" label={ui.loading}>
              <TableSkeleton columns={3} />
            </LoadingGroup>
            <div data-real="items">
              <ItemList label={t.dept}>
                {t.depts.slice(0, 4).map((name) => (
                  <Item key={name} leading={<PersonAvatar name={name} />} title={name} description={t.thisMonth} trailing="24" />
                ))}
              </ItemList>
            </div>
            <LoadingGroup data-testid="grey-items" label={ui.loading}>
              <ItemListSkeleton />
            </LoadingGroup>
            <div data-real="media">
              <MediaCard data-testid="media-real" title={t.treeNodes[2]} description={VENDORS[0]} />
            </div>
            <LoadingGroup data-testid="grey-media" label={ui.loading}>
              <MediaCardSkeleton />
            </LoadingGroup>
            <div data-real="details">
              <DetailList data-testid="details-real" items={[{ label: t.amount, value: "24" }, { label: t.vendor, value: "24" }, { label: t.dept, value: "24" }]} />
            </div>
            <LoadingGroup data-testid="grey-details" label={ui.loading}>
              <DetailListSkeleton rows={3} />
            </LoadingGroup>
            <div data-real="timeline">
              <ActivityTimeline data-testid="timeline-real" label={t.trend} items={t.activity.slice(0, 3).map((title, index) => ({ id: String(index), title, time: "14/12/2026" }))} />
            </div>
            <LoadingGroup data-testid="grey-timeline" label={ui.loading}>
              <TimelineSkeleton />
            </LoadingGroup>
            <div data-real="form">
              <FormGrid>
                <FormField control={control} name="note" data-testid="note-real" label={t.note} note={ui.optional}>
                  {(props) => <Input {...props} />}
                </FormField>
                <FormField control={control} name="price" data-testid="price-real" label={t.price}>
                  {(props) => <NumberInput {...props} locale={t.intl} unit="VND" />}
                </FormField>
              </FormGrid>
            </div>
            <LoadingGroup data-testid="grey-form" label={ui.loading}>
              <FormSkeleton fields={2} />
            </LoadingGroup>
            <div data-real="bars">
              <RankedBars data-testid="bars-real" label={t.vendor} items={ROWS.slice(0, 3).map((row) => ({ id: row.id, label: row.id, value: row.amount, text: money(row.amount) }))} />
            </div>
            <LoadingGroup data-testid="grey-bars" label={ui.loading}>
              <MeterSkeleton rows={3} />
            </LoadingGroup>
            <div data-real="heatmap">
              <Heatmap data-testid="heatmap-real" label={t.share} rows={t.days} columns={HOURS.map((hour) => `${hour}h`)} values={BUSY} formatValue={number} labels={ui.heatmap} />
            </div>
            <LoadingGroup data-testid="grey-heatmap" label={ui.loading}>
              <HeatmapSkeleton rows={t.days.length} columns={HOURS.length} />
            </LoadingGroup>
            <div data-real="tree">
              <TreeView data-testid="tree-real" label={t.dept} nodes={t.depts.slice(0, 5).map((label) => ({ id: label, label }))} selected={null} onSelect={() => {}} />
            </div>
            <LoadingGroup data-testid="grey-tree" label={ui.loading}>
              <TreeSkeleton rows={5} />
            </LoadingGroup>
            <div data-real="week">
              <WeekSchedule data-testid="week-real" label={t.dept} days={DAYS.map((id, index) => ({ id, label: t.days[index], note: formatDate(id, t.intl) }))} slots={[{ id: "am", label: "07:00" }, { id: "pm", label: "13:00" }]} entries={[]} labels={ui.weekSchedule} />
            </div>
            <LoadingGroup data-testid="grey-week" label={ui.loading}>
              <WeekScheduleSkeleton days={DAYS.length} slots={2} />
            </LoadingGroup>
            <div data-real="chat">
              <div className="grid gap-4 p-4">
                <ChatMessage data-testid="chat-real" author={VENDORS[0]} avatar={<PersonAvatar name={t.depts[0]} />}>
                  {t.comment.slice(0, 12)}
                </ChatMessage>
              </div>
            </div>
            <LoadingGroup data-testid="grey-chat" label={ui.loading}>
              <ChatSkeleton messages={1} />
            </LoadingGroup>
            <div data-real="stat-loading">
              <StatCard data-testid="stat-loading" loading icon={Inbox} label={t.pending} value="" />
            </div>
            <div data-real="chart-loading">
              <ChartCard data-testid="chart-loading" loading title={t.trend} description={t.spendHint}>
                {null}
              </ChartCard>
            </div>
            <LoadingGroup data-testid="grey-kanban" label={ui.loading}>
              <KanbanSkeleton />
            </LoadingGroup>
            <LoadingGroup data-testid="grey-calendar" label={ui.loading}>
              <CalendarSkeleton />
            </LoadingGroup>
          </div>
          <PageSkeleton label={ui.loading} rows={3} />
          <div className="grid gap-4 lg:grid-cols-3 [&>*]:w-full [&>*]:rounded-xl [&>*]:border [&>*]:bg-card">
            <ErrorPage kind="notFound" {...ui.notFound}>
              <Button variant="outline">{t.back}</Button>
            </ErrorPage>
            <ErrorPage kind="forbidden" {...ui.forbidden} />
            <ErrorPage kind="failed" {...ui.failed}>
              <Button variant="outline">{ui.retry}</Button>
            </ErrorPage>
          </div>
        </Section>
      </div>

      <DetailPanel
        open={panel}
        onClose={() => setPanel(false)}
        title={VENDORS[0]}
        description="PO-1042"
        meta={lateBadge}
        labels={ui.detailPanel}
        footer={
          <>
            <Button variant="outline">{t.reject}</Button>
            <Button>{t.approve}</Button>
          </>
        }
      >
        <DetailList items={[{ label: t.amount, value: money(186_400_000) }, { label: t.requester, value: "Lê Quang Huy" }, { label: t.dept, value: t.depts[0] }]} />
      </DetailPanel>
      <FormDialog
        open={adding}
        title={t.addVendor}
        description={t.addVendorHint}
        dirty={vendorForm.formState.isDirty}
        pending={saving}
        error={saveError}
        onSubmit={() => void vendorForm.handleSubmit(saveVendor)()}
        onClose={closeVendorForm}
        labels={{ ...ui.formDialog, submit: t.addVendor }}
      >
        <FormGrid>
          <FormField control={vendorForm.control} name="name" label={t.vendor} className="sm:col-span-2">
            {(props) => <Input {...props} />}
          </FormField>
          <FormField control={vendorForm.control} name="groups" label={t.tree} className="sm:col-span-2">
            {(props) => <MultiComboboxInput {...props} options={t.treeNodes.map((label, index) => ({ value: `g${index}`, label }))} labels={{ ...ui.combobox, placeholder: t.chooseGroups }} />}
          </FormField>
        </FormGrid>
      </FormDialog>
      <ConfirmDialog open={leaving} title={t.leaveTitle} description={t.leaveBody} labels={{ confirm: t.leave, cancel: t.stay }} onConfirm={() => setLeaving(false)} onCancel={() => setLeaving(false)} />
    </AppShell>
  )
}
